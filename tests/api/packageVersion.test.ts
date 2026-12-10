import { describe, it, expect, vi, beforeEach } from "vitest";
import { prismaMock, resetPrismaMock } from "../helpers/mockPrisma";
import { invokeApiHandler } from "../helpers/mockHttp";
import { makeRawPackage, makeRawVersion } from "../helpers/fixtures";
import { assertApmPackageContract } from "../helpers/apmContract";

vi.mock("../../lib/prisma", () => ({ default: prismaMock }));

const { default: handler } = await import(
  "../../pages/api/packages/[packageId]/[version]/index"
);

describe("GET /api/packages/[packageId]/[version]", () => {
  beforeEach(() => {
    resetPrismaMock();
  });

  it("allows direct access to exact versions regardless of status (notIn: [])", async () => {
    prismaMock.package.findFirst.mockResolvedValue(
      makeRawPackage({
        versions: [
          makeRawVersion({ version: "1.2.3-beta.1", status: "prerelease" }),
        ],
      })
    );

    const res = await invokeApiHandler(handler, {
      query: { packageId: "com.example.analytics", version: "1.2.3-beta.1" },
    });

    expect(res.statusCode).toBe(200);
    assertApmPackageContract(res.body);
    expect(res.body.versions[0].version).toBe("1.2.3-beta.1");

    const callArg = prismaMock.package.findFirst.mock.calls[0][0];
    expect(callArg.where).toEqual({
      published: true,
      identifier: "com.example.analytics",
      type: { not: "template" },
    });
    expect(callArg.include.versions.where).toEqual({
      published: true,
      version: { startsWith: "1.2.3-beta.1" },
      status: { notIn: [] },
    });
    expect(callArg.include.versions.take).toBe(1);
  });

  it("handles wildcard range queries (4.5.x) by stripping x and excluding prerelease & discontinued", async () => {
    prismaMock.package.findFirst.mockResolvedValue(
      makeRawPackage({
        versions: [makeRawVersion({ version: "4.5.9" })],
      })
    );

    const res = await invokeApiHandler(handler, {
      query: { packageId: "com.example.analytics", version: "4.5.x" },
    });

    expect(res.statusCode).toBe(200);
    assertApmPackageContract(res.body);
    expect(res.body.versions[0].version).toBe("4.5.9");

    const callArg = prismaMock.package.findFirst.mock.calls[0][0];
    expect(callArg.include.versions.where).toEqual({
      published: true,
      version: { startsWith: "4.5." },
      status: { notIn: ["prerelease", "discontinued"] },
    });
  });

  it("allows prerelease versions on wildcard queries when includePrerelease=true", async () => {
    prismaMock.package.findFirst.mockResolvedValue(
      makeRawPackage({
        versions: [
          makeRawVersion({ version: "4.5.10-rc.1", status: "prerelease" }),
        ],
      })
    );

    const res = await invokeApiHandler(handler, {
      query: {
        packageId: "com.example.analytics",
        version: "4.5.x",
        includePrerelease: "true",
      },
    });

    expect(res.statusCode).toBe(200);
    const callArg = prismaMock.package.findFirst.mock.calls[0][0];
    expect(callArg.include.versions.where).toEqual({
      published: true,
      version: { startsWith: "4.5." },
      status: { notIn: ["discontinued"] },
    });
  });

  it("supports viewing versioned templates via includeTemplates=true (apm view <template> <version>)", async () => {
    prismaMock.package.findFirst.mockResolvedValue(
      makeRawPackage({
        identifier: "com.example.tpl",
        type: "template",
        versions: [makeRawVersion({ version: "1.0.0" })],
      })
    );

    const res = await invokeApiHandler(handler, {
      query: {
        packageId: "com.example.tpl",
        version: "1.0.0",
        includeTemplates: "true",
      },
    });

    expect(res.statusCode).toBe(200);
    assertApmPackageContract(res.body);
    expect(res.body.type).toBe("template");
    expect(prismaMock.package.findFirst.mock.calls[0][0].where).toEqual({
      published: true,
      identifier: "com.example.tpl",
    });
  });

  it("returns 404 {} when package is not found", async () => {
    prismaMock.package.findFirst.mockResolvedValue(null);

    const res = await invokeApiHandler(handler, {
      query: { packageId: "com.example.missing", version: "1.0.0" },
    });

    expect(res.statusCode).toBe(404);
    expect(res.body).toEqual({});
  });
});
