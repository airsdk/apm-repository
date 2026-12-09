export type Publisher = {
  index?: number;
  name: string;
  description?: string;
  url: string;
};

export type TagObject = {
  index?: number;
  name: string;
};

export type Tag = string | TagObject;

export type PlatformObject = {
  index?: number;
  name: string;
};

export type Platform = string | PlatformObject;

export type PlatformParameterItem = {
  name: string;
  value: string;
  platform: string;
};

export type PlatformParametersMap = Record<string, Record<string, string>>;

export type Parameter = {
  index?: number;
  name: string;
  required: boolean;
  defaultValue: string;
  description?: string;
  platforms?: Array<Platform>;
};

export type License = {
  type: string;
  url: string;
  public: boolean;
};

export type Analytics = {
  installs: number;
  downloads: number;
  uninstalls: number;
};

export type PackageDependency = {
  index?: number;
  version: string;
  package?: {
    name?: string;
    identifier: string;
    description?: string;
    type?: string;
  };
};

export type PackageVersion = {
  index?: number;
  packageIndex?: number;
  changelog?: string | null;
  package?: Package;
  sourceUrl: string;
  checksum: string;
  version: string;
  published: boolean;
  status: string;
  publishedAt: string;
  dependencies?: Array<PackageDependency>;
  parameters?: Array<Parameter>;
  platforms?: Array<Platform>;
  platformParameters?: PlatformParametersMap | Array<PlatformParameterItem>;
  analytics?: Analytics | null;
};

export type Package = {
  index?: number;
  name: string;
  description: string;
  readme?: string | null;
  identifier: string;
  url: string;
  docUrl: string;
  type: string;
  published: boolean;
  status?: string;
  publishedAt: string;
  publisher?: Publisher;
  tags?: Array<Tag>;
  versions: Array<PackageVersion>;
  license?: License | null;
  purchaseUrl?: string;
  analytics?: Analytics | null;
};

export function getTagName(tag: Tag): string {
  return typeof tag === "string" ? tag : tag.name;
}

export function getPlatformName(platform: Platform): string {
  return typeof platform === "string" ? platform : platform.name;
}

export function normalizePlatformParameters(
  raw: PackageVersion["platformParameters"]
): PlatformParametersMap {
  if (!raw) return {};
  if (Array.isArray(raw)) {
    const grouped: PlatformParametersMap = {};
    for (const item of raw) {
      if (!grouped[item.platform]) grouped[item.platform] = {};
      grouped[item.platform][item.name] = item.value;
    }
    return grouped;
  }
  return raw;
}
