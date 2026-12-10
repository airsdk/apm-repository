import { describe, it, expect } from "vitest";
import { buildPackageTypeWhere } from "lib/utils/packageTypeFilter";

describe("buildPackageTypeWhere", () => {
  it("excludes templates by default when neither type nor includeTemplates is provided", () => {
    expect(buildPackageTypeWhere(undefined, undefined)).toEqual({
      type: { not: "template" },
    });
  });

  it("excludes templates when includeTemplates is not 'true'", () => {
    expect(buildPackageTypeWhere(undefined, "false")).toEqual({
      type: { not: "template" },
    });
    expect(buildPackageTypeWhere("", "0")).toEqual({
      type: { not: "template" },
    });
  });

  it("returns empty filter when includeTemplates is 'true' and no type is specified", () => {
    expect(buildPackageTypeWhere(undefined, "true")).toEqual({});
  });

  it("filters by single explicit type (including template) case-insensitively", () => {
    expect(buildPackageTypeWhere("template")).toEqual({
      type: { in: ["template"] },
    });
    expect(buildPackageTypeWhere(" ANE ")).toEqual({
      type: { in: ["ane"] },
    });
  });

  it("splits comma-separated types and trims whitespace", () => {
    expect(buildPackageTypeWhere("ane, swc, SRC")).toEqual({
      type: { in: ["ane", "swc", "src"] },
    });
  });

  it("handles repeated query parameter arrays", () => {
    expect(buildPackageTypeWhere(["ane", "swc,template"])).toEqual({
      type: { in: ["ane", "swc", "template"] },
    });
  });

  it("falls back to template exclusion when type contains only blanks/commas", () => {
    expect(buildPackageTypeWhere(" , , ")).toEqual({
      type: { not: "template" },
    });
  });
});
