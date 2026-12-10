import { describe, it, expect, vi, beforeEach } from "vitest";
import { prismaMock, resetPrismaMock } from "../helpers/mockPrisma";
import { invokeApiHandler } from "../helpers/mockHttp";

vi.mock("../../lib/prisma", () => ({ default: prismaMock }));

const { default: handler } = await import(
  "../../pages/api/packages/[packageId]/[version]/analytics/[event]"
);

describe("POST /api/packages/[packageId]/[version]/analytics/[event]", () => {
  beforeEach(() => {
    resetPrismaMock();
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  it("returns 400 for invalid event types without querying the database", async () => {
    const res = await invokeApiHandler(handler, {
      method: "POST",
      query: {
        packageId: "com.example.analytics",
        version: "1.2.3",
        event: "click",
      },
    });

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({
      success: false,
      message: "Invalid event type",
    });
    expect(prismaMock.packageVersion.findFirst).not.toHaveBeenCalled();
  });

  it("returns 404 when the package or version is not found", async () => {
    prismaMock.packageVersion.findFirst.mockResolvedValue(null);

    const res = await invokeApiHandler(handler, {
      method: "POST",
      query: {
        packageId: "com.example.missing",
        version: "9.9.9",
        event: "install",
      },
    });

    expect(res.statusCode).toBe(404);
    expect(res.body).toEqual({
      success: false,
      message: "Invalid package or version",
    });
  });

  it.each([
    { event: "install", field: "installs" },
    { event: "uninstall", field: "uninstalls" },
    { event: "download", field: "downloads" },
  ])(
    "increments existing analytics counters for '$event' on both version and package",
    async ({ event, field }) => {
      prismaMock.packageVersion.findFirst.mockResolvedValue({
        index: 101,
        analyticsIndex: 201,
        package: { index: 1, analyticsIndex: 11 },
      });
      prismaMock.analytics.update
        .mockResolvedValueOnce({ index: 201, [field]: 5 })
        .mockResolvedValueOnce({ index: 11, [field]: 50 });

      const res = await invokeApiHandler(handler, {
        method: "POST",
        query: {
          packageId: "com.example.analytics",
          version: "1.2.3",
          event,
        },
      });

      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({
        success: true,
        analytics: { index: 201, [field]: 5 },
        packageAnalytics: { index: 11, [field]: 50 },
      });

      expect(prismaMock.analytics.update).toHaveBeenNthCalledWith(1, {
        where: { index: 201 },
        data: { [field]: { increment: 1 } },
      });
      expect(prismaMock.analytics.update).toHaveBeenNthCalledWith(2, {
        where: { index: 11 },
        data: { [field]: { increment: 1 } },
      });
    }
  );

  it("creates and links analytics rows when version and package have no analytics yet", async () => {
    prismaMock.packageVersion.findFirst.mockResolvedValue({
      index: 101,
      analyticsIndex: null,
      package: { index: 1, analyticsIndex: null },
    });
    prismaMock.analytics.create
      .mockResolvedValueOnce({ index: 301, downloads: 1 })
      .mockResolvedValueOnce({ index: 302, downloads: 1 });
    prismaMock.packageVersion.update.mockResolvedValue({});
    prismaMock.package.update.mockResolvedValue({});

    const res = await invokeApiHandler(handler, {
      method: "POST",
      query: {
        packageId: "com.example.analytics",
        version: "1.2.3",
        event: "download",
      },
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(prismaMock.analytics.create).toHaveBeenCalledTimes(2);
    expect(prismaMock.packageVersion.update).toHaveBeenCalledWith({
      where: { index: 101 },
      data: { analyticsIndex: 301 },
    });
    expect(prismaMock.package.update).toHaveBeenCalledWith({
      where: { index: 1 },
      data: { analyticsIndex: 302 },
    });
  });
});
