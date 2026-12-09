import type { GetStaticPaths, GetStaticProps } from "next";
import DocsLayout from "components/docs/DocsLayout";
import LatestReleaseCard from "components/docs/LatestReleaseCard";
import { getAllDocSlugs, getDocPage, getDocsSections } from "lib/docs";
import type { DocPageData, DocSection } from "lib/docs";

interface DocSlugProps {
  doc: DocPageData;
  sections: DocSection[];
}

export default function DocSlugPage({ doc, sections }: DocSlugProps) {
  return (
    <DocsLayout
      doc={doc}
      sections={sections}
      headerExtra={
        doc.meta.slug === "installation" ? <LatestReleaseCard /> : undefined
      }
    />
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  const slugs = getAllDocSlugs();
  return {
    paths: slugs.map((slug) => ({ params: { slug } })),
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<DocSlugProps> = async ({
  params,
}) => {
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const doc = getDocPage(slug);
  if (!doc) {
    return { notFound: true };
  }
  return {
    props: {
      doc,
      sections: getDocsSections(),
    },
  };
};
