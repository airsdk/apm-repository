import { describe, it, expect } from "vitest";
import { findLatestStableVersion } from "components/packages/PackageContentVersions";
import type { PackageVersion } from "types/model";

function makeVersion(version: string, status: string): PackageVersion {
  return {
    version,
    status,
    sourceUrl: "https://example.com/pkg.airpackage",
    checksum: "",
    published: true,
    publishedAt: "2026-01-01T00:00:00Z",
  };
}

describe("findLatestStableVersion", () => {
  it("returns the first version when it is a stable release", () => {
    const versions = [
      makeVersion("2.0.0", "release"),
      makeVersion("1.0.0", "release"),
    ];
    expect(findLatestStableVersion(versions)?.version).toBe("2.0.0");
  });

  it("skips newer prerelease and discontinued versions to find the latest stable release", () => {
    const versions = [
      makeVersion("3.0.0-beta.1", "prerelease"),
      makeVersion("2.1.0", "discontinued"),
      makeVersion("2.0.0", "release"),
      makeVersion("1.0.0", "release"),
    ];
    expect(findLatestStableVersion(versions)?.version).toBe("2.0.0");
  });

  it("treats an empty status string as a stable release", () => {
    const versions = [
      makeVersion("2.0.0-rc.1", "prerelease"),
      makeVersion("1.5.0", ""),
    ];
    expect(findLatestStableVersion(versions)?.version).toBe("1.5.0");
  });

  it("returns undefined when no eligible stable release exists", () => {
    const versions = [
      makeVersion("2.0.0-alpha.1", "prerelease"),
      makeVersion("1.0.0", "discontinued"),
    ];
    expect(findLatestStableVersion(versions)).toBeUndefined();
  });
});
