import { describe, expect, it } from "vitest";

import { glossary, glossaryEntries, glossaryEntry } from "@/lib/glossary";

describe("glossary", () => {
  it("defines every term in one or two short sentences", () => {
    for (const entry of glossaryEntries) {
      expect(entry.term.trim(), entry.key).not.toBe("");
      expect(entry.definition.trim(), entry.key).not.toBe("");
      expect(entry.definition.length, entry.key).toBeLessThanOrEqual(200);
      expect(entry.definition.endsWith("."), entry.key).toBe(true);
    }
  });

  it("lists every entry once, in order", () => {
    expect(glossaryEntries.map((entry) => entry.key)).toEqual(Object.keys(glossary));
    expect(new Set(glossaryEntries.map((entry) => entry.term)).size).toBe(glossaryEntries.length);
  });

  it("holds the core time words", () => {
    expect(glossaryEntry("knowledgeTime").definition).toMatch(/at or before T/);
    expect(glossaryEntry("availableAt").code).toBe(true);
    expect(glossaryEntry("bps").definition).toMatch(/10 bps is 0\.1%/);
  });

  it("never gives advice", () => {
    for (const entry of glossaryEntries) {
      expect(entry.definition, entry.key).not.toMatch(/\b(buy|sell|should|recommend)\b/i);
    }
  });
});
