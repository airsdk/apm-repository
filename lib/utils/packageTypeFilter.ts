export function buildPackageTypeWhere(
  typeQuery: string | string[] | undefined,
  includeTemplatesQuery?: string | string[] | undefined
): Record<string, any> {
  const typeFilter = (
    Array.isArray(typeQuery)
      ? typeQuery
      : typeQuery !== undefined
        ? [typeQuery]
        : []
  )
    .flatMap((v) => String(v).split(","))
    .map((v) => v.trim().toLowerCase())
    .filter((v) => v.length > 0);

  if (typeFilter.length > 0) {
    return { type: { in: typeFilter } };
  }

  const includeTemplates = includeTemplatesQuery === "true";
  if (!includeTemplates) {
    return { type: { not: "template" } };
  }

  return {};
}
