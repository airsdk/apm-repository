import { describe, it, expect, vi, beforeEach } from "vitest";
import { prismaMock, resetPrismaMock } from "../helpers/mockPrisma";
import { invokeApiHandler } from "../helpers/mockHttp";
import { makeRawPackage, makeRawVersion } from "../helpers/fixtures";
import { assertApmPackageContract } from "../helpers/apmContract";

vi.mock("../../lib/prisma", () => ({ default: prismaMock }));

const { default: handler } = await import(
  "../../pages/api/packages/[packageId]/index"
);

describe("GET /api/packages/[packageId]", () => {
  beforeEach(() => {
    resetPrismaMock();
  });

  it("returns package with full normalized version history excluding discontinued & prerelease by default", async () => {
    prismaMock.package.findFirst.mockResolvedValue(
      makeRawPackage({
        versions: [
          makeRawVersion({ version: "2.0.0" }),
          makeRawVersion({ version: "1.2.3" }),
        ],
      })
    );

    const res = await invokeApiHandler(handler, {
      query: { packageId: "com.example.analytics" },
    });

    expect(res.statusCode).toBe(200);
    assertApmPackageContract(res.body);
    expect(res.body.versions).toHaveLength(2);
    expect(res.body.versions[0].version).toBe("2.0.0");
    expect(res.body.versions[0].platformParameters).toEqual({
      android: { minSdkVersion: "21", gradleVersion: "8.9" },
      ios: { deploymentTarget: "14.0" },
    });

    expect(prismaMock.package.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          published: true,
          identifier: "com.example.analytics",
        },
        include: expect.objectContaining({
          publisher: { select: { name: true, url: true } },
          license: true,
          analytics: true,
          tags: true,
          versions: expect.objectContaining({
            where: {
              published: true,
              status: { notIn: ["discontinued", "prerelease"] },
            },
            orderBy: { publishedAt: "desc" },
          }),
        }),
      })
    );
  });

  it("excludes only discontinued when includePrerelease=true", async () => {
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

  it("returns 404 with empty object {} when package is not found (apm CLI contract)", async () => {
    prismaMock.package.findFirst.mockResolvedValue(null);

    const res = await invokeApiHandler(handler, {
      query: { packageId: "com.example.missing" },
    });

    expect(res.statusCode).toBe(404);
    expect(res.body).toEqual({});
  });
});
