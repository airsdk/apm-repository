import Link from "next/link";
import styles from "./Pagination.module.css";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  buildHref: (page: number) => string;
}

function getPageWindow(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (end < total - 1) pages.push("ellipsis");
  pages.push(total);

  return pages;
}

export default function Pagination({
  currentPage,
  totalPages,
  buildHref,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const items = getPageWindow(currentPage, totalPages);
  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <nav className={styles.nav} aria-label="Pagination">
      <div className={styles.controls}>
        {hasPrev ? (
          <Link
            href={buildHref(currentPage - 1)}
            className={styles.navBtn}
            rel="prev"
          >
            ← Previous
          </Link>
        ) : (
          <span className={`${styles.navBtn} ${styles.disabled}`} aria-disabled="true">
            ← Previous
          </span>
        )}

        <ol className={styles.pages}>
          {items.map((item, idx) =>
            item === "ellipsis" ? (
              <li key={`ellipsis-${idx}`} className={styles.ellipsis} aria-hidden="true">
                …
              </li>
            ) : (
              <li key={item}>
                <Link
                  href={buildHref(item)}
                  className={styles.pageLink}
                  aria-current={item === currentPage ? "page" : undefined}
                >
                  {item}
                </Link>
              </li>
            )
          )}
        </ol>

        {hasNext ? (
          <Link
            href={buildHref(currentPage + 1)}
            className={styles.navBtn}
            rel="next"
          >
            Next →
          </Link>
        ) : (
          <span className={`${styles.navBtn} ${styles.disabled}`} aria-disabled="true">
            Next →
          </span>
        )}
      </div>

      <p className={styles.status}>
        Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
      </p>
    </nav>
  );
}
