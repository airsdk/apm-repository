import prisma from "lib/prisma";
import { processPackageData, processPackageDataArray } from "lib/utils/processPackageData";
import type { Package } from "types/model";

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
