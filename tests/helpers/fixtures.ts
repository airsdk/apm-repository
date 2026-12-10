export function makeRawVersion(overrides: Record<string, any> = {}) {
  return structuredClone({
    index: 101,
    packageIndex: 1,
    version: "1.2.3",
    sourceUrl: "https://github.com/airsdk/example/releases/download/v1.2.3/example.airpackage",
    changelog: "## 1.2.3\n- Bug fixes",
    checksum: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    published: true,
    status: "release",
    publishedAt: "2026-01-15T10:00:00.000Z",
    analyticsIndex: 201,
    analytics: {
      index: 201,
      downloads: 42,
      installs: 30,
      uninstalls: 2,
    },
    dependencies: [
      {
        index: 301,
        packageIndex: 2,
        version: "7.4.0",
        package: {
          index: 2,
          identifier: "com.distriqt.Core",
          name: "Core",
          description: "Core extension",
          url: "https://distriqt.com",
          docUrl: "https://docs.airnativeextensions.com/docs/core",
          purchaseUrl: "",
          type: "ane",
          published: true,
          publishedAt: "2026-01-01T00:00:00.000Z",
          publisherIndex: 1,
          licenseIndex: 1,
          analyticsIndex: 202,
        },
      },
    ],
    parameters: [
      {
        index: 401,
        name: "apiKey",
        required: true,
        defaultValue: "",
        description: "Application API Key",
        platforms: [
          { index: 1, name: "android" },
          { index: 2, name: "ios" },
        ],
      },
    ],
    platforms: [
      { index: 1, name: "android" },
      { index: 2, name: "ios" },
    ],
    platformParameters: [
      { index: 501, name: "minSdkVersion", value: "21", platform: "android" },
      { index: 502, name: "gradleVersion", value: "8.9", platform: "android" },
      { index: 503, name: "deploymentTarget", value: "14.0", platform: "ios" },
    ],
    ...overrides,
  });
}

export function makeRawPackage(overrides: Record<string, any> = {}) {
  return structuredClone({
    index: 1,
    identifier: "com.example.analytics",
    name: "Example Analytics",
    description: "Analytics extension for AIR",
    readme: "# Example Analytics\n\nUsage docs.",
    url: "https://github.com/airsdk/example",
    docUrl: "https://docs.airsdk.dev/example",
    purchaseUrl: "",
    type: "ane",
    published: true,
    publishedAt: "2026-01-15T10:00:00.000Z",
    publisherIndex: 1,
    publisher: {
      name: "AIR SDK Community",
      url: "https://airsdk.dev",
    },
    licenseIndex: 1,
    license: {
      index: 1,
      type: "MIT",
      url: "https://opensource.org/licenses/MIT",
      public: true,
    },
    analyticsIndex: 11,
    analytics: {
      index: 11,
      downloads: 1200,
      installs: 850,
      uninstalls: 15,
    },
    tags: [
      { index: 1, name: "analytics" },
      { index: 2, name: "mobile" },
    ],
    versions: [makeRawVersion()],
    ...overrides,
  });
}

export function makeRawPublisher(overrides: Record<string, any> = {}) {
  return structuredClone({
    index: 1,
    name: "AIR SDK Community",
    description: "Community publisher",
    url: "https://airsdk.dev",
    token: "secret-publisher-token-123",
    packages: [],
    ...overrides,
  });
}

export function makePublishBody(overrides: Record<string, any> = {}) {
  return structuredClone({
    packageDef: {
      identifier: "com.example.analytics",
      name: "Example Analytics",
      description: "Analytics extension for AIR",
      url: "https://github.com/airsdk/example",
      docUrl: "https://docs.airsdk.dev/example",
      purchaseUrl: "",
      type: "ane",
      version: "1.2.3",
      sourceUrl: "https://github.com/airsdk/example/releases/download/v1.2.3/example.airpackage",
      checksum: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      status: "release",
      publishedAt: "2026-01-15T10:00:00.000Z",
      tags: ["analytics", "mobile"],
      license: {
        type: "MIT",
        url: "https://opensource.org/licenses/MIT",
        public: true,
      },
      platforms: ["Android", "iOS"],
      parameters: [
        {
          name: "apiKey",
          required: "true",
          defaultValue: "",
          description: "Application API Key",
          platforms: ["android", "ios"],
        },
      ],
      platformParameters: {
        Android: {
          minSdkVersion: "21",
        },
        iOS: {
          deploymentTarget: "14.0",
        },
      },
      dependencies: [],
      ...(overrides.packageDef ?? {}),
    },
    readme: overrides.readme ?? "# Example Analytics",
    changelog: overrides.changelog ?? "## 1.2.3\n- Initial release",
  });
}
