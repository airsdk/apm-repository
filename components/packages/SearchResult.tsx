import Link from "next/link";
import DateDisplay from "components/common/Date";
import PackageIcon from "./PackageIcon";
import { getTagName, type Package } from "types/model";
import styles from "./SearchResult.module.css";

export default function SearchResult({ packageData }: { packageData: Package }) {
  const latest = packageData.versions?.[0];
  const tags = (packageData.tags ?? []).map(getTagName).filter(Boolean).slice(0, 5);
  const isTemplate = packageData.type === "template";

  return (
    <article className={styles.card}>
      <div className={styles.topRow}>
        <div className={styles.identity}>
          <PackageIcon type={packageData.type} size="md" />
          <div className={styles.titles}>
            <div className={styles.nameRow}>
              <h2 className={styles.name}>
                <Link
                  href={`/packages/${packageData.identifier}`}
                  className={styles.nameLink}
                >
                  {packageData.name}
                </Link>
              </h2>
              <span className="typeBadge" data-type={packageData.type}>
                {packageData.type}
              </span>
            </div>
            <Link
              href={`/packages/${packageData.identifier}`}
              className={styles.identifier}
            >
              {packageData.identifier}
            </Link>
          </div>
        </div>

        <code className={styles.cmdPreview}>
          {isTemplate ? "apm init create" : "apm install"}{" "}
          {packageData.identifier}
        </code>
      </div>

      {packageData.description && (
        <p className={styles.description}>{packageData.description}</p>
      )}

      <div className={styles.bottomRow}>
        <div className={styles.meta}>
          {latest && (
            <>
              <span className={styles.version}>v{latest.version}</span>
              <span className={styles.dot} aria-hidden="true">
                ·
              </span>
              <span>
                Published <DateDisplay dateString={latest.publishedAt} />
              </span>
            </>
          )}
          {packageData.publisher?.name && (
            <>
              <span className={styles.dot} aria-hidden="true">
                ·
              </span>
              <span>by {packageData.publisher.name}</span>
            </>
          )}
          {packageData.analytics && packageData.analytics.downloads > 0 && (
            <>
              <span className={styles.dot} aria-hidden="true">
                ·
              </span>
              <span className={styles.downloads}>
                ↓ {packageData.analytics.downloads.toLocaleString()}
              </span>
            </>
          )}
        </div>

        {tags.length > 0 && (
          <div className={styles.tags}>
            {tags.map((tag) => (
              <Link
                key={tag}
                href={`/tags/${encodeURIComponent(tag)}`}
                className={styles.tag}
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
