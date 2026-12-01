import { describe, expect, it } from "vitest";
import { isActive, MAIN_LINKS, MORE_LINKS } from "./nav";

describe("isActive", () => {
  it("marks the page itself and the pages under it", () => {
    expect(isActive("/plus", "/plus")).toBe(true);
    expect(isActive("/plus", "/plus/checkout")).toBe(true);
    expect(isActive("/plus", "/plusher")).toBe(false);
  });
  it("marks Find apartments on home and building pages only", () => {
    expect(isActive("/", "/")).toBe(true);
    expect(isActive("/", "/buildings/abc")).toBe(true);
    expect(isActive("/", "/saved")).toBe(false);
  });
  it("never marks two links for one page", () => {
    const links = [...MAIN_LINKS, ...MORE_LINKS];
    for (const path of ["/", "/plus/checkout", "/roommates", "/for-buildings"]) {
      expect(links.filter((l) => isActive(l.href, path))).toHaveLength(1);
    }
  });
});
