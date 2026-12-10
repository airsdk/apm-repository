import type { Package } from "types/model";
import MarkdownRenderer from "components/common/MarkdownRenderer";
import styles from "./PackageContentChangelog.module.css";

export default function PackageContentChangelog({
  packageData,
}: {
  packageData: Package | undefined;
}) {
  const changelog = packageData?.versions?.[0]?.changelog?.trim();

  if (!changelog) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>No changelog for this version</p>
        <p className={styles.emptyDesc}>
          The publisher has not included a <code>CHANGELOG.md</code> for this
          release.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.changelog}>
      <MarkdownRenderer content={changelog} />
    </div>
  );
}
