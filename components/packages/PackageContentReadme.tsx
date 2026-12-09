import type { Package } from "types/model";
import MarkdownRenderer from "components/common/MarkdownRenderer";
import styles from "./PackageContentReadme.module.css";

export default function PackageContentReadme({
  packageData,
}: {
  packageData: Package | undefined;
}) {
  const readme = packageData?.readme?.trim();

  if (!readme) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>No README provided</p>
        <p className={styles.emptyDesc}>
          This package does not include a <code>README.md</code> yet. Check the
          package homepage or documentation link in the sidebar for usage
          instructions.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.readme}>
      <MarkdownRenderer content={readme} />
    </div>
  );
}
