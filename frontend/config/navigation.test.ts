import { describe, expect, it } from "vitest";

import { isNavItemActive, navSections, routes } from "@/config/navigation";

describe("navSections", () => {
  const items = navSections.flatMap((section) => section.items);

  it("links only to live pages; Experiments is the one placeholder, and it explains itself", () => {
    for (const item of items) {
      if (item === routes.experiments) continue;
      expect(item.status, item.href).toBe("live");
    }
  });

  it("opens the builder from Research, and Methodology and Privacy from Learn", () => {
    const research = navSections.find((section) => section.label === "Research");
    expect(research?.items).toContain(routes.backtestBuilder);
    expect(research?.items).not.toContain(routes.backtests);
    const learn = navSections.find((section) => section.label === "Learn");
    expect(learn?.items).toEqual([routes.methodology, routes.privacy]);
  });

  it("keeps Experiments, which renders even when account checks are unavailable", () => {
    expect(items).toContain(routes.experiments);
  });

  it("leaves the Spring 2027 pages out, but keeps their routes", () => {
    expect(items).not.toContain(routes.assistant);
    expect(items).not.toContain(routes.compare);
    expect(routes.assistant.href).toBe("/assistant");
    expect(routes.compare.href).toBe("/compare");
  });

  it("keeps the presenter guide out of the sidebar", () => {
    expect(items).not.toContain(routes.demo);
    expect(routes.demo.href).toBe("/demo");
  });

  it("lists each page once", () => {
    const hrefs = items.map((item) => item.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
});

describe("isNavItemActive", () => {
  it("marks a page and the pages below it", () => {
    expect(isNavItemActive("/time-machine", "/time-machine")).toBe(true);
    expect(isNavItemActive("/time-machine/x", "/time-machine")).toBe(true);
    expect(isNavItemActive("/time-machinery", "/time-machine")).toBe(false);
  });

  it("marks New backtest on the builder and on a run's results", () => {
    const builder = routes.backtestBuilder.href;
    expect(isNavItemActive("/backtests/new", builder)).toBe(true);
    expect(isNavItemActive("/backtests/40365a9a", builder)).toBe(true);
    expect(isNavItemActive("/backtests", builder)).toBe(true);
    expect(isNavItemActive("/dashboard", builder)).toBe(false);
  });
});
