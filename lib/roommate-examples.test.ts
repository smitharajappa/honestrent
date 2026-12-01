import { describe, expect, it } from "vitest";
import { exampleMatches } from "./roommate-examples";

describe("example matches", () => {
  it("show a high, a middle and a no-match score", () => {
    const [high, middle, none] = exampleMatches().map((m) => m.score);
    expect(high).toBeGreaterThanOrEqual(85);
    expect(middle).toBeGreaterThan(40);
    expect(middle).toBeLessThan(60);
    expect(none).toBe(0);
  });
  it("explain the high match with the shared community", () => {
    expect(exampleMatches()[0].reasons.join(" ")).toContain("Camden Legacy Park");
  });
});
