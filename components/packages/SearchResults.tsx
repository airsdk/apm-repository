import { useId } from "react";
import Link from "next/link";
import SearchResult from "./SearchResult";
import ErrorMessage from "components/common/ErrorMessage";
import Pagination from "components/common/Pagination";
import type { Package } from "types/model";
import type { PackageSortOption } from "lib/server/packages";
import styles from "./SearchResults.module.css";

interface SearchResultsProps {
  query?: string;
  tag?: string;
  typeFilter?: string;
  packages: Array<Package> | undefined;
  total?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
  sort?: PackageSortOption;
  onSortChange?: (sort: PackageSortOption) => void;
  buildPageHref?: (page: number) => string;
  isLoading: boolean;
  isError: boolean;
}

export default function SearchResults({
  query,
  tag,
  typeFilter,
  packages,
  total,
  page = 1,
  pageSize = 20,
  totalPages = 1,
  sort = "downloads",
  onSortChange,
  buildPageHref,
  isLoading,
  isError,
}: SearchResultsProps) {
  const sortId = useId();

  if (isLoading) {
    return (
      <div
        className={styles.skeletonList}
        role="status"
        aria-busy="true"
        aria-label="Loading packages"
      >
        <div className={styles.skeletonToolbar}>
          <div className={styles.skeletonSummary} />
          <div className={styles.skeletonSort} />
        </div>
        {[0, 1, 2, 3, 4].map((n) => (
          <div key={n} className={styles.skeletonCard}>
            <div className={styles.skeletonTop}>
              <div className={styles.skeletonIcon} />
              <div className={styles.skeletonHeadText}>
                <div className={styles.skeletonTitle} />
                <div className={styles.skeletonId} />
              </div>
              <div className={styles.skeletonCmd} />
            </div>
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

  const totalCount = total ?? packages.length;
  const rangeStart = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, totalCount);

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <div className={styles.summary} role="status" aria-live="polite">
          {totalCount === 0 ? (
            <>
              Showing <strong>0</strong> packages
            </>
          ) : totalPages > 1 ? (
            <>
              Showing{" "}
              <strong>
                {rangeStart}–{rangeEnd}
              </strong>{" "}
              of <strong>{totalCount}</strong> packages
            </>
          ) : (
            <>
              Showing <strong>{totalCount}</strong>{" "}
              {totalCount === 1 ? "package" : "packages"}
            </>
          )}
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

        {onSortChange && totalCount > 1 && (
          <div className={styles.sortWrap}>
            <label htmlFor={sortId} className={styles.sortLabel}>
              Sort by
            </label>
            <select
              id={sortId}
              className={styles.sortSelect}
              value={sort}
              onChange={(e) =>
                onSortChange(e.target.value as PackageSortOption)
              }
            >
              <option value="downloads">Most Downloaded</option>
              <option value="updated">Recently Updated</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        )}
      </div>

      {packages.length === 0 ? (
        <div className={styles.empty}>
          <h2 className={styles.emptyTitle}>No matching packages found</h2>
          <p className={styles.emptyDesc}>
            Try broadening your search terms, clearing the package type filter,
            or browsing all packages in the repository.
          </p>
          <div className={styles.emptyActions}>
            <Link href="/packages?page=1" className={styles.emptyBtn}>
              Browse all packages
            </Link>
            <Link href="/docs/creating-packages" className={styles.emptyLink}>
              Publish your own package →
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.list}>
            {packages.map((pkg) => (
              <SearchResult key={pkg.identifier} packageData={pkg} />
            ))}
          </div>

          {buildPageHref && totalPages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              buildHref={buildPageHref}
            />
          )}
        </>
      )}
    </div>
  );
}
