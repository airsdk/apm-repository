import { describe, it, expect, vi, beforeEach } from "vitest";
import { prismaMock, resetPrismaMock } from "../helpers/mockPrisma";
import { invokeApiHandler } from "../helpers/mockHttp";
import { makeRawPackage } from "../helpers/fixtures";
import { assertApmPackageContract } from "../helpers/apmContract";

vi.mock("../../lib/prisma", () => ({ default: prismaMock }));

const { default: handler } = await import("../../pages/api/search");

describe("GET /api/search", () => {
  beforeEach(() => {
    resetPrismaMock();
  });

  it("searches by keyword q across name, identifier, description, readme, and exact tag", async () => {
    prismaMock.package.findMany.mockResolvedValue([
      makeRawPackage({ identifier: "com.distriqt.Firebase" }),
    ]);

    const res = await invokeApiHandler(handler, {
      query: { q: "firebase" },
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
    assertApmPackageContract(res.body[0]);

    expect(prismaMock.tag.findMany).not.toHaveBeenCalled();
    expect(prismaMock.package.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          published: true,
          type: { not: "template" },
          OR: [
            { name: { contains: "firebase" } },
            { identifier: { contains: "firebase" } },
            { description: { contains: "firebase" } },
            { readme: { contains: "firebase" } },
            { tags: { some: { name: "firebase" } } },
          ],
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

  it("searches by tag substring t and resolves matching package indexes", async () => {
    prismaMock.tag.findMany.mockResolvedValue([
      { packages: [{ index: 10 }, { index: 12 }] },
    ]);
    prismaMock.package.findMany.mockResolvedValue([
      makeRawPackage({ identifier: "com.example.push" }),
    ]);

    const res = await invokeApiHandler(handler, {
      query: { t: "push" },
    });

    expect(res.statusCode).toBe(200);
    expect(prismaMock.tag.findMany).toHaveBeenCalledWith({
      where: { name: { contains: "push" } },
      select: { packages: { select: { index: true } } },
    });
    const callArg = prismaMock.package.findMany.mock.calls[0][0];
    expect(callArg.where.OR).toEqual([{ index: { in: [10, 12] } }]);
  });

  it("supports empty query q with type filter (apm search --type template)", async () => {
    prismaMock.package.findMany.mockResolvedValue([
      makeRawPackage({
        identifier: "com.example.helloworld",
        type: "template",
      }),
    ]);

    const res = await invokeApiHandler(handler, {
      query: { q: "", type: "template", includePrerelease: "false" },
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
    expect(callArg.where.OR).toBeUndefined();
  });

  it("forwards includePrerelease=true and includeTemplates=true from apm RepositoryQueryOptions", async () => {
    prismaMock.package.findMany.mockResolvedValue([]);

    const res = await invokeApiHandler(handler, {
      query: {
        q: "starling",
        includePrerelease: "true",
        includeTemplates: "true",
      },
    });

    expect(res.statusCode).toBe(200);
    const callArg = prismaMock.package.findMany.mock.calls[0][0];
    expect(callArg.where.type).toBeUndefined();
    expect(callArg.include.versions.where.status.notIn).toEqual([]);
  });
});
