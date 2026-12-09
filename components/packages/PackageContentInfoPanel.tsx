import { useId } from "react";
import Link from "next/link";
import CopyButton from "components/common/CopyButton";
import { getPlatformName, getTagName, type Package } from "types/model";
import styles from "./PackageContentInfoPanel.module.css";

const TYPE_LABELS: Record<string, string> = {
  ane: "Native Extension (ANE)",
  swc: "Compiled Library (SWC)",
  src: "ActionScript Source (SRC)",
  template: "Project Template",
};

function hasLicense(packageData: Package | undefined): boolean {
  if (!packageData?.license) return false;
  return Boolean(packageData.license.type && packageData.license.type !== "none");
}

function isPublicLicense(packageData: Package | undefined): boolean {
  if (hasLicense(packageData)) {
    return Boolean(packageData?.license?.public);
  }
  return true;
}

export default function PackageContentInfoPanel({
  packageData,
  pinnedVersion,
}: {
  packageData: Package | undefined;
  pinnedVersion?: string;
}) {
  const cmdId = useId();
  const checksumId = useId();

  if (!packageData) return null;

  const currentVersion = packageData.versions?.[0];
  const isTemplate = packageData.type === "template";
  const baseCommand = isTemplate
    ? `apm init create ${packageData.identifier}`
    : `apm install ${packageData.identifier}`;
  const fullCommand = pinnedVersion
    ? `${baseCommand} ${pinnedVersion}`
    : baseCommand;

  const platforms = (currentVersion?.platforms ?? []).map(getPlatformName);
  const tags = (packageData.tags ?? []).map(getTagName).filter(Boolean);
  const downloads = packageData.analytics?.downloads ?? 0;
  const installs = packageData.analytics?.installs ?? 0;
  const publicLicense = isPublicLicense(packageData);

  return (
    <aside className={styles.sidebar} aria-label="Package details and install">
      {/* Install / Initialise Command Card */}
      <div className={styles.installCard}>
        <div className={styles.installHead}>
          <span className={styles.installLabel}>
            {isTemplate ? "Initialise Project" : "Install with APM"}
          </span>
          {pinnedVersion && (
            <span className={styles.pinnedBadge}>v{pinnedVersion}</span>
          )}
        </div>
        <div className={styles.cmdBox}>
          <span className={styles.prompt} aria-hidden="true">
            $
          </span>
          <code id={cmdId} className={styles.cmdText}>
            {fullCommand}
          </code>
          <CopyButton
            targetId={cmdId}
            label={`Copy ${isTemplate ? "init" : "install"} command`}
          />
        </div>
        {isTemplate && (
          <p className={styles.installHint}>
            Run in a target project folder.{" "}
            <Link href="/docs/templates">Template docs →</Link>
          </p>
        )}
        {!publicLicense && packageData.purchaseUrl && (
          <a
            href={packageData.purchaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.purchaseBtn}
          >
            License &amp; Purchase Info ↗
          </a>
        )}
      </div>

      {/* Links Card */}
      {(packageData.url || packageData.docUrl) && (
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Resources</h2>
          <ul className={styles.linkList}>
            {packageData.url && (
              <li>
                <a
                  href={packageData.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.resourceLink}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                    <path d="M2 12h20" />
                  </svg>
                  <span className={styles.resourceText}>Homepage</span>
                  <span className={styles.extIcon} aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            )}
            {packageData.docUrl && (
              <li>
                <a
                  href={packageData.docUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.resourceLink}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                  </svg>
                  <span className={styles.resourceText}>Documentation</span>
                  <span className={styles.extIcon} aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            )}
          </ul>
        </div>
      )}

      {/* Package Metadata Card */}
      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Package Info</h2>
        <dl className={styles.metaList}>
          <div className={styles.metaRow}>
            <dt>Downloads</dt>
            <dd className={styles.monoVal}>{downloads.toLocaleString()}</dd>
          </div>
          {installs > 0 && (
            <div className={styles.metaRow}>
              <dt>Installs</dt>
              <dd className={styles.monoVal}>{installs.toLocaleString()}</dd>
            </div>
          )}
          <div className={styles.metaRow}>
            <dt>Type</dt>
            <dd>{TYPE_LABELS[packageData.type] || packageData.type.toUpperCase()}</dd>
          </div>

          <div className={styles.metaRow}>
            <dt>License</dt>
            <dd className={styles.licenseCell}>
              <span
                className={
                  publicLicense ? styles.visPublic : styles.visPrivate
                }
              >
                {publicLicense ? "Public" : "Private"}
              </span>
              {hasLicense(packageData) && packageData.license && (
                <>
                  {packageData.license.url ? (
                    <a
                      href={packageData.license.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.metaLink}
                    >
                      {packageData.license.type} ↗
                    </a>
                  ) : (
                    <span>{packageData.license.type}</span>
                  )}
                </>
              )}
            </dd>
          </div>

          {packageData.publisher && (
            <div className={styles.metaRow}>
              <dt>Publisher</dt>
              <dd>
                {packageData.publisher.url ? (
                  <a
                    href={packageData.publisher.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.metaLink}
                  >
                    {packageData.publisher.name} ↗
                  </a>
                ) : (
                  packageData.publisher.name
                )}
              </dd>
            </div>
          )}

          {platforms.length > 0 && (
            <div className={styles.metaBlock}>
              <dt>Platforms</dt>
              <dd className={styles.chipGroup}>
                {platforms.map((platform) => (
                  <span key={platform} className={styles.platformChip}>
                    {platform}
                  </span>
                ))}
              </dd>
            </div>
          )}

          {currentVersion?.checksum && (
            <div className={styles.metaBlock}>
              <dt className={styles.checksumHeader}>
                <span>SHA-256 Checksum</span>
                <Link href="/policy#purpose" className={styles.immutableLink}>
                  Immutable release
                </Link>
              </dt>
              <dd className={styles.checksumRow}>
                <code id={checksumId} className={styles.checksum}>
                  {currentVersion.checksum}
                </code>
                <CopyButton
                  targetId={checksumId}
                  label="Copy SHA-256 checksum"
                  variant="light"
                />
              </dd>
            </div>
          )}
        </dl>
      </div>

      {/* Tags Card */}
      {tags.length > 0 && (
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Tags</h2>
          <div className={styles.tagList}>
            {tags.map((tag) => (
              <Link
                key={tag}
                href={`/tags/${encodeURIComponent(tag)}`}
                className={styles.tagPill}
              >
                #{tag}
              </Link>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
