import Link from "next/link";
import SearchResult from "./SearchResult";
import ErrorMessage from "components/common/ErrorMessage";
import type { Package } from "types/model";
import styles from "./SearchResults.module.css";

interface SearchResultsProps {
  query?: string;
  tag?: string;
  typeFilter?: string;
  packages: Array<Package> | undefined;
  isLoading: boolean;
  isError: boolean;
}

export default function SearchResults({
  query,
  tag,
  typeFilter,
  packages,
  isLoading,
  isError,
}: SearchResultsProps) {
  if (isLoading) {
    return (
      <div className={styles.skeletonList} aria-busy="true" aria-label="Loading packages">
        {[0, 1, 2, 3].map((n) => (
          <div key={n} className={styles.skeletonCard}>
            <div className={styles.skeletonTitle} />
            <div className={styles.skeletonLine} />
            <div className={styles.skeletonLineShort} />
          </div>
        ))}
      </div>
    );
  }

  if (isError || !packages) {
    return (
      <ErrorMessage
        title="Unable to load packages"
        message="There was a problem querying the package repository. Please try again shortly."
        actionHref="/"
        actionLabel="Return home"
      />
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.summary} role="status" aria-live="polite">
        Showing <strong>{packages.length}</strong>{" "}
        {packages.length === 1 ? "package" : "packages"}
        {typeFilter && typeFilter !== "all" && (
          <>
            {" "}
            of type <code>{typeFilter}</code>
          </>
        )}
        {query && (
          <>
            {" "}
            matching <code>{query}</code>
          </>
        )}
        {tag && (
          <>
            {" "}
            tagged <code>#{tag}</code>
          </>
        )}
      </div>

      {packages.length === 0 ? (
        <div className={styles.empty}>
          <h2 className={styles.emptyTitle}>No matching packages found</h2>
          <p className={styles.emptyDesc}>
            Try broadening your search terms, clearing the package type filter,
            or browsing the entire registry.
          </p>
          <div className={styles.emptyActions}>
            <Link href="/packages" className={styles.emptyBtn}>
              View all packages
            </Link>
            <Link href="/docs/creating-packages" className={styles.emptyLink}>
              Publish your own package →
            </Link>
          </div>
        </div>
      ) : (
        <div className={styles.list}>
          {packages.map((pkg) => (
            <SearchResult key={pkg.identifier} packageData={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}
