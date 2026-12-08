import type { NextApiRequest, NextApiResponse } from "next";
import prisma from "../../lib/prisma";
import { processPackageDataArray } from "lib/utils/processPackageData";
import { buildPackageTypeWhere } from "lib/utils/packageTypeFilter";

export default async (req: NextApiRequest, res: NextApiResponse) => {
  const { q, t, type, includeTemplates } = req.query;

  const includePrerelease =
    req.query.includePrerelease === undefined
      ? false
      : req.query.includePrerelease == "true";
  var excludedStatusValues = [];
  if (!includePrerelease) excludedStatusValues.push("prerelease");

  const typeWhere = buildPackageTypeWhere(type, includeTemplates);

  const hasQuery = q !== undefined && String(q).length > 0;
  const hasTag = t !== undefined && String(t).length > 0;

  let tagPackageIndexes: number[] = [];
  if (hasTag) {
    const tags = await prisma.tag.findMany({
      where: {
        name: { contains: String(t) },
      },
      select: {
        packages: {
          select: {
            index: true,
          },
        },
      },
    });
    tagPackageIndexes = tags.flatMap((tag) =>
      tag.packages.flatMap((p) => p.index)
    );
  }

  const orConditions: any[] = [];
  if (hasQuery) {
    orConditions.push(
      { name: { contains: String(q) } },
      { identifier: { contains: String(q) } },
      { description: { contains: String(q) } },
      { readme: { contains: String(q) } },
      {
        tags: {
          some: { name: String(q) },
        },
      }
    );
  }
  if (hasTag) {
    orConditions.push({ index: { in: tagPackageIndexes } });
  }

  const packages = await prisma.package.findMany({
    where: {
      published: true,
      ...typeWhere,
      ...(orConditions.length > 0 ? { OR: orConditions } : {}),
    },
    include: {
      publisher: { select: { name: true, url: true } },
      tags: true,
      versions: {
        where: {
          published: true,
          status: { notIn: excludedStatusValues },
        },
        orderBy: {
          publishedAt: "desc",
        },
        take: 1,
      },
    },
  });

  res.status(200).json(processPackageDataArray(packages));
};
