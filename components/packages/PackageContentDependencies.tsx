import Link from "next/link";
import type { Package } from "types/model";
import styles from "./PackageContentDependencies.module.css";

export default function PackageContentDependencies({
  packageData,
}: {
  packageData: Package | undefined;
}) {
  const dependencies = packageData?.versions?.[0]?.dependencies ?? [];

  if (dependencies.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>Zero dependencies</p>
        <p className={styles.emptyDesc}>
          This package version has no external package dependencies.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.heading}>
        Dependencies ({dependencies.length})
      </h2>
      <p className={styles.sub}>
        Automatically downloaded and resolved when installing this package with{" "}
        <code>apm</code>.
      </p>

      <ul className={styles.list}>
        {dependencies.map((dep, idx) => {
          const depId = dep.package?.identifier;
          const depName = dep.package?.name;
          const key = depId ? `${depId}@${dep.version}` : `dep-${idx}`;

          return (
            <li key={key} className={styles.item}>
              {depId ? (
                <Link href={`/packages/${depId}`} className={styles.card}>
                  <div className={styles.cardMain}>
                    <span className={styles.depId}>{depId}</span>
                    {depName && depName !== depId && (
                      <span className={styles.depName}>{depName}</span>
                    )}
                    {dep.package?.description && (
                      <p className={styles.depDesc}>
                        {dep.package.description}
                      </p>
                    )}
                  </div>
                  <div className={styles.cardRight}>
                    <span className={styles.versionPill}>{dep.version}</span>
                    <span className={styles.arrow} aria-hidden="true">
                      →
                    </span>
                  </div>
                </Link>
              ) : (
                <div className={styles.card}>
                  <span className={styles.depId}>Unknown package</span>
                  <span className={styles.versionPill}>{dep.version}</span>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
