import { describe, it, expect, vi, beforeEach } from "vitest";
import { prismaMock, resetPrismaMock } from "../helpers/mockPrisma";
import { invokeApiHandler } from "../helpers/mockHttp";
import { makeRawPackage } from "../helpers/fixtures";
import { assertApmPackageContract } from "../helpers/apmContract";

vi.mock("../../lib/prisma", () => ({ default: prismaMock }));

const { default: handler } = await import(
  "../../pages/api/packages/[packageId]/latest"
);

describe("GET /api/packages/[packageId]/latest", () => {
  beforeEach(() => {
    resetPrismaMock();
  });

  it("returns latest 1 non-discontinued, non-prerelease version and hides templates by default", async () => {
    prismaMock.package.findFirst.mockResolvedValue(makeRawPackage());

    const res = await invokeApiHandler(handler, {
      query: { packageId: "com.example.analytics" },
    });

    expect(res.statusCode).toBe(200);
    assertApmPackageContract(res.body);
    expect(res.body.versions).toHaveLength(1);

    expect(prismaMock.package.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          published: true,
          identifier: "com.example.analytics",
          type: { not: "template" },
        },
        include: expect.objectContaining({
          publisher: { select: { name: true, url: true } },
          versions: expect.objectContaining({
            where: {
              published: true,
              status: { notIn: ["discontinued", "prerelease"] },
            },
            orderBy: { publishedAt: "desc" },
            take: 1,
          }),
        }),
      })
    );
  });

  it("allows fetching template latest when type=template or includeTemplates=true", async () => {
    prismaMock.package.findFirst.mockResolvedValue(
      makeRawPackage({ identifier: "com.example.tpl", type: "template" })
    );

    const resByType = await invokeApiHandler(handler, {
      query: { packageId: "com.example.tpl", type: "template" },
    });
    expect(resByType.statusCode).toBe(200);
    expect(resByType.body.type).toBe("template");
    expect(prismaMock.package.findFirst.mock.calls[0][0].where).toEqual({
      published: true,
      identifier: "com.example.tpl",
      type: { in: ["template"] },
    });

    prismaMock.package.findFirst.mockResolvedValue(
      makeRawPackage({ identifier: "com.example.tpl", type: "template" })
    );
    const resByFlag = await invokeApiHandler(handler, {
      query: { packageId: "com.example.tpl", includeTemplates: "true" },
    });
    expect(resByFlag.statusCode).toBe(200);
    expect(prismaMock.package.findFirst.mock.calls[1][0].where).toEqual({
      published: true,
      identifier: "com.example.tpl",
    });
  });

  it("includes prerelease versions when includePrerelease=true", async () => {
    prismaMock.package.findFirst.mockResolvedValue(makeRawPackage());

    const res = await invokeApiHandler(handler, {
      query: {
        packageId: "com.example.analytics",
        includePrerelease: "true",
      },
    });

    expect(res.statusCode).toBe(200);
    const callArg = prismaMock.package.findFirst.mock.calls[0][0];
    expect(callArg.include.versions.where.status.notIn).toEqual([
      "discontinued",
    ]);
  });

  it("returns 404 {} when package does not exist", async () => {
    prismaMock.package.findFirst.mockResolvedValue(null);

    const res = await invokeApiHandler(handler, {
      query: { packageId: "com.example.missing" },
    });

    expect(res.statusCode).toBe(404);
    expect(res.body).toEqual({});
  });
});
