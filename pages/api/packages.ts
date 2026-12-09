import type { NextApiRequest, NextApiResponse } from "next";
import prisma from "../../lib/prisma";
import { processPackageDataArray } from "lib/utils/processPackageData";
import { buildPackageTypeWhere } from "lib/utils/packageTypeFilter";

export default async (req: NextApiRequest, res: NextApiResponse) => {
  const includePrerelease =
    req.query.includePrerelease === undefined
      ? false
      : req.query.includePrerelease == "true";
  var excludedStatusValues = [];
  if (!includePrerelease) excludedStatusValues.push("prerelease");

  const { type, includeTemplates } = req.query;
  const typeWhere = buildPackageTypeWhere(type, includeTemplates);

  const packages = await prisma.package.findMany({
    where: {
      published: true,
      ...typeWhere,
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
