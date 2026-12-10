import { describe, it, expect, vi, beforeEach } from "vitest";
import { prismaMock, resetPrismaMock } from "../helpers/mockPrisma";
import { invokeApiHandler } from "../helpers/mockHttp";
import { makePublishBody, makeRawPublisher } from "../helpers/fixtures";

vi.mock("../../lib/prisma", () => ({ default: prismaMock }));

const { default: handler } = await import(
  "../../pages/api/packages/[packageId]/update"
);

describe("POST /api/packages/[packageId]/update", () => {
  beforeEach(() => {
    resetPrismaMock();
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  describe("authentication & authorization", () => {
    it("returns 401 when Authorization header is missing", async () => {
      const res = await invokeApiHandler(handler, {
        method: "POST",
        query: { packageId: "com.example.analytics" },
        body: makePublishBody(),
      });

      expect(res.statusCode).toBe(401);
      expect(res.body).toEqual({
        packageId: "com.example.analytics",
        success: false,
        message: "You are not authorised access this API",
      });
    });

    it("returns 401 when publisher token is unknown", async () => {
      prismaMock.publisher.findFirst.mockResolvedValue(null);

      const res = await invokeApiHandler(handler, {
        method: "POST",
        query: { packageId: "com.example.analytics" },
        headers: { Authorization: "token invalid-token" },
        body: makePublishBody(),
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
      expect(prismaMock.publisher.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { token: "invalid-token" },
        })
      );
    });

    it("returns 401 when package identifier is already owned by another publisher", async () => {
      prismaMock.publisher.findFirst.mockResolvedValue(
        makeRawPublisher({ packages: [] })
      );
      prismaMock.package.findMany.mockResolvedValue([
        { index: 99, identifier: "com.other.pkg", publisherIndex: 2 },
      ]);

      const res = await invokeApiHandler(handler, {
        method: "POST",
        query: { packageId: "com.other.pkg" },
        headers: { Authorization: "token secret-publisher-token-123" },
        body: makePublishBody({ packageDef: { identifier: "com.other.pkg" } }),
      });

      expect(res.statusCode).toBe(401);
      expect(res.body).toEqual({
        packageId: "com.other.pkg",
        success: false,
        message: "You are not authorised to modify this package",
      });
    });
  });

  describe("domain validation rules", () => {
    it("returns 400 for invalid package type", async () => {
      prismaMock.publisher.findFirst.mockResolvedValue(
        makeRawPublisher({ packages: [] })
      );
      prismaMock.package.findMany.mockResolvedValue([]);

      const res = await invokeApiHandler(handler, {
        method: "POST",
        query: { packageId: "com.example.invalid" },
        headers: { Authorization: "token secret-publisher-token-123" },
        body: makePublishBody({ packageDef: { type: "jar" } }),
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("Invalid package type");
    });

    it("returns 400 when trying to change an existing package's immutable type", async () => {
      prismaMock.publisher.findFirst.mockResolvedValue(
        makeRawPublisher({
          packages: [{ index: 1, identifier: "com.example.analytics", type: "ane" }],
        })
      );

      const res = await invokeApiHandler(handler, {
        method: "POST",
        query: { packageId: "com.example.analytics" },
        headers: { Authorization: "token secret-publisher-token-123" },
        body: makePublishBody({ packageDef: { type: "swc" } }),
      });

      expect(res.statusCode).toBe(400);
      expect(res.body).toEqual({
        packageId: "com.example.analytics",
        success: false,
        message: "Cannot change package type from 'ane' to 'swc'",
      });
    });

    it("returns 400 when a package attempts to depend on a template package", async () => {
      prismaMock.publisher.findFirst.mockResolvedValue(
        makeRawPublisher({ packages: [] })
      );
      prismaMock.package.findMany.mockResolvedValue([]);
      prismaMock.package.findFirst.mockResolvedValue({
        index: 50,
        identifier: "com.example.starter",
        type: "template",
        versions: [{ version: "1.0.0" }],
      });

      const res = await invokeApiHandler(handler, {
        method: "POST",
        query: { packageId: "com.example.app" },
        headers: { Authorization: "token secret-publisher-token-123" },
        body: makePublishBody({
          packageDef: {
            dependencies: [{ id: "com.example.starter", version: "1.0.0" }],
          },
        }),
      });

      expect(res.statusCode).toBe(400);
      expect(res.body).toEqual({
        packageId: "com.example.app",
        success: false,
        message: "Package cannot depend on template package 'com.example.starter'",
      });
    });
  });

  describe("create & update workflows", () => {
    it("normalizes inputs and creates a new package with 200", async () => {
      prismaMock.publisher.findFirst.mockResolvedValue(
        makeRawPublisher({ packages: [] })
      );
      prismaMock.package.findMany.mockResolvedValue([]);
      prismaMock.package.create.mockResolvedValue({
        index: 10,
        identifier: "com.example.analytics",
        type: "ane",
      });
      prismaMock.parameter.update.mockResolvedValue({});
      prismaMock.parameter.findFirst.mockResolvedValue({
        index: 1,
        name: "apiKey",
        platforms: [{ name: "android" }, { name: "ios" }],
      });

      const body = makePublishBody({
        packageDef: {
          type: " ANE ",
          platforms: ["Android", "iOS", "blackberry"],
          platformParameters: {
            Android: { minSdkVersion: "21" },
            iOS: { deploymentTarget: "14.0" },
            symbian: { legacy: "true" },
          },
        },
      });

      const res = await invokeApiHandler(handler, {
        method: "POST",
        query: { packageId: "com.example.analytics" },
        headers: { Authorization: "token secret-publisher-token-123" },
        body,
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe("Created new package");
      expect(res.body.packageId).toBe("com.example.analytics");

      // Type normalized, invalid platforms filtered out, required coerced to boolean
      expect(res.body.p.type).toBe("ane");
      expect(res.body.p.platforms).toEqual([
        { name: "android" },
        { name: "ios" },
      ]);
      expect(res.body.p.parameters[0].required).toBe(true);
      expect(res.body.p.platformParameters).toEqual([
        { platform: "android", name: "minSdkVersion", value: "21" },
        { platform: "ios", name: "deploymentTarget", value: "14.0" },
      ]);
      expect(prismaMock.package.create).toHaveBeenCalledTimes(1);
    });

    it("upserts version and updates an existing package owned by the publisher", async () => {
      prismaMock.publisher.findFirst.mockResolvedValue(
        makeRawPublisher({
          packages: [{ index: 1, identifier: "com.example.analytics", type: "ane" }],
        })
      );
      prismaMock.package.findFirst.mockResolvedValue({
        index: 2,
        identifier: "com.distriqt.Core",
        type: "ane",
        versions: [{ version: "7.4.0" }],
      });
      prismaMock.packageVersion.upsert.mockResolvedValue({
        index: 101,
        version: "1.3.0",
      });
      prismaMock.parameter.update.mockResolvedValue({});
      prismaMock.parameter.findFirst.mockResolvedValue({
        index: 1,
        name: "apiKey",
        platforms: [{ name: "android" }],
      });
      prismaMock.package.update.mockResolvedValue({
        index: 1,
        identifier: "com.example.analytics",
      });

      const body = makePublishBody({
        packageDef: {
          version: "1.3.0",
          dependencies: [{ id: "com.distriqt.Core", version: "7.4.x" }],
        },
      });

      const res = await invokeApiHandler(handler, {
        method: "POST",
        query: { packageId: "com.example.analytics" },
        headers: { Authorization: "token secret-publisher-token-123" },
        body,
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe("Updated existing package");
      expect(prismaMock.packageVersion.upsert).toHaveBeenCalledTimes(1);
      expect(prismaMock.package.update).toHaveBeenCalledTimes(1);

      // Verify wildcard dependency lookup used startsWith "7.4."
      const depLookup = prismaMock.package.findFirst.mock.calls[0][0];
      expect(depLookup.where).toEqual({ identifier: "com.distriqt.Core" });
      expect(depLookup.include.versions.where.version).toEqual({
        startsWith: "7.4.",
      });
    });
  });
});
