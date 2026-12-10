import { formatDuration } from "@/shared/lib/time";
import { describe, expect, it } from "vitest";

describe("formatDuration", () => {
  it("formats durations in Portuguese compact hours and minutes", () => {
    expect(formatDuration(900)).toBe("15min");
    expect(formatDuration(3600)).toBe("1h");
    expect(formatDuration(5400)).toBe("1h 30min");
  });
});
