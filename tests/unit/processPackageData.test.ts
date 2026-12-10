import { describe, it, expect } from "vitest";
import {
  processPackageData,
  processPackageDataArray,
} from "lib/utils/processPackageData";
import { makeRawPackage, makeRawVersion } from "../helpers/fixtures";
import { assertApmPackageContract } from "../helpers/apmContract";

describe("processPackageData", () => {
  it("returns null for null/undefined input", () => {
    expect(processPackageData(null)).toBeNull();
    expect(processPackageData(undefined)).toBeNull();
  });

  it("normalizes package payloads to match the apm CLI contract", () => {
    const raw = makeRawPackage();
    const processed = processPackageData(raw);

    assertApmPackageContract(processed);

    // Tags flattened from Tag[] to string[]
    expect(processed.tags).toEqual(["analytics", "mobile"]);

    // Parameter platforms flattened from Platform[] to string[]
    expect(processed.versions[0].parameters[0].platforms).toEqual([
      "android",
      "ios",
    ]);

    // platformParameters grouped by platform into { [platform]: { [name]: value } }
    expect(processed.versions[0].platformParameters).toEqual({
      android: {
        minSdkVersion: "21",
        gradleVersion: "8.9",
      },
      ios: {
        deploymentTarget: "14.0",
      },
    });

    // Nested dependency package also stripped of DB index fields
    expect(processed.versions[0].dependencies[0].package.identifier).toBe(
      "com.distriqt.Core"
    );
    expect(processed.versions[0].dependencies[0].package.index).toBeUndefined();
    expect(
      processed.versions[0].dependencies[0].package.publisherIndex
    ).toBeUndefined();
  });

  it("handles packages with empty versions, parameters, and platformParameters", () => {
    const raw = makeRawPackage({
      tags: [],
      versions: [
        makeRawVersion({
          dependencies: [],
          parameters: [],
          platforms: [],
          platformParameters: [],
        }),
      ],
    });

    const processed = processPackageData(raw);
    assertApmPackageContract(processed);
    expect(processed.tags).toEqual([]);
    expect(processed.versions[0].parameters).toEqual([]);
    expect(processed.versions[0].platformParameters).toEqual([]);
  });

  it("processes an array of packages via processPackageDataArray", () => {
    const list = processPackageDataArray([
      makeRawPackage({ identifier: "com.example.one" }),
      makeRawPackage({ identifier: "com.example.two", type: "swc" }),
    ]);

    expect(list).toHaveLength(2);
    list.forEach((pkg) => assertApmPackageContract(pkg));
    expect(list.map((p) => p.identifier)).toEqual([
      "com.example.one",
      "com.example.two",
    ]);
  });
});
