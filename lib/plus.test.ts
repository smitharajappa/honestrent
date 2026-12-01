import { describe, expect, it } from "vitest";
import {
  activeUntil,
  currentPass,
  DEFAULT_PASS,
  dollars,
  FEATURES,
  isPassId,
  nextPassWindow,
  PASSES,
  passName,
  perDayCents,
  savingVsShorter,
} from "./plus";

describe("pass prices", () => {
  it("sells three lengths", () => {
    expect(PASSES.map((p) => [p.id, p.days, p.cents])).toEqual([
      ["week", 7, 699],
      ["month", 30, 1499],
      ["season", 90, 2499],
    ]);
  });
  it("works out the daily price and the saving against the next shorter pass", () => {
    expect(PASSES.map(perDayCents)).toEqual([100, 50, 28]);
    expect(PASSES.map(savingVsShorter)).toEqual([
      null,
      { percent: 50, than: "Week" },
      { percent: 44, than: "Month" },
    ]);
    expect(dollars(1499)).toBe("$14.99");
  });
  it("recommends exactly one pass, the default", () => {
    expect(PASSES.filter((p) => p.recommended).map((p) => p.id)).toEqual([DEFAULT_PASS]);
  });
  it("never sells search, real cost or approval fit", () => {
    const paid = FEATURES.filter((f) => !f.free).map((f) => f.label);
    expect(paid.join(" ")).not.toMatch(/search|real monthly cost|approval/i);
  });
  it("only new passes can be bought; old ones still have a name", () => {
    expect(isPassId("month")).toBe(true);
    expect(isPassId("tour")).toBe(false);
    expect(isPassId(undefined)).toBe(false);
    expect(passName("tour")).toBe("2-Week");
    expect(passName("season")).toBe("Season");
    expect(passName("gold")).toBeNull();
    expect(passName("constructor")).toBeNull();
  });
});

describe("pass windows", () => {
  const now = new Date("2026-11-10T12:00:00Z");
  it("finds the latest pass that is still running", () => {
    const until = activeUntil(
      [
        { ends_at: "2026-11-01T00:00:00Z" },
        { ends_at: "2026-11-20T00:00:00Z" },
        { ends_at: "2026-11-15T00:00:00Z" },
      ],
      now,
    );
    expect(until?.toISOString()).toBe("2026-11-20T00:00:00.000Z");
    expect(activeUntil([{ ends_at: "2026-11-01T00:00:00Z" }], now)).toBeNull();
  });
  it("starts a new pass when the running one ends", () => {
    const running = new Date("2026-11-20T00:00:00Z");
    expect(nextPassWindow(running, 14, now).start).toEqual(running);
    expect(nextPassWindow(running, 14, now).end.toISOString()).toBe(
      "2026-12-04T00:00:00.000Z",
    );
    expect(nextPassWindow(null, 7, now).start).toEqual(now);
  });
});

describe("the pass someone has", () => {
  const now = new Date("2026-11-10T12:00:00Z");
  const row = (pass: string, start: string, end: string) => ({
    pass,
    starts_at: start,
    ends_at: end,
  });
  it("finds the running pass and the days left", () => {
    const c = currentPass(
      [row("month", "2026-11-05T00:00:00Z", "2026-12-05T00:00:00Z")],
      now,
    );
    expect(c).toMatchObject({ id: "month", name: "Month", daysLeft: 25 });
  });
  it("keeps showing a pass we no longer sell until it ends", () => {
    const c = currentPass(
      [row("move_in", "2026-11-09T00:00:00Z", "2026-12-07T00:00:00Z")],
      now,
    );
    expect(c).toMatchObject({ id: "move_in", name: "4-Week" });
  });
  it("ignores passes that ended or have not started, and unknown names", () => {
    expect(
      currentPass(
        [
          row("week", "2026-10-01T00:00:00Z", "2026-10-08T00:00:00Z"),
          row("month", "2026-12-01T00:00:00Z", "2026-12-31T00:00:00Z"),
          row("gold", "2026-11-01T00:00:00Z", "2026-12-01T00:00:00Z"),
        ],
        now,
      ),
    ).toBeNull();
  });
  it("picks the pass that ends last when two overlap", () => {
    const c = currentPass(
      [
        row("week", "2026-11-08T00:00:00Z", "2026-11-15T00:00:00Z"),
        row("season", "2026-11-09T00:00:00Z", "2027-02-07T00:00:00Z"),
      ],
      now,
    );
    expect(c?.id).toBe("season");
  });
});
