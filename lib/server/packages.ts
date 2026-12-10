import prisma from "lib/prisma";
import { processPackageData, processPackageDataArray } from "lib/utils/processPackageData";
import { buildPackageTypeWhere } from "lib/utils/packageTypeFilter";
import type { Package } from "types/model";

export type PackageSortOption = "downloads" | "updated" | "name";

export interface PaginatedPackagesResult {
  packages: Package[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  sort: PackageSortOption;
}

export const DEFAULT_PAGE_SIZE = 20;

export function parseSortOption(raw: unknown): PackageSortOption {
  if (raw === "updated" || raw === "name" || raw === "downloads") {
    return raw;
  }
  return "downloads";
}

export function parsePageNumber(raw: unknown): number {
  const parsed = Number.parseInt(typeof raw === "string" ? raw : "", 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
}

export interface RepositoryHighlights {
  totalPackages: number;
  totalTemplates: number;
  totalDownloads: number;
  popularPackages: Package[];
  templates: Package[];
}

const DEPENDENCY_ONLY_PREFIXES = [
  "androidx.",
  "com.distriqt.playservices.",
  "com.google.",
  "com.android.",
  "com.jetbrains.",
  "com.distriqt.square.",
  "com.bumptech.",
  "io.grpc",
  "io.reactivex",
];

const DEPENDENCY_ONLY_IDENTIFIERS = [
  "com.distriqt.Core",
  "com.distriqt.Bolts",
];

function serialize<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export async function getRepositoryHighlights(): Promise<RepositoryHighlights> {
  try {
    const [totalPackages, totalTemplates, analyticsAgg, popularRaw, templatesRaw] =
      await Promise.all([
        prisma.package.count({
          where: { published: true, type: { not: "template" } },
        }),
        prisma.package.count({
          where: { published: true, type: "template" },
        }),
        prisma.analytics.aggregate({
          _sum: { downloads: true },
          where: { Package: { some: { published: true } } },
        }),
        prisma.package.findMany({
          where: {
            published: true,
            type: { not: "template" },
            AND: [
              ...DEPENDENCY_ONLY_PREFIXES.map((prefix) => ({
                NOT: { identifier: { startsWith: prefix } },
              })),
              {
                identifier: { notIn: DEPENDENCY_ONLY_IDENTIFIERS },
              },
            ],
            versions: {
              some: {
                published: true,
                status: { notIn: ["prerelease", "discontinued"] },
              },
            },
          },
          include: {
            publisher: { select: { name: true, url: true } },
            analytics: true,
            tags: true,
            versions: {
              where: {
                published: true,
                status: { notIn: ["prerelease", "discontinued"] },
              },
              orderBy: { publishedAt: "desc" },
              take: 1,
            },
          },
          orderBy: [
            { analytics: { downloads: "desc" } },
            { publishedAt: "desc" },
          ],
          take: 6,
        }),
        prisma.package.findMany({
          where: {
            published: true,
            type: "template",
            versions: {
              some: {
                published: true,
                status: { notIn: ["prerelease", "discontinued"] },
              },
            },
          },
          include: {
            publisher: { select: { name: true, url: true } },
            analytics: true,
            tags: true,
            versions: {
              where: {
                published: true,
                status: { notIn: ["prerelease", "discontinued"] },
              },
              orderBy: { publishedAt: "desc" },
              take: 1,
            },
          },
          orderBy: { publishedAt: "desc" },
          take: 4,
        }),
      ]);

    const stripHeavyFields = (pkgs: Package[]): Package[] =>
      pkgs.map((pkg) => ({
        ...pkg,
        readme: null,
        versions: (pkg.versions || []).map((v) => ({ ...v, changelog: null })),
      }));

    return {
      totalPackages,
      totalTemplates,
      totalDownloads: analyticsAgg._sum.downloads ?? 0,
      popularPackages: stripHeavyFields(
        serialize(processPackageDataArray(popularRaw))
      ),
      templates: stripHeavyFields(
        serialize(processPackageDataArray(templatesRaw))
      ),
    };
  } catch (err) {
    console.warn("Could not load repository highlights from DB:", err);
    return {
      totalPackages: 0,
      totalTemplates: 0,
      totalDownloads: 0,
      popularPackages: [],
      templates: [],
    };
  }
}

export async function getPackageByIdentifier(
  identifier: string,
  includePrerelease = false
): Promise<Package | null> {
  try {
    const excludedStatusValues = ["discontinued"];
    if (!includePrerelease) excludedStatusValues.push("prerelease");

    const packageData = await prisma.package.findFirst({
      where: {
        published: true,
        identifier,
      },
      include: {
        publisher: { select: { name: true, url: true } },
        license: true,
        analytics: true,
        tags: true,
        versions: {
          include: {
            analytics: true,
            dependencies: {
              include: {
                package: {
                  select: {
                    name: true,
                    identifier: true,
                    description: true,
                    type: true,
                  },
                },
              },
            },
            parameters: {
              include: {
                platforms: true,
              },
            },
            platforms: true,
            platformParameters: true,
          },
          where: {
            published: true,
            status: { notIn: excludedStatusValues },
          },
          orderBy: { publishedAt: "desc" },
        },
      },
    });

    if (!packageData) return null;
    return serialize(processPackageData(packageData));
  } catch (err) {
    console.error("Failed to fetch package:", identifier, err);
    return null;
  }
}

export async function getPackageWithSelectedVersion(
  identifier: string,
  version: string
): Promise<{
  packageData: Package | null;
  allVersions: Package["versions"];
}> {
  try {
    const packageData = await prisma.package.findFirst({
      where: {
        published: true,
        identifier,
      },
      include: {
        publisher: { select: { name: true, url: true } },
        license: true,
        analytics: true,
        tags: true,
        versions: {
          include: {
            analytics: true,
            dependencies: {
              include: {
                package: {
                  select: {
                    name: true,
                    identifier: true,
                    description: true,
                    type: true,
                  },
                },
              },
            },
            parameters: {
              include: {
                platforms: true,
              },
            },
            platforms: true,
            platformParameters: true,
          },
          where: {
            published: true,
          },
          orderBy: { publishedAt: "desc" },
        },
      },
    });

    if (!packageData) {
      return { packageData: null, allVersions: [] };
    }

    const processed = serialize(processPackageData(packageData)) as Package;
    const allVersions = processed.versions || [];

    // Support exact match or x range prefix
    const versionPrefix =
      version.indexOf("x") >= 0
        ? version.substring(0, version.indexOf("x"))
        : null;

    const matched = allVersions.find((v) =>
      versionPrefix ? v.version.startsWith(versionPrefix) : v.version === version
    );

    if (!matched) {
      return { packageData: null, allVersions };
    }

    return {
      packageData: {
        ...processed,
        versions: [matched],
      },
      allVersions,
    };
  } catch (err) {
    console.error("Failed to fetch package version:", identifier, version, err);
    return { packageData: null, allVersions: [] };
  }
}

export async function searchPackagesPaginated(options: {
  query?: string;
  tag?: string;
  type?: string;
  page?: number;
  pageSize?: number;
  sort?: PackageSortOption;
}): Promise<PaginatedPackagesResult> {
  const {
    query,
    tag,
    type,
    page = 1,
    pageSize = DEFAULT_PAGE_SIZE,
    sort = "downloads",
  } = options;

  const trimmedQuery = query?.trim() ?? "";
  const trimmedTag = tag?.trim() ?? "";
  const typeWhere = buildPackageTypeWhere(
    type && type !== "all" ? type : undefined,
    "true"
  );

  try {
    let tagPackageIndexes: number[] = [];
    if (trimmedTag.length > 0) {
      const tags = await prisma.tag.findMany({
        where: { name: { contains: trimmedTag } },
        select: {
          packages: { select: { index: true } },
        },
      });
      tagPackageIndexes = tags.flatMap((t) => t.packages.map((p) => p.index));
    }

    const orConditions: Record<string, unknown>[] = [];
    if (trimmedQuery.length > 0) {
      orConditions.push(
        { name: { contains: trimmedQuery } },
        { identifier: { contains: trimmedQuery } },
        { description: { contains: trimmedQuery } },
        { readme: { contains: trimmedQuery } },
        { tags: { some: { name: trimmedQuery } } }
      );
    }
    if (trimmedTag.length > 0) {
      orConditions.push({ index: { in: tagPackageIndexes } });
    }

    const where = {
      published: true,
      ...typeWhere,
      ...(orConditions.length > 0 ? { OR: orConditions } : {}),
    };

    const cardSelect = {
      index: true,
      name: true,
      description: true,
      identifier: true,
      url: true,
      docUrl: true,
      type: true,
      published: true,
      publishedAt: true,
      purchaseUrl: true,
      publisher: { select: { name: true, url: true } },
      analytics: {
        select: { downloads: true, installs: true, uninstalls: true },
      },
      tags: { select: { name: true } },
      versions: {
        where: {
          published: true,
          status: { notIn: ["prerelease", "discontinued"] },
        },
        orderBy: { publishedAt: "desc" as const },
        take: 1,
        select: {
          version: true,
          published: true,
          status: true,
          publishedAt: true,
          sourceUrl: true,
          checksum: true,
        },
      },
    };

    let total: number;
    let totalPages: number;
    let safePage: number;
    let rows: Array<{
      index: number;
      name: string;
      description: string;
      identifier: string;
      url: string;
      docUrl: string;
      type: string;
      published: boolean;
      publishedAt: Date;
      purchaseUrl: string;
      publisher: { name: string; url: string };
      analytics: { downloads: number; installs: number; uninstalls: number } | null;
      tags: Array<{ name: string }>;
      versions: Array<{
        version: string;
        published: boolean;
        status: string;
        publishedAt: Date;
        sourceUrl: string;
        checksum: string;
      }>;
    }>;

    if (sort === "updated") {
      // Package.publishedAt reflects initial package creation, not the latest version release.
      // Sort globally by each package's latest published stable version date before paginating.
      const candidates = await prisma.package.findMany({
        where,
        select: {
          index: true,
          name: true,
          publishedAt: true,
          versions: {
            where: {
              published: true,
              status: { notIn: ["prerelease", "discontinued"] },
            },
            orderBy: { publishedAt: "desc" },
            take: 1,
            select: { publishedAt: true },
          },
        },
      });

      candidates.sort((a, b) => {
        const aVer = a.versions[0]?.publishedAt.getTime() ?? -1;
        const bVer = b.versions[0]?.publishedAt.getTime() ?? -1;
        if (bVer !== aVer) return bVer - aVer;
        const bPkg = b.publishedAt.getTime();
        const aPkg = a.publishedAt.getTime();
        if (bPkg !== aPkg) return bPkg - aPkg;
        return a.name.localeCompare(b.name);
      });

      total = candidates.length;
      totalPages = Math.max(1, Math.ceil(total / pageSize));
      safePage = Math.min(Math.max(1, page), totalPages);
      const skip = (safePage - 1) * pageSize;
      const pageIndexes = candidates
        .slice(skip, skip + pageSize)
        .map((c) => c.index);

      if (pageIndexes.length === 0) {
        rows = [];
      } else {
        const fetched = await prisma.package.findMany({
          where: { index: { in: pageIndexes } },
          select: cardSelect,
        });
        const byIndex = new Map(fetched.map((row) => [row.index, row]));
        rows = pageIndexes
          .map((id) => byIndex.get(id))
          .filter((row): row is NonNullable<typeof row> => row !== undefined);
      }
    } else {
      total = await prisma.package.count({ where });
      totalPages = Math.max(1, Math.ceil(total / pageSize));
      safePage = Math.min(Math.max(1, page), totalPages);
      const skip = (safePage - 1) * pageSize;

      const orderBy =
        sort === "name"
          ? [{ name: "asc" as const }]
          : [
              { analytics: { downloads: "desc" as const } },
              { publishedAt: "desc" as const },
            ];

      rows = await prisma.package.findMany({
        where,
        select: cardSelect,
        orderBy,
        skip,
        take: pageSize,
      });
    }

    const packages: Package[] = rows.map(({ index: _index, ...row }) => ({
      ...row,
      readme: null,
      publishedAt: row.publishedAt.toISOString(),
      tags: row.tags.map((t) => t.name),
      versions: row.versions.map((v) => ({
        ...v,
        publishedAt: v.publishedAt.toISOString(),
      })),
    }));

    return {
      packages,
      total,
      page: safePage,
      pageSize,
      totalPages,
      sort,
    };
  } catch (err) {
    console.error("Failed to run paginated package search:", err);
    return {
      packages: [],
      total: 0,
      page: 1,
      pageSize,
      totalPages: 1,
      sort,
    };
  }
}
