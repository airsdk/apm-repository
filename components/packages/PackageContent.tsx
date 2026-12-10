import { useState, useRef, useId, KeyboardEvent } from "react";
import Link from "next/link";
import Spinner from "components/common/Spinner";
import ErrorMessage from "components/common/ErrorMessage";
import DateDisplay from "components/common/Date";
import CopyButton from "components/common/CopyButton";
import PackageIcon from "./PackageIcon";
import PackageContentReadme from "./PackageContentReadme";
import PackageContentChangelog from "./PackageContentChangelog";
import PackageContentConfig from "./PackageContentConfig";
import PackageContentDependencies from "./PackageContentDependencies";
import PackageContentVersions from "./PackageContentVersions";
import PackageContentInfoPanel from "./PackageContentInfoPanel";
import {
  getPlatformName,
  normalizePlatformParameters,
  type Package,
  type PackageVersion,
} from "types/model";
import styles from "./PackageContent.module.css";

type TabId = "readme" | "changelog" | "config" | "dependencies" | "versions";

function hasPublicLicense(packageData: Package | undefined): boolean {
  if (!packageData?.license) return true;
  return Boolean(packageData.license.public);
}

interface PackageContentProps {
  packageData: Package | undefined;
  allVersions?: PackageVersion[];
  pinnedVersion?: string;
  isLoading: boolean;
  isError: boolean;
}

export default function PackageContent({
  packageData,
  allVersions,
  pinnedVersion,
  isLoading,
  isError,
}: PackageContentProps) {
  const [activeTab, setActiveTab] = useState<TabId>("readme");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const baseId = useId();
  const identifierId = useId();

  if (isLoading) return <Spinner label="Loading package details" />;

  if (
    isError ||
    !packageData ||
    !packageData.versions ||
    packageData.versions.length === 0
  ) {
    return (
      <ErrorMessage
        title="Package not found"
        message="This package or version does not exist in the repository or is not published."
        actionHref="/packages"
        actionLabel="Browse all packages"
      />
    );
  }

  const currentVersion = packageData.versions[0];
  const versionList =
    allVersions && allVersions.length > 0 ? allVersions : packageData.versions;
  const latestRelease =
    versionList.find(
      (v) => v.status !== "prerelease" && v.status !== "discontinued"
    ) ?? versionList[0];
  const isViewingOlderVersion =
    Boolean(pinnedVersion) &&
    latestRelease &&
    latestRelease.version !== currentVersion.version;

  const platforms = (currentVersion.platforms ?? []).map(getPlatformName);
  const paramCount = currentVersion.parameters?.length ?? 0;
  const platformParamCount = Object.values(
    normalizePlatformParameters(currentVersion.platformParameters)
  ).reduce((sum, group) => sum + Object.keys(group).length, 0);
  const configCount = paramCount + platformParamCount;
  const depCount = currentVersion.dependencies?.length ?? 0;

  const tabs: Array<{ id: TabId; label: string; count?: number }> = [
    { id: "readme", label: "Readme" },
    { id: "changelog", label: "Changelog" },
    { id: "config", label: "Configuration", count: configCount },
    { id: "dependencies", label: "Dependencies", count: depCount },
    { id: "versions", label: "Versions", count: versionList.length },
  ];

  const selectTabByIndex = (nextIndex: number, moveFocus = false) => {
    const normalized = (nextIndex + tabs.length) % tabs.length;
    setActiveTab(tabs[normalized].id);
    if (moveFocus) {
      const btn = tabRefs.current[normalized];
      btn?.focus();
      btn?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    switch (e.key) {
      case "ArrowRight":
        e.preventDefault();
        selectTabByIndex(idx + 1, true);
        break;
      case "ArrowLeft":
        e.preventDefault();
        selectTabByIndex(idx - 1, true);
        break;
      case "Home":
        e.preventDefault();
        selectTabByIndex(0, true);
        break;
      case "End":
        e.preventDefault();
        selectTabByIndex(tabs.length - 1, true);
        break;
    }
  };

  return (
    <div className={`pageContainer ${styles.wrapper}`}>
      {/* Breadcrumb */}
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/packages">Packages</Link>
        <span aria-hidden="true">/</span>
        {pinnedVersion ? (
          <>
            <Link href={`/packages/${packageData.identifier}`}>
              {packageData.identifier}
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">v{currentVersion.version}</span>
          </>
        ) : (
          <span aria-current="page">{packageData.identifier}</span>
        )}
      </nav>

      {/* Non-latest version notice */}
      {isViewingOlderVersion && (
        <div className={styles.versionBanner} role="note">
          <span>
            You are viewing version{" "}
            <strong>v{currentVersion.version}</strong> of this package.
          </span>
          <Link
            href={`/packages/${packageData.identifier}`}
            className={styles.versionBannerLink}
          >
            View latest (v{latestRelease.version}) →
          </Link>
        </div>
      )}

      {/* Package Header Card */}
      <header className={styles.heroCard}>
        <div className={styles.heroTop}>
          <PackageIcon type={packageData.type} size="lg" />
          <div className={styles.heroTitleBlock}>
            <div className={styles.titleRow}>
              <h1 className={styles.title}>{packageData.name}</h1>
              <span className="typeBadge" data-type={packageData.type}>
                {packageData.type}
              </span>
              {depCount === 0 && packageData.type !== "template" && (
                <span className={styles.standaloneBadge}>
                  Standalone · 0 deps
                </span>
              )}
              {currentVersion.status &&
                currentVersion.status !== "release" && (
                  <span
                    className={styles.statusBadge}
                    data-status={currentVersion.status}
                  >
                    {currentVersion.status}
                  </span>
                )}
            </div>

            <div className={styles.idRow}>
              <code id={identifierId} className={styles.identifier}>
                {packageData.identifier}
              </code>
              <CopyButton
                targetId={identifierId}
                label="Copy package identifier"
                variant="light"
              />
            </div>

            {packageData.description && (
              <p className={styles.description}>{packageData.description}</p>
            )}
          </div>
        </div>

        <div className={styles.heroMeta}>
          <span className={styles.metaChip}>
            <strong>v{currentVersion.version}</strong>
          </span>
          <span className={styles.metaDivider} aria-hidden="true">
            ·
          </span>
          <span className={styles.metaItem}>
            {hasPublicLicense(packageData) ? "Public" : "Private license"}
          </span>
          <span className={styles.metaDivider} aria-hidden="true">
            ·
          </span>
          <span className={styles.metaItem}>
            Published <DateDisplay dateString={currentVersion.publishedAt} />
          </span>
          {packageData.publisher?.name && (
            <>
              <span className={styles.metaDivider} aria-hidden="true">
                ·
              </span>
              <span className={styles.metaItem}>
                by <strong>{packageData.publisher.name}</strong>
              </span>
            </>
          )}
          {platforms.length > 0 && (
            <div className={styles.platformRow} aria-label="Supported platforms">
              {platforms.map((pl) => (
                <span key={pl} className={styles.platformTag}>
                  {pl}
                </span>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Main Two-Column Content */}
      <div className={styles.grid}>
        <section className={styles.mainCard}>
          <div
            className={styles.tablist}
            role="tablist"
            aria-label="Package sections"
          >
            {tabs.map((tab, idx) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`${baseId}-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  className={styles.tab}
                  onClick={() => selectTabByIndex(idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                >
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span className={styles.tabCount}>{tab.count}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${activeTab}`}
            className={styles.tabPanel}
          >
            {activeTab === "readme" && (
              <PackageContentReadme packageData={packageData} />
            )}
            {activeTab === "changelog" && (
              <PackageContentChangelog packageData={packageData} />
            )}
            {activeTab === "config" && (
              <PackageContentConfig packageData={packageData} />
            )}
            {activeTab === "dependencies" && (
              <PackageContentDependencies packageData={packageData} />
            )}
            {activeTab === "versions" && (
              <PackageContentVersions
                packageData={packageData}
                allVersions={versionList}
                selectedVersion={currentVersion.version}
              />
            )}
          </div>
        </section>

        <PackageContentInfoPanel
          packageData={packageData}
          pinnedVersion={pinnedVersion}
        />
      </div>
    </div>
  );
}
