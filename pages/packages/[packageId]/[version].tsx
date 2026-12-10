import type { GetServerSideProps } from "next";
import Layout from "components/layout/Layout";
import PackageContent from "components/packages/PackageContent";
import { getPackageWithSelectedVersion } from "lib/server/packages";
import type { Package, PackageVersion } from "types/model";

interface PackageVersionPageProps {
  packageData: Package | null;
  allVersions: PackageVersion[];
  identifier: string;
  version: string;
}

export default function PackageVersionPage({
  packageData,
  allVersions,
  identifier,
  version,
}: PackageVersionPageProps) {
  const activeVersion = packageData?.versions?.[0]?.version || version;
  const title = packageData
    ? `${packageData.name} v${activeVersion} (${packageData.identifier})`
    : `${identifier}@${version}`;
  const description =
    packageData?.description ||
    `Install ${identifier} v${activeVersion} with apm, the AIR Package Manager.`;

  return (
    <Layout title={title} description={description}>
      <PackageContent
        packageData={packageData ?? undefined}
        allVersions={allVersions}
        pinnedVersion={activeVersion}
        isLoading={false}
        isError={!packageData}
      />
    </Layout>
  );
}

export const getServerSideProps: GetServerSideProps<
  PackageVersionPageProps
> = async ({ params, res }) => {
  const identifier =
    typeof params?.packageId === "string" ? params.packageId : "";
  const version = typeof params?.version === "string" ? params.version : "";

  const { packageData, allVersions } =
    identifier && version
      ? await getPackageWithSelectedVersion(identifier, version)
      : { packageData: null, allVersions: [] };

  if (!packageData) {
    res.statusCode = 404;
  }

  return {
    props: {
      packageData,
      allVersions,
      identifier,
      version,
    },
  };
};
