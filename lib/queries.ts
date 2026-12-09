import { Package } from "types/model";
import useSWR from "swr";

const fetcher = (input: RequestInfo, init: RequestInit) =>
  fetch(input, init).then((res) => res.json());

export function findMany(
  searchQuery?: string,
  tag?: string,
  type?: string
): {
  packages: Array<Package> | undefined;
  isLoading: boolean;
  isError: boolean;
} {
  if (searchQuery === undefined && tag === undefined && type === undefined)
    return { packages: undefined, isLoading: true, isError: false };

  const params = new URLSearchParams();
  if (searchQuery !== undefined) params.set("q", searchQuery);
  if (tag !== undefined) params.set("t", tag);
  if (type !== undefined) {
    params.set("type", type);
  } else {
    params.set("includeTemplates", "true");
  }

  const query = `/api/search/?${params.toString()}`;

  const { data, error } = useSWR<Array<Package>>(query, fetcher);

  return {
    packages: data,
    isLoading: !error && !data,
    isError: error,
  };
}

export function findLatest(identifier: string): {
  data: Package | undefined;
  isLoading: boolean;
  isError: boolean;
} {
  if (identifier === undefined || identifier == null)
    return { data: undefined, isLoading: true, isError: false };

  const { data, error } = useSWR<Package>(
    `/api/packages/${identifier}`,
    fetcher
  );

  var packageData = {};
  if (data) {
    packageData = data;
  }
  console.log(packageData);

  return {
    data: data,
    isLoading: !error && !data,
    isError: error,
  };
}

export function findVersion(
  identifier: string,
  version: string
): { data: Package | undefined; isLoading: boolean; isError: boolean } {
  if (identifier === undefined || identifier == null)
    return { data: undefined, isLoading: true, isError: false };

  const { data, error } = useSWR<Package>(
    `/api/packages/${identifier}/${version}?includeTemplates=true`,
    fetcher
  );

  var packageData = {};
  if (data) {
    packageData = data;
  }

  return {
    data: data,
    isLoading: !error && !data,
    isError: error,
  };
}

// function packageFromObject( data : Object ) : Package {
//   data.hasOwnProperty
//   return new Package()
//     name: data['name'],
//     description: data['description'],
//     identifier: data.identifier,
//     index: data.index,
//     publishedAt: data.publishedAt,
//     type: data.type,
//     url: data.url,
//     version: data.version
//   };
// }
