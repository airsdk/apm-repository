import fs from "fs";
import path from "path";

export interface DocPageMeta {
  slug: string;
  file: string;
  title: string;
  description: string;
  section: string;
}

export interface DocSection {
  title: string;
  items: DocPageMeta[];
}

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface DocPageData {
  meta: DocPageMeta;
  content: string;
  headings: TocHeading[];
  prev: DocPageMeta | null;
  next: DocPageMeta | null;
}

export const DOCS_PAGES: DocPageMeta[] = [
  // Getting Started
  {
    slug: "index",
    file: "Home.md",
    title: "APM Overview",
    description:
      "Introduction to the AIR Package Manager (apm) — dependency management, project templates, and application descriptor generation for AIR.",
    section: "Getting Started",
  },
  {
    slug: "concept",
    file: "Concept.md",
    title: "Concept & Architecture",
    description:
      "Why APM has zero runtime footprint, how it works alongside Android Gradle, and how it keeps multi-extension AIR apps reliable and reproducible.",
    section: "Getting Started",
  },
  {
    slug: "faq",
    file: "FAQ.md",
    title: "FAQ",
    description:
      "Answers to common questions about runtime footprint, Android Gradle compatibility, shared Core and modular dependencies, CI/CD, and publishing.",
    section: "Getting Started",
  },
  {
    slug: "installation",
    file: "Installation.md",
    title: "Installation",
    description:
      "Install apm and configure AIR_HOME and AIR_TOOLS on macOS, Linux, and Windows.",
    section: "Getting Started",
  },
  {
    slug: "quick-start",
    file: "Quick Start.md",
    title: "Quick Start",
    description:
      "Initialise an AIR project, search and install packages, configure parameters, and generate your application descriptor.",
    section: "Getting Started",
  },

  // Using APM
  {
    slug: "usage",
    file: "Usage.md",
    title: "CLI Usage & Authentication",
    description:
      "General commands, configuration, updating apm, GitHub authentication for private packages, and environment variables.",
    section: "Using APM",
  },
  {
    slug: "projects-and-packages",
    file: "Usage-ProjectsAndPackages.md",
    title: "Projects & Packages",
    description:
      "Manage project parameters, build types, target platforms, platform configurations, and install, update, or remove packages.",
    section: "Using APM",
  },
  {
    slug: "templates",
    file: "Usage-Templates.md",
    title: "Project Templates",
    description:
      "Bootstrap new AIR projects from repository templates, local .airpackage files, or GitHub repositories with apm init create.",
    section: "Using APM",
  },
  {
    slug: "generate",
    file: "Usage-Generate.md",
    title: "Generate App Descriptor",
    description:
      "Automatically merge Android manifests, iOS & macOS InfoAdditions and Entitlements, and extension IDs.",
    section: "Using APM",
  },
  {
    slug: "airsdk",
    file: "Usage-AIRSDK.md",
    title: "AIR SDK Management",
    description:
      "List, inspect release notes, and install HARMAN AIR SDK versions directly from apm.",
    section: "Using APM",
  },

  // Authoring Packages
  {
    slug: "creating-packages",
    file: "Usage-CreatingPackages.md",
    title: "Creating & Publishing Packages",
    description:
      "Create, structure, build, and publish ANE, SWC, source, and template packages to the AIR Package Repository.",
    section: "Authoring Packages",
  },
  {
    slug: "versioning",
    file: "Versioning.md",
    title: "Semantic Versioning",
    description:
      "How apm uses SemVer and version ranges (1.0.x, 1.x.x) to resolve compatible package updates.",
    section: "Authoring Packages",
  },

  // Reference & Development
  {
    slug: "project-definition",
    file: "ProjectDefinition.md",
    title: "Project Definition (project.apm)",
    description:
      "Complete schema reference for project.apm configuration, dependencies, platforms, deployOptions, and buildTypes.",
    section: "Reference",
  },
  {
    slug: "package-definition",
    file: "PackageDefinition.md",
    title: "Package Definition (package.json)",
    description:
      "Complete schema reference for .airpackage structure and package.json metadata.",
    section: "Reference",
  },
  {
    slug: "package-repository",
    file: "PackageRepository.md",
    title: "Package Repository",
    description:
      "Hosting package assets on GitHub Releases and targeting local or custom repositories with APM_REPOSITORY.",
    section: "Reference",
  },
  {
    slug: "development",
    file: "Development.md",
    title: "Development & Contributing",
    description:
      "Building apm from source and contributor architecture guides.",
    section: "Reference",
  },
];

const WIKI_PAGE_TO_ROUTE: Record<string, string> = {
  home: "/docs",
  concept: "/docs/concept",
  faq: "/docs/faq",
  installation: "/docs/installation",
  "quick start": "/docs/quick-start",
  "quick-start": "/docs/quick-start",
  usage: "/docs/usage",
  "usage-projectsandpackages": "/docs/projects-and-packages",
  "usage-templates": "/docs/templates",
  "usage-generate": "/docs/generate",
  "usage-airsdk": "/docs/airsdk",
  "usage-creatingpackages": "/docs/creating-packages",
  versioning: "/docs/versioning",
  projectdefinition: "/docs/project-definition",
  packagedefinition: "/docs/package-definition",
  packagerepository: "/docs/package-repository",
  development: "/docs/development",
};

export function getDocHref(slug: string): string {
  return slug === "index" ? "/docs" : `/docs/${slug}`;
}

export function getDocsSections(): DocSection[] {
  const map = new Map<string, DocPageMeta[]>();
  for (const page of DOCS_PAGES) {
    const list = map.get(page.section) ?? [];
    list.push(page);
    map.set(page.section, list);
  }
  return Array.from(map.entries()).map(([title, items]) => ({ title, items }));
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function resolveWikiLink(target: string): string {
  const [rawPage, hash] = target.split("#");
  const key = rawPage.trim().toLowerCase();
  const baseRoute = WIKI_PAGE_TO_ROUTE[key] ?? "/docs";
  return hash ? `${baseRoute}#${hash.trim()}` : baseRoute;
}

function transformWikiMarkdown(raw: string, slug: string): string {
  let content = raw.replace(/\r\n/g, "\n");

  // Remove the decorative hero banner from Home.md since the docs hub has its own header
  if (slug === "index") {
    content = content.replace(/^!\[\]\(images\/hero\.png\)\s*/gm, "");
  }

  // Rewrite wiki image paths: ![](images/foo.png) -> ![Screenshot](/images/docs/foo.png)
  content = content.replace(
    /!\[([^\]]*)\]\(images\/([^)]+)\)/g,
    (_match, alt: string, filename: string) => {
      const cleanAlt =
        alt.trim() ||
        filename
          .replace(/\.[^.]+$/, "")
          .replace(/[_-]+/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());
      return `![${cleanAlt}](/images/docs/${filename})`;
    }
  );

  // Convert GitHub Wiki [[Label|Target]] and [[Target]] links to internal /docs/... links
  content = content.replace(
    /\[\[([^\]|]+)\|([^\]]+)\]\]/g,
    (_match, label: string, target: string) =>
      `[${label.trim()}](${resolveWikiLink(target)})`
  );
  content = content.replace(
    /\[\[([^\]]+)\]\]/g,
    (_match, target: string) =>
      `[${target.trim()}](${resolveWikiLink(target)})`
  );

  // Clean code fence attributes like ```json title="project.apm" -> ```json
  content = content.replace(/^```(\w+)\s+title="[^"]*"/gm, "```$1");

  return content.trim();
}

function extractHeadings(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const slugCounts = new Map<string, number>();
  const lines = markdown.split("\n");
  let inFence = false;

  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = /^(#{2,3})\s+(.+?)\s*#*$/.exec(line);
    if (!match) continue;

    const level = match[1].length as 2 | 3;
    const rawText = match[2]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[`*_~]/g, "")
      .trim();

    const base = slugifyHeading(rawText) || "section";
    const count = slugCounts.get(base) ?? 0;
    slugCounts.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count}`;

    headings.push({ id, text: rawText, level });
  }

  return headings;
}

export function getAllDocSlugs(): string[] {
  return DOCS_PAGES.filter((p) => p.slug !== "index").map((p) => p.slug);
}

export function getDocPage(slug: string): DocPageData | null {
  const index = DOCS_PAGES.findIndex((p) => p.slug === slug);
  if (index === -1) return null;

  const meta = DOCS_PAGES[index];
  const filePath = path.join(process.cwd(), "content", "docs", meta.file);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const content = transformWikiMarkdown(raw, slug);
  const headings = extractHeadings(content);

  return {
    meta,
    content,
    headings,
    prev: index > 0 ? DOCS_PAGES[index - 1] : null,
    next: index < DOCS_PAGES.length - 1 ? DOCS_PAGES[index + 1] : null,
  };
}
