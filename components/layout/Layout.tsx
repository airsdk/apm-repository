import Head from "next/head";
import Link from "next/link";
import NavBar from "./NavBar";
import styles from "./Layout.module.css";

export const siteTitle = "APM — AIR Package Manager & Repository";
export const siteDescription =
  "Discover, install, and publish AIR Native Extensions (ANEs), SWC libraries, source packages, and project templates with apm, the AIR Package Manager.";

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  showNavSearch?: boolean;
  home?: boolean;
}

export default function Layout({
  children,
  title,
  description = siteDescription,
  showNavSearch,
  home,
}: LayoutProps) {
  const fullTitle = title ? `${title} | ${siteTitle}` : siteTitle;
  const shouldShowSearch = showNavSearch ?? !home;

  return (
    <div className={styles.wrapper}>
      <Head>
        <title>{fullTitle}</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={fullTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <NavBar showSearch={shouldShowSearch} />

      <main id="main-content" className={styles.main}>
        {children}
      </main>

      <footer className={styles.footer}>
        <div className="pageContainer">
          <div className={styles.footerGrid}>
            <div className={styles.footerBrandCol}>
              <Link href="/" className={styles.footerBrand}>
                <img
                  src="/images/logo.svg"
                  alt=""
                  width={28}
                  height={28}
                />
                <span>
                  <strong>apm</strong> · AIR Package Repository
                </span>
              </Link>
              <p className={styles.footerTagline}>
                Modern dependency management, project templating, and automated
                application descriptor generation for cross-platform AIR
                applications.
              </p>
            </div>

            <div className={styles.footerCol}>
              <h2 className={styles.footerHeading}>Documentation</h2>
              <ul className={styles.footerLinks}>
                <li>
                  <Link href="/docs/concept">Concept &amp; Architecture</Link>
                </li>
                <li>
                  <Link href="/docs/faq">FAQ</Link>
                </li>
                <li>
                  <Link href="/docs/installation">Installation</Link>
                </li>
                <li>
                  <Link href="/docs/quick-start">Quick Start</Link>
                </li>
                <li>
                  <Link href="/docs/templates">Project Templates</Link>
                </li>
                <li>
                  <Link href="/docs/generate">App Descriptor Generation</Link>
                </li>
                <li>
                  <Link href="/docs/creating-packages">Creating Packages</Link>
                </li>
              </ul>
            </div>

            <div className={styles.footerCol}>
              <h2 className={styles.footerHeading}>Repository</h2>
              <ul className={styles.footerLinks}>
                <li>
                  <Link href="/packages?page=1">Browse All Packages</Link>
                </li>
                <li>
                  <Link href="/packages?type=ane">Native Extensions (ANE)</Link>
                </li>
                <li>
                  <Link href="/packages?type=swc">SWC Libraries</Link>
                </li>
                <li>
                  <Link href="/packages?type=template">Starter Templates</Link>
                </li>
                <li>
                  <Link href="/policy">Repository Policy</Link>
                </li>
              </ul>
            </div>

            <div className={styles.footerCol}>
              <h2 className={styles.footerHeading}>Community</h2>
              <ul className={styles.footerLinks}>
                <li>
                  <a
                    href="https://airsdk.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    AIR SDK Developer Portal ↗
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/airsdk/apm/releases"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Download APM CLI ↗
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/airsdk/apm"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    APM on GitHub ↗
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/airsdk/apm-repository"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Repository Source ↗
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className={styles.footerBottom}>
            <span>
              MIT Open Source · Built for the{" "}
              <a
                href="https://airsdk.dev"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.bottomLink}
              >
                AIR SDK
              </a>{" "}
              developer community.
            </span>
            <div className={styles.bottomLinks}>
              <Link href="/policy">Policy</Link>
              <Link href="/docs/package-repository">API &amp; Self-Hosting</Link>
              <a
                href="https://github.com/airsdk/apm/discussions"
                target="_blank"
                rel="noopener noreferrer"
              >
                Discussions
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
