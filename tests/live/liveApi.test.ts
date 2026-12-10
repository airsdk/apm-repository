import { describe, it, expect } from "vitest";
import { assertApmPackageContract } from "../helpers/apmContract";

const BASE_URL = (process.env.APM_API_URL || "").replace(/\/+$/, "");

describe.runIf(Boolean(BASE_URL))("Live APM Repository API Smoke Tests", () => {
  it("GET /api/packages returns an array matching the apm CLI contract without templates", async () => {
    const res = await fetch(`${BASE_URL}/api/packages`);
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);
    for (const pkg of data.slice(0, 10)) {
      assertApmPackageContract(pkg);
      expect(pkg.type).not.toBe("template");
    }
  });

  it("GET /api/search?q= returns valid package list and supports type=template", async () => {
    const res = await fetch(`${BASE_URL}/api/search?q=`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data)).toBe(true);

    const tplRes = await fetch(`${BASE_URL}/api/search?q=&type=template`);
    expect(tplRes.status).toBe(200);
    const templates = await tplRes.json();
    expect(Array.isArray(templates)).toBe(true);
    for (const tpl of templates) {
      assertApmPackageContract(tpl);
      expect(tpl.type).toBe("template");
    }
  });

  it("GET /api/packages/:id and /latest match contract for a published package", async () => {
    const listRes = await fetch(`${BASE_URL}/api/packages`);
    const list = await listRes.json();
    expect(Array.isArray(list)).toBe(true);
    expect(list.length).toBeGreaterThan(0);

    const firstId = list[0].identifier;

    const detailRes = await fetch(`${BASE_URL}/api/packages/${firstId}`);
    expect(detailRes.status).toBe(200);
    assertApmPackageContract(await detailRes.json());

    const latestRes = await fetch(`${BASE_URL}/api/packages/${firstId}/latest`);
    expect(latestRes.status).toBe(200);
    const latest = await latestRes.json();
    assertApmPackageContract(latest);
    expect(latest.versions.length).toBeLessThanOrEqual(1);
  });

  it("returns expected error codes for missing package, unauthenticated publish, and invalid analytics event", async () => {
    const missingRes = await fetch(
      `${BASE_URL}/api/packages/__apm_nonexistent_pkg__`
    );
    expect(missingRes.status).toBe(404);
    expect(await missingRes.json()).toEqual({});

    const unauthRes = await fetch(
      `${BASE_URL}/api/packages/__apm_nonexistent_pkg__/update`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageDef: {} }),
      }
    );
    expect(unauthRes.status).toBe(401);

    const badEventRes = await fetch(
      `${BASE_URL}/api/packages/__apm_nonexistent_pkg__/0.0.0/analytics/invalid_event`,
      { method: "POST" }
    );
    expect(badEventRes.status).toBe(400);
  });
});
