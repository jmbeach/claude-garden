import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { formatRelativeTime } from "../formatRelativeTime";

const NOW = new Date("2026-03-22T12:00:00.000Z").getTime();

describe("formatRelativeTime", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // cg-5w05: Returns "just now" when timestamp is less than 60 seconds ago
  describe("cg-5w05: returns 'just now' for timestamps less than 60 seconds ago", () => {
    it("returns 'just now' for timestamp equal to now", () => {
      expect(formatRelativeTime(NOW)).toBe("just now");
    });

    it("returns 'just now' for timestamp 1 second ago", () => {
      expect(formatRelativeTime(NOW - 1_000)).toBe("just now");
    });

    it("returns 'just now' for timestamp 30 seconds ago", () => {
      expect(formatRelativeTime(NOW - 30_000)).toBe("just now");
    });

    it("returns 'just now' for timestamp 59 seconds ago", () => {
      expect(formatRelativeTime(NOW - 59_000)).toBe("just now");
    });
  });

  // cg-vxkk: Returns "Nm ago" when timestamp is 1-59 minutes ago
  describe("cg-vxkk: returns 'Nm ago' for timestamps 1-59 minutes ago", () => {
    it("returns '1m ago' for timestamp exactly 1 minute ago", () => {
      expect(formatRelativeTime(NOW - 60_000)).toBe("1m ago");
    });

    it("returns '5m ago' for timestamp 5 minutes ago", () => {
      expect(formatRelativeTime(NOW - 5 * 60_000)).toBe("5m ago");
    });

    it("returns '59m ago' for timestamp 59 minutes ago", () => {
      expect(formatRelativeTime(NOW - 59 * 60_000)).toBe("59m ago");
    });
  });

  // cg-7uay: Returns "Nh ago" when timestamp is 1-23 hours ago
  describe("cg-7uay: returns 'Nh ago' for timestamps 1-23 hours ago", () => {
    it("returns '1h ago' for timestamp exactly 1 hour ago", () => {
      expect(formatRelativeTime(NOW - 60 * 60_000)).toBe("1h ago");
    });

    it("returns '12h ago' for timestamp 12 hours ago", () => {
      expect(formatRelativeTime(NOW - 12 * 60 * 60_000)).toBe("12h ago");
    });

    it("returns '23h ago' for timestamp 23 hours ago", () => {
      expect(formatRelativeTime(NOW - 23 * 60 * 60_000)).toBe("23h ago");
    });
  });

  // cg-oje3: Returns an absolute date string when timestamp is 24+ hours ago
  describe("cg-oje3: returns an absolute date string for timestamps 24+ hours ago", () => {
    it("returns an absolute date string for timestamp exactly 24 hours ago", () => {
      const ts = NOW - 24 * 60 * 60_000;
      const result = formatRelativeTime(ts);
      expect(result).not.toBe("just now");
      expect(result).not.toMatch(/^\d+m ago$/);
      expect(result).not.toMatch(/^\d+h ago$/);
      expect(result.length).toBeGreaterThan(0);
    });

    it("returns an absolute date string for timestamp 2 days ago", () => {
      const ts = NOW - 2 * 24 * 60 * 60_000;
      const result = formatRelativeTime(ts);
      expect(result).not.toBe("just now");
      expect(result).not.toMatch(/^\d+m ago$/);
      expect(result).not.toMatch(/^\d+h ago$/);
      expect(result.length).toBeGreaterThan(0);
    });

    it("returns an absolute date string for timestamp 1 week ago", () => {
      const ts = NOW - 7 * 24 * 60 * 60_000;
      const result = formatRelativeTime(ts);
      expect(result).not.toBe("just now");
      expect(result).not.toMatch(/^\d+m ago$/);
      expect(result).not.toMatch(/^\d+h ago$/);
      expect(result.length).toBeGreaterThan(0);
    });

    it("returns a string containing the year for old timestamps", () => {
      const ts = new Date("2024-01-15T08:30:00.000Z").getTime();
      const result = formatRelativeTime(ts);
      expect(result).toContain("2024");
    });
  });
});
