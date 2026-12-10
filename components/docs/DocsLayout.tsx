import Link from "next/link";
import Layout from "components/layout/Layout";
import MarkdownRenderer from "components/common/MarkdownRenderer";
import type { DocPageData, DocSection } from "lib/docs";
import styles from "./DocsLayout.module.css";

interface DocsLayoutProps {
  doc: DocPageData;
  sections: DocSection[];
  headerExtra?: React.ReactNode;
}

function docHref(slug: string): string {
  return slug === "index" ? "/docs" : `/docs/${slug}`;
}

export default function DocsLayout({
  doc,
  sections,
  headerExtra,
}: DocsLayoutProps) {
  const { meta, content, headings, prev, next } = doc;

  return (
    <Layout title={`${meta.title} — Docs`} description={meta.description}>
      <div className={`pageContainer ${styles.shell}`}>
        {/* Mobile docs menu */}
        <details className={styles.mobileNav}>
          <summary className={styles.mobileNavSummary}>
            <span>Documentation Menu</span>
            <span className={styles.mobileNavCurrent}>{meta.title}</span>
          </summary>
          <nav aria-label="Documentation" className={styles.mobileNavBody}>
            {sections.map((section) => (
              <div key={section.title} className={styles.navGroup}>
                <p className={styles.navGroupTitle}>{section.title}</p>
                <ul className={styles.navList}>
                  {section.items.map((item) => {
                    const active = item.slug === meta.slug;
                    return (
                      <li key={item.slug}>
                        <Link
                          href={docHref(item.slug)}
                          className={styles.navLink}
                          aria-current={active ? "page" : undefined}
                        >
                          {item.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </details>

        {/* Left Sticky Sidebar */}
        <aside className={styles.sidebar} aria-label="Documentation">
          <nav aria-label="Documentation sections" className={styles.sidebarNav}>
            {sections.map((section) => (
              <div key={section.title} className={styles.navGroup}>
                <p className={styles.navGroupTitle}>{section.title}</p>
                <ul className={styles.navList}>
                  {section.items.map((item) => {
                    const active = item.slug === meta.slug;
                    return (
                      <li key={item.slug}>
                        <Link
                          href={docHref(item.slug)}
                          className={styles.navLink}
                          aria-current={active ? "page" : undefined}
                        >
                          {item.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Documentation Content */}
        <article className={styles.article}>
          <header className={styles.articleHeader}>
            <div className={styles.breadcrumb}>
              <Link href="/docs">Docs</Link>
              <span aria-hidden="true">/</span>
              <span>{meta.section}</span>
            </div>
            <h1 className={styles.title}>{meta.title}</h1>
            <p className={styles.lead}>{meta.description}</p>
          </header>

          {headerExtra}

          <MarkdownRenderer content={content} skipFirstH1 />

          <footer className={styles.articleFooter}>
            <div className={styles.editNote}>
              <span>Need help or found an issue with the docs?</span>
              <a
                href="https://github.com/airsdk/apm/discussions"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ask in GitHub Discussions ↗
              </a>
            </div>

            <nav className={styles.pager} aria-label="Documentation pagination">
              {prev ? (
                <Link href={docHref(prev.slug)} className={styles.pagerCard}>
                  <span className={styles.pagerDir}>← Previous</span>
                  <span className={styles.pagerTitle}>{prev.title}</span>
                </Link>
              ) : (
                <div />
              )}
              {next ? (
                <Link
                  href={docHref(next.slug)}
                  className={`${styles.pagerCard} ${styles.pagerNext}`}
                >
                  <span className={styles.pagerDir}>Next →</span>
                  <span className={styles.pagerTitle}>{next.title}</span>
                </Link>
              ) : (
                <div />
              )}
            </nav>
          </footer>
        </article>

        {/* Right Sticky Table of Contents */}
        {headings.length > 0 && (
          <aside className={styles.toc} aria-label="On this page">
            <div className={styles.tocInner}>
              <p className={styles.tocTitle}>On this page</p>
              <ul className={styles.tocList}>
                {headings.map((h) => (
                  <li
                    key={h.id}
                    className={
                      h.level === 3 ? styles.tocItemSub : styles.tocItem
                    }
                  >
                    <a href={`#${h.id}`} className={styles.tocLink}>
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}
      </div>
    </Layout>
  );
}
