import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import SearchBar from "components/search/SearchBar";
import ThemeToggle from "./ThemeToggle";
import styles from "./NavBar.module.css";

interface NavBarProps {
  showSearch?: boolean;
}

export const navItems = [
  {
    href: "/packages",
    label: "Packages",
    match: (p: string, type: string) =>
      p.startsWith("/packages") && type !== "template",
  },
  {
    href: "/packages?type=template",
    label: "Templates",
    match: (p: string, type: string) =>
      p === "/packages" && type === "template",
  },
  {
    href: "/docs",
    label: "Docs",
    match: (p: string, _type: string, slug: string) =>
      p.startsWith("/docs") &&
      p !== "/docs/quick-start" &&
      !(p === "/docs/[slug]" && slug === "quick-start"),
  },
  {
    href: "/docs/quick-start",
    label: "Quick Start",
    match: (p: string, _type: string, slug: string) =>
      p === "/docs/quick-start" ||
      (p === "/docs/[slug]" && slug === "quick-start"),
  },
];

export default function NavBar({ showSearch = true }: NavBarProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const typeParam =
    typeof router.query.type === "string" ? router.query.type : "";
  const slugParam =
    typeof router.query.slug === "string" ? router.query.slug : "";

  useEffect(() => {
    setMenuOpen(false);
  }, [router.asPath]);

  return (
    <header className={styles.header}>
      <div className={`pageContainer ${styles.inner}`}>
        <div className={styles.left}>
          <Link href="/" className={styles.brand}>
            <img
              src="/images/logo.svg"
              alt=""
              width={30}
              height={30}
              className={styles.logo}
            />
            <span className={styles.brandText}>
              <span className={styles.brandName}>apm</span>
              <span className={styles.brandSub}>AIR Package Manager</span>
            </span>
          </Link>

          <nav className={styles.nav} aria-label="Primary">
            <ul className={styles.navList}>
              {navItems.map((item) => {
                const isActive = item.match(
                  router.pathname,
                  typeParam,
                  slugParam
                );
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={styles.navLink}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className={styles.right}>
          {showSearch && (
            <div className={styles.searchWrap}>
              <SearchBar variant="header" />
            </div>
          )}

          <a
            href="https://github.com/airsdk/apm"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.iconLink}
            aria-label="APM on GitHub"
            title="APM on GitHub"
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
            </svg>
          </a>

          <ThemeToggle />

          <button
            type="button"
            className={styles.menuBtn}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-nav" className={styles.mobileDrawer}>
          <div className="pageContainer">
            {showSearch && (
              <div className={styles.mobileSearch}>
                <SearchBar variant="page" />
              </div>
            )}
            <nav aria-label="Mobile">
              <ul className={styles.mobileList}>
                {navItems.map((item) => {
                  const isActive = item.match(
                  router.pathname,
                  typeParam,
                  slugParam
                );
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={styles.mobileLink}
                        aria-current={isActive ? "page" : undefined}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <Link href="/policy" className={styles.mobileLink}>
                    Repository Policy
                  </Link>
                </li>
                <li>
                  <a
                    href="https://airsdk.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.mobileLink}
                  >
                    AIR SDK Portal ↗
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
