import { describe, it, expect } from "vitest";
import { navItems } from "components/layout/NavBar";

function activeLabels(pathname: string, type = "", slug = ""): string[] {
  return navItems
    .filter((item) => item.match(pathname, type, slug))
    .map((item) => item.label);
}

describe("NavBar active route matching", () => {
  it("marks Quick Start (and not Docs) active on /docs/[slug] when slug is quick-start", () => {
    expect(activeLabels("/docs/[slug]", "", "quick-start")).toEqual([
      "Quick Start",
    ]);
  });

  it("marks Docs active on /docs and other /docs/[slug] pages", () => {
    expect(activeLabels("/docs")).toEqual(["Docs"]);
    expect(activeLabels("/docs/[slug]", "", "installation")).toEqual(["Docs"]);
    expect(activeLabels("/docs/[slug]", "", "faq")).toEqual(["Docs"]);
  });

  it("distinguishes Packages vs Templates using the type query parameter", () => {
    expect(activeLabels("/packages")).toEqual(["Packages"]);
    expect(activeLabels("/packages/[packageId]")).toEqual(["Packages"]);
    expect(activeLabels("/packages", "template")).toEqual(["Templates"]);
  });

  it("marks no primary nav item active on the homepage or policy page", () => {
    expect(activeLabels("/")).toEqual([]);
    expect(activeLabels("/policy")).toEqual([]);
  });
});
