import { describe, it, expect } from "vitest";
import { formatUtcDate } from "components/common/Date";

describe("formatUtcDate", () => {
  it("formats UTC ISO timestamps deterministically in UTC regardless of local timezone", () => {
    expect(formatUtcDate("2026-12-07T00:00:00Z")).toBe("7 Dec 2026");
    expect(formatUtcDate("2026-09-01T23:59:59.000Z")).toBe("1 Sep 2026");
  });

  it("formats date-only ISO strings without shifting across timezones", () => {
    expect(formatUtcDate("2026-12-07")).toBe("7 Dec 2026");
  });

  it("normalizes offset timestamps to UTC", () => {
    expect(formatUtcDate("2026-12-07T02:00:00+10:00")).toBe("6 Dec 2026");
  });

  it("handles missing or invalid dates gracefully", () => {
    expect(formatUtcDate(undefined)).toBe("Unknown");
    expect(formatUtcDate(null)).toBe("Unknown");
    expect(formatUtcDate("")).toBe("Unknown");
    expect(formatUtcDate("not-a-date")).toBe("not-a-date");
  });
});
