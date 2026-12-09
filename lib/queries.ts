import useSWR from "swr";
import type { Package } from "types/model";

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    const error = new Error(`Request failed with status ${res.status}`);
    throw error;
  }
  return res.json();
};

export function useSearchPackages(options: {
  query?: string;
  tag?: string;
  type?: string;
  ready?: boolean;
}): {
  packages: Array<Package> | undefined;
  isLoading: boolean;
  isError: boolean;
} {
  const { query, tag, type, ready = true } = options;

  let key: string | null = null;
  if (ready) {
    const hasQuery = Boolean(query && query.trim().length > 0);
    const hasTag = Boolean(tag && tag.trim().length > 0);
    const hasType = Boolean(type && type.trim().length > 0 && type !== "all");

    const params = new URLSearchParams();
    if (hasQuery) params.set("q", query!.trim());
    if (hasTag) params.set("t", tag!.trim());
    if (hasType) {
      params.set("type", type!.trim());
    } else {
      params.set("includeTemplates", "true");
    }

    if (hasQuery || hasTag) {
      key = `/api/search?${params.toString()}`;
    } else {
      key = `/api/packages?${params.toString()}`;
    }
  }

  const { data, error, isLoading } = useSWR<Array<Package>>(key, fetcher);

  return {
    packages: data,
    isLoading: !ready || isLoading || (!error && !data && key !== null),
    isError: Boolean(error),
  };
}

export function usePackageDetail(
  identifier?: string,
  ready = true
): {
  data: Package | undefined;
  isLoading: boolean;
  isError: boolean;
} {
  const key =
    ready && identifier ? `/api/packages/${encodeURIComponent(identifier)}` : null;

  const { data, error, isLoading } = useSWR<Package>(key, fetcher);

  return {
    data,
    isLoading: !ready || isLoading || (!error && !data && key !== null),
    isError: Boolean(error),
  };
}

export function usePackageVersion(
  identifier?: string,
  version?: string,
  ready = true
): {
  data: Package | undefined;
  isLoading: boolean;
  isError: boolean;
} {
  const key =
    ready && identifier && version
      ? `/api/packages/${encodeURIComponent(identifier)}/${encodeURIComponent(
          version
        )}?includeTemplates=true`
      : null;

  const { data, error, isLoading } = useSWR<Package>(key, fetcher);

  return {
    data,
    isLoading: !ready || isLoading || (!error && !data && key !== null),
    isError: Boolean(error),
  };
}

// Backwards-compatible aliases (without conditional hook violations)
export function findMany(
  searchQuery?: string,
  tag?: string,
  type?: string
) {
  return useSearchPackages({ query: searchQuery, tag, type, ready: true });
}

export function findLatest(identifier?: string) {
  return usePackageDetail(identifier, Boolean(identifier));
}

export function findVersion(identifier?: string, version?: string) {
  return usePackageVersion(
    identifier,
    version,
    Boolean(identifier && version)
  );
}
