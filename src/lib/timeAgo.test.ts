import { expect, test } from "vitest";
import { timeAgo } from "./timeAgo";

const now = new Date("2026-11-30T12:00:00Z").getTime();

test("timeAgo picks the largest unit that fits", () => {
  expect(timeAgo("2026-11-30T11:59:30Z", now)).toBe("just now");
  expect(timeAgo("2026-11-30T11:45:00Z", now)).toBe("15 minutes ago");
  expect(timeAgo("2026-11-30T07:00:00Z", now)).toBe("5 hours ago");
  expect(timeAgo("2026-11-29T10:00:00Z", now)).toBe("yesterday");
  expect(timeAgo("2026-11-10T12:00:00Z", now)).toBe("3 weeks ago");
});