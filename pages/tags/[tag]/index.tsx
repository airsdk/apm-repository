import { useEffect, useState } from "react";
import type { GetServerSideProps } from "next";
import Link from "next/link";
import { useRouter } from "next/router";
import Layout from "components/layout/Layout";
import SearchResults from "components/packages/SearchResults";
import {
  DEFAULT_PAGE_SIZE,
  parsePageNumber,
  parseSortOption,
  searchPackagesPaginated,
  type PackageSortOption,
  type PaginatedPackagesResult,
} from "lib/server/packages";
import styles from "./index.module.css";

interface TagPackagesPageProps {
  tag: string;
  sort: PackageSortOption;
  result: PaginatedPackagesResult;
}

export default function TagPackagesPage({
  tag,
  sort,
  result,
}: TagPackagesPageProps) {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    const handleStart = (url: string) => {
      if (url.startsWith("/tags/")) {
        setIsNavigating(true);
      }
    };
    const handleDone = () => {
      setIsNavigating(false);
    };

    router.events.on("routeChangeStart", handleStart);
    router.events.on("routeChangeComplete", handleDone);
    router.events.on("routeChangeError", handleDone);
    return () => {
      router.events.off("routeChangeStart", handleStart);
      router.events.off("routeChangeComplete", handleDone);
      router.events.off("routeChangeError", handleDone);
    };
  }, [router.events]);

  const buildUrl = (overrides: {
    page?: number;
    sort?: PackageSortOption;
  }) => {
    const nextSort = overrides.sort ?? sort;
    const nextPage = overrides.page;
    const params = new URLSearchParams();
    if (nextSort !== "downloads") params.set("sort", nextSort);
    if (nextPage && nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    const base = `/tags/${encodeURIComponent(tag)}`;
    return qs ? `${base}?${qs}` : base;
  };

  const handleSortChange = (nextSort: PackageSortOption) => {
    void router.push(buildUrl({ sort: nextSort, page: 1 }));
  };

  return (
    <Layout
      title={
        result.page > 1
          ? `#${tag} Packages — Page ${result.page}`
          : `#${tag} Packages`
      }
      description={`Browse AIR packages tagged with #${tag} on repository.airsdk.dev.`}
    >
      <section className={styles.banner}>
        <div className="pageContainer">
          <div className={styles.breadcrumb}>
            <Link href="/packages?page=1">← All Packages</Link>
          </div>
          <h1 className={styles.title}>
            Packages tagged <span className={styles.tagBadge}>#{tag}</span>
          </h1>
          <p className={styles.subtitle}>
            Explore ANEs, SWCs, source libraries, and templates matching this
            tag.
          </p>
        </div>
      </section>

      <section className={`pageContainer ${styles.resultsSection}`}>
        <SearchResults
          tag={tag}
          packages={result.packages}
          total={result.total}
          page={result.page}
          pageSize={result.pageSize}
          totalPages={result.totalPages}
          sort={result.sort}
          onSortChange={handleSortChange}
          buildPageHref={(targetPage) => buildUrl({ page: targetPage })}
          isLoading={isNavigating}
          isError={false}
        />
      </section>
    </Layout>
  );
}

export const getServerSideProps: GetServerSideProps<
  TagPackagesPageProps
> = async ({ params, query }) => {
  const tag = typeof params?.tag === "string" ? params.tag.trim() : "";
  if (!tag) {
    return { notFound: true };
  }

  const page = parsePageNumber(query.page);
  const sort = parseSortOption(query.sort);

  const result = await searchPackagesPaginated({
    tag,
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    sort,
  });

  return {
    props: {
      tag,
      sort,
      result,
    },
  };
};
