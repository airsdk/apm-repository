import { describe, it, expect, vi, beforeEach } from "vitest";
import { prismaMock, resetPrismaMock } from "../helpers/mockPrisma";
import { invokeApiHandler } from "../helpers/mockHttp";
import { makeRawPackage } from "../helpers/fixtures";
import { assertApmPackageContract } from "../helpers/apmContract";

vi.mock("../../lib/prisma", () => ({ default: prismaMock }));

const { default: handler } = await import("../../pages/api/packages");

describe("GET /api/packages", () => {
  beforeEach(() => {
    resetPrismaMock();
  });

  it("returns published non-template packages with latest non-prerelease version by default", async () => {
    prismaMock.package.findMany.mockResolvedValue([
      makeRawPackage({ identifier: "com.example.a", type: "ane" }),
      makeRawPackage({ identifier: "com.example.b", type: "swc" }),
    ]);

    const res = await invokeApiHandler(handler, { method: "GET" });

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(2);
    res.body.forEach((pkg: any) => assertApmPackageContract(pkg));

    expect(prismaMock.package.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          published: true,
          type: { not: "template" },
        },
        include: expect.objectContaining({
          publisher: { select: { name: true, url: true } },
          versions: expect.objectContaining({
            where: {
              published: true,
              status: { notIn: ["prerelease"] },
            },
            orderBy: { publishedAt: "desc" },
            take: 1,
          }),
        }),
      })
    );
  });

  it("includes prerelease versions when includePrerelease=true", async () => {
    prismaMock.package.findMany.mockResolvedValue([makeRawPackage()]);

    const res = await invokeApiHandler(handler, {
      query: { includePrerelease: "true" },
    });

    expect(res.statusCode).toBe(200);
    const callArg = prismaMock.package.findMany.mock.calls[0][0];
    expect(callArg.include.versions.where.status.notIn).toEqual([]);
  });

  it("supports explicit type filtering including templates", async () => {
    prismaMock.package.findMany.mockResolvedValue([
      makeRawPackage({ identifier: "com.example.starter", type: "template" }),
    ]);

    const res = await invokeApiHandler(handler, {
      query: { type: "template" },
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].type).toBe("template");
    assertApmPackageContract(res.body[0]);

    const callArg = prismaMock.package.findMany.mock.calls[0][0];
    expect(callArg.where).toEqual({
      published: true,
      type: { in: ["template"] },
    });
  });

  it("includes templates alongside other types when includeTemplates=true", async () => {
    prismaMock.package.findMany.mockResolvedValue([]);

    const res = await invokeApiHandler(handler, {
      query: { includeTemplates: "true" },
    });

    expect(res.statusCode).toBe(200);
    const callArg = prismaMock.package.findMany.mock.calls[0][0];
    expect(callArg.where).toEqual({ published: true });
  });
});
