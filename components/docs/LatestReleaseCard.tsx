import { useEffect, useState } from "react";
import DateDisplay from "components/common/Date";
import styles from "./LatestReleaseCard.module.css";

interface ReleaseInfo {
  tagName: string;
  publishedAt: string;
  downloadUrl: string;
  assetName: string;
  releaseUrl: string;
}

const RELEASES_PAGE = "https://github.com/airsdk/apm/releases";

export default function LatestReleaseCard() {
  const [release, setRelease] = useState<ReleaseInfo | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("https://api.github.com/repos/airsdk/apm/releases/latest")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const zipAsset = Array.isArray(data.assets)
          ? data.assets.find(
              (a: { name?: string; browser_download_url?: string }) =>
                typeof a.name === "string" && a.name.endsWith(".zip")
            )
          : null;
        setRelease({
          tagName: data.tag_name || "Latest",
          publishedAt: data.published_at || "",
          downloadUrl: zipAsset?.browser_download_url || data.html_url || RELEASES_PAGE,
          assetName: zipAsset?.name || "apm.zip",
          releaseUrl: data.html_url || RELEASES_PAGE,
        });
      })
      .catch(() => {
        // Silently fall back to static GitHub releases link
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className={styles.card}>
      <div className={styles.info}>
        <div className={styles.kicker}>Latest APM CLI Release</div>
        <div className={styles.titleRow}>
          <span className={styles.version}>
            {release ? `apm ${release.tagName}` : "AIR Package Manager (apm)"}
          </span>
          {release?.publishedAt && (
            <span className={styles.date}>
              Released <DateDisplay dateString={release.publishedAt} />
            </span>
          )}
        </div>
        <p className={styles.sub}>
          Cross-platform archive for macOS, Windows, and Linux (runs via your
          AIR SDK installation).
        </p>
      </div>

      <div className={styles.actions}>
        <a
          href={release ? release.downloadUrl : `${RELEASES_PAGE}/latest`}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.downloadBtn}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" x2="12" y1="15" y2="3" />
          </svg>
          <span>{release ? `Download ${release.assetName}` : "Download Latest Release"}</span>
        </a>
        <a
          href={release ? release.releaseUrl : RELEASES_PAGE}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.notesLink}
        >
          All releases &amp; notes ↗
        </a>
      </div>
    </div>
  );
}
