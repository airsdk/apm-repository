import type { GetServerSideProps } from "next";
import Layout from "components/layout/Layout";
import PackageContent from "components/packages/PackageContent";
import { getPackageByIdentifier } from "lib/server/packages";
import type { Package } from "types/model";

interface PackagePageProps {
  packageData: Package | null;
  identifier: string;
}

export default function PackagePage({
  packageData,
  identifier,
}: PackagePageProps) {
  const title = packageData
    ? `${packageData.name} (${packageData.identifier})`
    : identifier || "Package";
  const description =
    packageData?.description ||
    `Install ${identifier} with apm, the AIR Package Manager.`;

  return (
    <Layout title={title} description={description}>
      <PackageContent
        packageData={packageData ?? undefined}
        isLoading={false}
        isError={!packageData}
      />
    </Layout>
  );
}

export const getServerSideProps: GetServerSideProps<PackagePageProps> = async ({
  params,
  res,
}) => {
  const identifier =
    typeof params?.packageId === "string" ? params.packageId : "";
  const packageData = identifier
    ? await getPackageByIdentifier(identifier)
    : null;

  if (!packageData) {
    res.statusCode = 404;
  }

  return {
    props: {
      packageData,
      identifier,
    },
  };
};
