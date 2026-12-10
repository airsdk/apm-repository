import { expect } from "vitest";

const FORBIDDEN_INDEX_KEYS = new Set([
  "index",
  "packageIndex",
  "licenseIndex",
  "publisherIndex",
  "analyticsIndex",
]);

const VALID_PACKAGE_TYPES = new Set(["ane", "swc", "src", "template"]);

/**
 * Recursively asserts that no internal database numeric index fields leak into API payloads.
 */
export function assertNoInternalIndexes(value: unknown, path = "root"): void {
  if (Array.isArray(value)) {
    value.forEach((item, i) => assertNoInternalIndexes(item, `${path}[${i}]`));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, val] of Object.entries(value)) {
      expect(
        FORBIDDEN_INDEX_KEYS.has(key),
        `Internal DB field '${path}.${key}' must not be exposed in APM API response`
      ).toBe(false);
      assertNoInternalIndexes(val, `${path}.${key}`);
    }
  }
}

/**
 * Recursively asserts that publisher.token is never leaked in any API response.
 */
export function assertNoTokenLeak(value: unknown, path = "root"): void {
  if (Array.isArray(value)) {
    value.forEach((item, i) => assertNoTokenLeak(item, `${path}[${i}]`));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, val] of Object.entries(value)) {
      expect(
        key,
        `Secret field '${path}.${key}' must never be exposed in API response`
      ).not.toBe("token");
      assertNoTokenLeak(val, `${path}.${key}`);
    }
  }
}

/**
 * Verifies that a package payload conforms to the JSON contract parsed by the apm CLI:
 *   - com.apm.data.packages.PackageDefinition.fromObject()
 *   - com.apm.data.packages.PackageVersion.fromObject()
 */
export function assertApmPackageContract(pkg: any): void {
  expect(pkg).toBeTruthy();
  expect(typeof pkg.identifier).toBe("string");
  expect(pkg.identifier.length).toBeGreaterThan(0);
  expect(typeof pkg.name).toBe("string");
  expect(VALID_PACKAGE_TYPES.has(pkg.type)).toBe(true);

  assertNoInternalIndexes(pkg);
  assertNoTokenLeak(pkg);

  if (pkg.tags !== undefined) {
    expect(Array.isArray(pkg.tags)).toBe(true);
    for (const tag of pkg.tags) {
      expect(typeof tag).toBe("string");
    }
  }

  expect(Array.isArray(pkg.versions)).toBe(true);
  for (const version of pkg.versions) {
    expect(typeof version.version).toBe("string");
    expect(typeof version.sourceUrl).toBe("string");
    expect(typeof version.checksum).toBe("string");
    expect(typeof version.status).toBe("string");

    if (version.parameters !== undefined) {
      expect(Array.isArray(version.parameters)).toBe(true);
      for (const param of version.parameters) {
        expect(typeof param.name).toBe("string");
        if (param.platforms !== undefined) {
          expect(Array.isArray(param.platforms)).toBe(true);
          for (const pl of param.platforms) {
            expect(typeof pl).toBe("string");
          }
        }
      }
    }

    if (version.dependencies !== undefined) {
      expect(Array.isArray(version.dependencies)).toBe(true);
      for (const dep of version.dependencies) {
        expect(typeof dep.version).toBe("string");
        if (dep.package !== undefined) {
          expect(typeof dep.package.identifier).toBe("string");
        }
      }
    }

    if (
      version.platformParameters !== undefined &&
      !Array.isArray(version.platformParameters)
    ) {
      expect(typeof version.platformParameters).toBe("object");
      for (const [platform, params] of Object.entries(
        version.platformParameters
      )) {
        expect(typeof platform).toBe("string");
        expect(params && typeof params === "object").toBe(true);
      }
    }
  }
}
