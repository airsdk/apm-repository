import { useEffect, useState } from "react";
import type { GetServerSideProps } from "next";
import Link from "next/link";
import { useRouter } from "next/router";
import Layout from "components/layout/Layout";
import SearchBar from "components/search/SearchBar";
import SearchResults from "components/packages/SearchResults";
import {
  DEFAULT_PAGE_SIZE,
  parsePageNumber,
  parseSortOption,
  searchPackagesPaginated,
  type PackageSortOption,
  type PaginatedPackagesResult,
} from "lib/server/packages";
import { trackSearch } from "lib/gtag";
import styles from "./index.module.css";

const TYPE_FILTERS = [
  { id: "all", label: "All Types" },
  { id: "ane", label: "ANEs" },
  { id: "swc", label: "SWC Libraries" },
  { id: "src", label: "Source" },
  { id: "template", label: "Templates" },
];

const SUGGESTED_SEARCHES = [
  "starling",
  "adverts",
  "firebase",
  "inappbilling",
  "notifications",
  "webview",
  "share",
  "camera",
];

interface PackagesPageProps {
  query: string;
  activeType: string;
  sort: PackageSortOption;
  result: PaginatedPackagesResult | null;
}

export default function PackagesPage({
  query,
  activeType,
  sort,
  result,
}: PackagesPageProps) {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);
  const [pendingType, setPendingType] = useState<string | null>(null);

  useEffect(() => {
    const handleStart = (url: string) => {
      const [pathname, search = ""] = url.split("?");
      if (pathname === "/packages") {
        const params = new URLSearchParams(search);
        const rawType = (params.get("type") || "all").toLowerCase();
        const nextType = TYPE_FILTERS.some((t) => t.id === rawType)
          ? rawType
          : "all";
        const willShowResults =
          Boolean(params.get("q")?.trim()) ||
          nextType !== "all" ||
          Boolean(params.get("page"));
        setPendingType(nextType);
        setIsNavigating(willShowResults);
      }
    };

    const handleDone = () => {
      setIsNavigating(false);
      setPendingType(null);
    };

    router.events.on("routeChangeStart", handleStart);
    router.events.on("routeChangeComplete", handleDone);
    router.events.on("routeChangeError", handleDone);
    return () => {
      router.events.off("routeChangeStart", handleStart);
      router.events.off("routeChangeComplete", handleDone);
      router.events.off("routeChangeError", handleDone);
    };
  }, [router.events]);

  const displayedType = pendingType ?? activeType;
  const hasResults = result !== null;

  useEffect(() => {
    if (query) {
      trackSearch(query, activeType);
    }
  }, [query, activeType]);

  const buildUrl = (overrides: {
    q?: string;
    type?: string;
    page?: number | null;
    sort?: PackageSortOption;
  }) => {
    const nextQ = overrides.q !== undefined ? overrides.q : query;
    const nextType = overrides.type !== undefined ? overrides.type : activeType;
    const nextSort = overrides.sort !== undefined ? overrides.sort : sort;
    const nextPage = overrides.page;

    const params = new URLSearchParams();
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextType && nextType !== "all") params.set("type", nextType);
    if (nextSort && nextSort !== "downloads") params.set("sort", nextSort);
    if (nextPage && nextPage >= 1) params.set("page", String(nextPage));

    const qs = params.toString();
    return qs ? `/packages?${qs}` : "/packages";
  };

  const handleSortChange = (nextSort: PackageSortOption) => {
    void router.push(
      buildUrl({
        sort: nextSort,
        page: query || activeType !== "all" ? null : 1,
      })
    );
  };

  const pageTitle = query
    ? `Search: ${query}`
    : activeType === "template"
      ? "Project Templates"
      : hasResults
        ? `Browse Packages — Page ${result.page}`
        : "Search Packages";

  return (
    <Layout
      title={pageTitle}
      description="Search and browse AIR Native Extensions (ANEs), SWC libraries, ActionScript source libraries, and project templates."
    >
      <section className={styles.banner}>
        <div className="pageContainer">
          <div className={styles.bannerInner}>
            <div>
              <h1 className={styles.title}>
                {displayedType === "template"
                  ? "AIR Project Templates"
                  : "AIR Package Repository"}
              </h1>
              <p className={styles.subtitle}>
                {displayedType === "template"
                  ? "Bootstrap a complete AIR project with apm init create <identifier>."
                  : "Search native extensions, compiled SWC libraries, ActionScript source packages, and starter templates."}
              </p>
            </div>

            <div className={styles.searchWrap}>
              <SearchBar
                variant="page"
                text={query}
                typeFilter={activeType}
                autoFocus={!hasResults}
              />
            </div>

            <nav
              className={styles.filterBar}
              aria-label="Filter by package type"
            >
              {TYPE_FILTERS.map((filter) => {
                const isActive = displayedType === filter.id;
                const href = buildUrl({
                  type: filter.id,
                  page:
                    filter.id === "all" && !query && hasResults ? 1 : null,
                });
                return (
                  <Link
                    key={filter.id}
                    href={href}
                    className={styles.filterPill}
                    aria-current={isActive ? "true" : undefined}
                  >
                    {filter.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
        {isNavigating && (
          <div className={styles.progressTrack} aria-hidden="true">
            <div className={styles.progressBar} />
          </div>
        )}
      </section>

      <section className={`pageContainer ${styles.resultsSection}`}>
        {hasResults || isNavigating ? (
          <SearchResults
            query={query || undefined}
            typeFilter={displayedType}
            packages={result?.packages}
            total={result?.total}
            page={result?.page}
            pageSize={result?.pageSize}
            totalPages={result?.totalPages}
            sort={result?.sort ?? sort}
            onSortChange={handleSortChange}
            buildPageHref={(targetPage) => buildUrl({ page: targetPage })}
            isLoading={isNavigating}
            isError={false}
          />
        ) : (
          <div className={styles.idleState}>
            <div className={styles.idleIcon} aria-hidden="true">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>
            <h2 className={styles.idleTitle}>Search for an AIR package</h2>
            <p className={styles.idleDesc}>
              Enter a package name, identifier, or keyword above and press{" "}
              <kbd>Enter</kbd>, pick a package type filter, or browse the
              paginated directory.
            </p>

            <div className={styles.idleActions}>
              <Link href="/packages?page=1" className={styles.browseAllBtn}>
                Browse all packages →
              </Link>
            </div>

            <div className={styles.suggestions} aria-label="Suggested searches">
              <span className={styles.suggestionsLabel}>Popular searches:</span>
              <div className={styles.suggestionChips}>
                {SUGGESTED_SEARCHES.map((term) => (
                  <Link
                    key={term}
                    href={`/packages?q=${encodeURIComponent(term)}`}
                    className={styles.suggestionChip}
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </Layout>
  );
}

export const getServerSideProps: GetServerSideProps<PackagesPageProps> = async ({
  query: urlQuery,
}) => {
  const q = typeof urlQuery.q === "string" ? urlQuery.q.trim() : "";
  const rawType =
    typeof urlQuery.type === "string" ? urlQuery.type.toLowerCase() : "all";
  const activeType = TYPE_FILTERS.some((t) => t.id === rawType)
    ? rawType
    : "all";
  const sort = parseSortOption(urlQuery.sort);
  const hasExplicitPage = typeof urlQuery.page === "string" && urlQuery.page.length > 0;
  const page = parsePageNumber(urlQuery.page);

  const shouldSearch = q.length > 0 || activeType !== "all" || hasExplicitPage;

  if (!shouldSearch) {
    return {
      props: {
        query: "",
        activeType: "all",
        sort,
        result: null,
      },
    };
  }

  const result = await searchPackagesPaginated({
    query: q || undefined,
    type: activeType === "all" ? undefined : activeType,
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    sort,
  });

  return {
    props: {
      query: q,
      activeType,
      sort,
      result,
    },
  };
};
