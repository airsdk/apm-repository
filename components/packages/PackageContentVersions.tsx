import Link from "next/link";
import DateDisplay from "components/common/Date";
import type { Package, PackageVersion } from "types/model";
import styles from "./PackageContentVersions.module.css";

export function findLatestStableVersion(
  versions: PackageVersion[]
): PackageVersion | undefined {
  return versions.find(
    (v) => v.status !== "prerelease" && v.status !== "discontinued"
  );
}

export default function PackageContentVersions({
  packageData,
  allVersions,
  selectedVersion,
}: {
  packageData: Package | undefined;
  allVersions?: PackageVersion[];
  selectedVersion?: string;
}) {
  const versions =
    allVersions && allVersions.length > 0
      ? allVersions
      : packageData?.versions ?? [];
  const activeVersion = selectedVersion ?? packageData?.versions?.[0]?.version;
  const latestRelease = findLatestStableVersion(versions);

  if (versions.length === 0) {
    return (
      <div className={styles.empty}>
        <p>No published versions available.</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.heading}>Version History ({versions.length})</h2>
      <p className={styles.sub}>
        Select any version to inspect its changelog, dependencies, configuration
        parameters, and install command.
      </p>

      <div className="proseTableWrap">
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Version</th>
              <th scope="col">Status</th>
              <th scope="col">Published</th>
              <th scope="col">Downloads</th>
            </tr>
          </thead>
          <tbody>
            {versions.map((ver, idx) => {
              const isCurrent = ver.version === activeVersion;
              const isLatest = latestRelease !== undefined && ver === latestRelease;
              const status = ver.status || "release";

              return (
                <tr
                  key={`${ver.version}-${idx}`}
                  className={isCurrent ? styles.activeRow : undefined}
                >
                  <td>
                    <div className={styles.verCell}>
                      <Link
                        href={`/packages/${packageData?.identifier}/${ver.version}`}
                        className={styles.verLink}
                      >
                        v{ver.version}
                      </Link>
                      {isLatest && (
                        <span className={styles.latestBadge}>latest</span>
                      )}
                      {isCurrent && (
                        <span className={styles.viewingBadge}>viewing</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={styles.statusPill} data-status={status}>
                      {status}
                    </span>
                  </td>
                  <td className={styles.dateCell}>
                    <DateDisplay dateString={ver.publishedAt} />
                  </td>
                  <td className={styles.downloadsCell}>
                    {(ver.analytics?.downloads ?? 0).toLocaleString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
