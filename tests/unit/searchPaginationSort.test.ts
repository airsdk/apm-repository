import { describe, it, expect, vi, beforeEach } from "vitest";
import { prismaMock, resetPrismaMock } from "../helpers/mockPrisma";

vi.mock("lib/prisma", () => ({ default: prismaMock }));

const { searchPackagesPaginated } = await import("lib/server/packages");

function makeDbCardRow(opts: {
  index: number;
  identifier: string;
  name: string;
  pkgPublishedAt: string;
  verPublishedAt?: string;
}) {
  return {
    index: opts.index,
    identifier: opts.identifier,
    name: opts.name,
    description: `${opts.name} description`,
    url: "https://airsdk.dev",
    docUrl: "",
    type: "ane",
    published: true,
    publishedAt: new Date(opts.pkgPublishedAt),
    purchaseUrl: "",
    publisher: { name: "AIR SDK", url: "https://airsdk.dev" },
    analytics: { downloads: 100, installs: 50, uninstalls: 0 },
    tags: [{ name: "air" }],
    versions: opts.verPublishedAt
      ? [
          {
            version: "1.0.0",
            published: true,
            status: "release",
            publishedAt: new Date(opts.verPublishedAt),
            sourceUrl: "https://example.com/pkg.airpackage",
            checksum: "abc123",
          },
        ]
      : [],
  };
}

describe("searchPackagesPaginated (sort=updated)", () => {
  beforeEach(() => {
    resetPrismaMock();
  });

  it("orders globally by latest stable version publishedAt descending rather than stale Package.publishedAt", async () => {
    // Old package (created 2021) updated most recently (Dec 2026)
    const oldPkgRecentlyUpdated = makeDbCardRow({
      index: 1,
      identifier: "com.example.old-active",
      name: "Old Active",
      pkgPublishedAt: "2021-06-01T00:00:00Z",
      verPublishedAt: "2026-12-09T00:00:00Z",
    });
    // Newer package (created 2025) last updated in Jan 2026
    const newerPkgStale = makeDbCardRow({
      index: 2,
      identifier: "com.example.newer-stale",
      name: "Newer Stale",
      pkgPublishedAt: "2025-11-01T00:00:00Z",
      verPublishedAt: "2026-01-15T00:00:00Z",
    });
    // Package created today with no stable release version yet
    const noStableVersion = makeDbCardRow({
      index: 3,
      identifier: "com.example.prerelease-only",
      name: "Prerelease Only",
      pkgPublishedAt: "2026-12-10T00:00:00Z",
    });

    const candidates = [newerPkgStale, noStableVersion, oldPkgRecentlyUpdated].map(
      (r) => ({
        index: r.index,
        name: r.name,
        publishedAt: r.publishedAt,
        versions: r.versions.map((v) => ({ publishedAt: v.publishedAt })),
      })
    );

    // Page 1 (pageSize 2) should return [oldPkgRecentlyUpdated, newerPkgStale]
    prismaMock.package.findMany
      .mockResolvedValueOnce(candidates)
      .mockResolvedValueOnce([newerPkgStale, oldPkgRecentlyUpdated]); // intentionally out of order from SQL IN(...)

    const page1 = await searchPackagesPaginated({
      page: 1,
      pageSize: 2,
      sort: "updated",
    });

    expect(page1.total).toBe(3);
    expect(page1.totalPages).toBe(2);
    expect(page1.page).toBe(1);
    expect(page1.packages.map((p) => p.identifier)).toEqual([
      "com.example.old-active",
      "com.example.newer-stale",
    ]);
    // Internal index must not leak onto returned Package objects
    expect((page1.packages[0] as any).index).toBeUndefined();

    // Page 2 (pageSize 2) should return [noStableVersion]
    prismaMock.package.findMany
      .mockResolvedValueOnce(candidates)
      .mockResolvedValueOnce([noStableVersion]);

    const page2 = await searchPackagesPaginated({
      page: 2,
      pageSize: 2,
      sort: "updated",
    });

    expect(page2.page).toBe(2);
    expect(page2.packages.map((p) => p.identifier)).toEqual([
      "com.example.prerelease-only",
    ]);
  });
});
