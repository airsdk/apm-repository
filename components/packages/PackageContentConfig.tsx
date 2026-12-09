import Link from "next/link";
import {
  getPlatformName,
  normalizePlatformParameters,
  type Package,
} from "types/model";
import styles from "./PackageContentConfig.module.css";

export default function PackageContentConfig({
  packageData,
}: {
  packageData: Package | undefined;
}) {
  const currentVersion = packageData?.versions?.[0];
  const parameters = currentVersion?.parameters ?? [];
  const platformParams = normalizePlatformParameters(
    currentVersion?.platformParameters
  );
  const platformEntries = Object.entries(platformParams);

  const hasParameters = parameters.length > 0;
  const hasPlatformParams = platformEntries.length > 0;

  if (!hasParameters && !hasPlatformParams) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>No configuration parameters required</p>
        <p className={styles.emptyDesc}>
          This package works out of the box without extra{" "}
          <code>project.apm</code> configuration variables or platform
          overrides.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {hasParameters && (
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2 className={styles.heading}>
              Configuration Parameters ({parameters.length})
            </h2>
            <p className={styles.sub}>
              Set these values in your project with{" "}
              <code>apm project config set &lt;name&gt; &lt;value&gt;</code>{" "}
              before running <code>apm generate app-descriptor</code>.{" "}
              <Link href="/docs/projects-and-packages#configuration">
                Learn more →
              </Link>
            </p>
          </div>

          <div className="proseTableWrap">
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Parameter</th>
                  <th scope="col">Required</th>
                  <th scope="col">Default</th>
                  <th scope="col">Platforms</th>
                  <th scope="col">Description</th>
                </tr>
              </thead>
              <tbody>
                {parameters.map((param, idx) => {
                  const plats = (param.platforms ?? []).map(getPlatformName);
                  return (
                    <tr key={`${param.name}-${idx}`}>
                      <td>
                        <code className={styles.paramName}>{param.name}</code>
                      </td>
                      <td>
                        <span
                          className={
                            param.required
                              ? styles.badgeRequired
                              : styles.badgeOptional
                          }
                        >
                          {param.required ? "Required" : "Optional"}
                        </span>
                      </td>
                      <td>
                        {param.defaultValue ? (
                          <code className={styles.defaultVal}>
                            {param.defaultValue}
                          </code>
                        ) : (
                          <span className={styles.muted}>—</span>
                        )}
                      </td>
                      <td>
                        {plats.length > 0 ? (
                          <div className={styles.platList}>
                            {plats.map((pl) => (
                              <span key={pl} className={styles.platChip}>
                                {pl}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className={styles.muted}>All</span>
                        )}
                      </td>
                      <td className={styles.descCell}>
                        {param.description || (
                          <span className={styles.muted}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {hasPlatformParams && (
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2 className={styles.heading}>Platform Parameters</h2>
            <p className={styles.sub}>
              Descriptor-level platform settings automatically merged when
              installing this package.
            </p>
          </div>

          <div className={styles.platformCards}>
            {platformEntries.map(([platform, kv]) => (
              <div key={platform} className={styles.platformCard}>
                <h3 className={styles.platformCardTitle}>{platform}</h3>
                <dl className={styles.kvList}>
                  {Object.entries(kv).map(([k, v]) => (
                    <div key={k} className={styles.kvRow}>
                      <dt>
                        <code>{k}</code>
                      </dt>
                      <dd>
                        <code>{String(v)}</code>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
