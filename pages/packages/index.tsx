import Link from "next/link";
import { useRouter } from "next/router";
import Layout from "components/layout/Layout";
import SearchBar from "components/search/SearchBar";
import SearchResults from "components/packages/SearchResults";
import { useSearchPackages } from "lib/queries";
import styles from "./index.module.css";

const TYPE_FILTERS = [
  { id: "all", label: "All Packages" },
  { id: "ane", label: "ANEs" },
  { id: "swc", label: "SWC Libraries" },
  { id: "src", label: "Source" },
  { id: "template", label: "Templates" },
];

export default function PackagesPage() {
  const router = useRouter();
  const q = typeof router.query.q === "string" ? router.query.q : "";
  const rawType =
    typeof router.query.type === "string"
      ? router.query.type.toLowerCase()
      : "all";
  const activeType = TYPE_FILTERS.some((t) => t.id === rawType)
    ? rawType
    : "all";

  const { packages, isLoading, isError } = useSearchPackages({
    query: q || undefined,
    type: activeType === "all" ? undefined : activeType,
    ready: router.isReady,
  });

  const buildFilterHref = (typeId: string) => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (typeId !== "all") params.set("type", typeId);
    const qs = params.toString();
    return qs ? `/packages?${qs}` : "/packages";
  };

  const pageTitle = q
    ? `Search: ${q}`
    : activeType === "template"
      ? "Project Templates"
      : "Browse Packages";

  return (
    <Layout
      title={pageTitle}
      description="Search and browse AIR Native Extensions (ANEs), SWC libraries, ActionScript source libraries, and project templates."
      showNavSearch={false}
    >
      <section className={styles.banner}>
        <div className="pageContainer">
          <div className={styles.bannerInner}>
            <div>
              <h1 className={styles.title}>
                {activeType === "template"
                  ? "AIR Project Templates"
                  : "AIR Package Registry"}
              </h1>
              <p className={styles.subtitle}>
                {activeType === "template"
                  ? "Bootstrap a complete AIR project with apm init create <identifier>."
                  : "Discover native extensions, compiled SWC libraries, ActionScript source packages, and starter templates."}
              </p>
            </div>

            <div className={styles.searchWrap}>
              <SearchBar
                variant="page"
                text={q}
                typeFilter={activeType}
              />
            </div>

            <nav
              className={styles.filterBar}
              aria-label="Filter by package type"
            >
              {TYPE_FILTERS.map((filter) => {
                const isActive = activeType === filter.id;
                return (
                  <Link
                    key={filter.id}
                    href={buildFilterHref(filter.id)}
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
      </section>

      <section className={`pageContainer ${styles.resultsSection}`}>
        <SearchResults
          query={q || undefined}
          typeFilter={activeType}
          packages={packages}
          isLoading={isLoading}
          isError={isError}
        />
      </section>
    </Layout>
  );
}
