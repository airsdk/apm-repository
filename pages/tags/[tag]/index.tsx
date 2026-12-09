import Link from "next/link";
import { useRouter } from "next/router";
import Layout from "components/layout/Layout";
import SearchResults from "components/packages/SearchResults";
import { useSearchPackages } from "lib/queries";
import styles from "./index.module.css";

export default function TagPackagesPage() {
  const router = useRouter();
  const tag = typeof router.query.tag === "string" ? router.query.tag : "";

  const { packages, isLoading, isError } = useSearchPackages({
    tag: tag || undefined,
    ready: router.isReady && Boolean(tag),
  });

  return (
    <Layout
      title={tag ? `#${tag} Packages` : "Packages by Tag"}
      description={`Browse AIR packages tagged with #${tag} on repository.airsdk.dev.`}
    >
      <section className={styles.banner}>
        <div className="pageContainer">
          <div className={styles.breadcrumb}>
            <Link href="/packages">← All Packages</Link>
          </div>
          <h1 className={styles.title}>
            Packages tagged <span className={styles.tagBadge}>#{tag || "…"}</span>
          </h1>
          <p className={styles.subtitle}>
            Explore ANEs, SWCs, source libraries, and templates matching this
            tag.
          </p>
        </div>
      </section>

      <section className={`pageContainer ${styles.resultsSection}`}>
        <SearchResults
          tag={tag || undefined}
          packages={packages}
          isLoading={isLoading}
          isError={isError}
        />
      </section>
    </Layout>
  );
}
