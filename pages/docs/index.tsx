import type { GetStaticProps } from "next";
import Link from "next/link";
import DocsLayout from "components/docs/DocsLayout";
import { getDocPage, getDocsSections } from "lib/docs";
import type { DocPageData, DocSection } from "lib/docs";
import styles from "./index.module.css";

interface DocsIndexProps {
  doc: DocPageData;
  sections: DocSection[];
}

const quickCards = [
  {
    href: "/docs/installation",
    tag: "Setup",
    title: "Install APM",
    desc: "Configure AIR_HOME, AIR_TOOLS, and verify apm on macOS, Windows, or Linux.",
  },
  {
    href: "/docs/quick-start",
    tag: "5-min Guide",
    title: "Quick Start",
    desc: "Init a project, install an ANE with dependencies, and generate your app descriptor.",
  },
  {
    href: "/docs/templates",
    tag: "Scaffolding",
    title: "Project Templates",
    desc: "Bootstrap complete AIR apps with apm init create from repository or GitHub.",
  },
  {
    href: "/docs/generate",
    tag: "Automation",
    title: "App Descriptor Merge",
    desc: "Merge Android manifests, iOS & macOS InfoAdditions, and Entitlements automatically.",
  },
  {
    href: "/docs/creating-packages",
    tag: "Publishers",
    title: "Create & Publish Packages",
    desc: "Build .airpackage bundles and publish ANEs, SWCs, or templates to the repository.",
  },
  {
    href: "/docs/project-definition",
    tag: "Reference",
    title: "project.apm Schema",
    desc: "Full reference for dependencies, buildTypes, platformConfigurations, and deployOptions.",
  },
];

export default function DocsIndexPage({ doc, sections }: DocsIndexProps) {
  return (
    <DocsLayout
      doc={doc}
      sections={sections}
      headerExtra={
        <div className={styles.cardGrid}>
          {quickCards.map((card) => (
            <Link key={card.href} href={card.href} className={styles.card}>
              <span className={styles.cardTag}>{card.tag}</span>
              <h2 className={styles.cardTitle}>{card.title}</h2>
              <p className={styles.cardDesc}>{card.desc}</p>
            </Link>
          ))}
        </div>
      }
    />
  );
}

export const getStaticProps: GetStaticProps<DocsIndexProps> = async () => {
  const doc = getDocPage("index");
  if (!doc) {
    return { notFound: true };
  }
  return {
    props: {
      doc,
      sections: getDocsSections(),
    },
  };
};
