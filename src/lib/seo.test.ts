import { describe, test } from "node:test";
import { strictEqual } from "node:assert/strict";

import { concertStartDate } from "./seo";

describe("concertStartDate", () => {
  test("exact date and time from the panel win", () => {
    strictEqual(concertStartDate({ day: "1", month: "May", year: "2026", extra: { isoDate: "2027-03-14", startTime: "19:30" } }), "2027-03-14T19:30");
  });
  test("falls back to day/month/year fields", () => {
    strictEqual(concertStartDate({ day: "14", month: "March", year: "2027", extra: {} }), "2027-03-14");
  });
  test("unparseable date gives no startDate", () => {
    strictEqual(concertStartDate({ day: "", month: "", year: "", extra: {} }), undefined);
  });
});
