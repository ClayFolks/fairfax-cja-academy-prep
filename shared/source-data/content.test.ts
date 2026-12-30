import { describe, expect, it } from "vitest";
import { units } from "./units/index.ts";

describe("study content", () => {
  it("ships at least 10 units and exactly one free sample", () => {
    expect(units.length).toBeGreaterThanOrEqual(10);
    expect(units.filter((unit) => unit.free)).toHaveLength(1);
    expect(units[0]?.free).toBe(true);
    expect(new Set(units.map((unit) => unit.id)).size).toBe(units.length);
    expect(new Set(units.map((unit) => unit.number)).size).toBe(units.length);
  });

  it("marks every citation as needing verification", () => {
    const citations = units.flatMap((unit) => [
      ...unit.cards.map((card) => card.citation),
      ...unit.questions.map((question) => question.citation),
    ]);
    expect(citations.length).toBeGreaterThan(80);
    for (const citation of citations) {
      expect(citation.needsVerification).toBe(true);
      expect(citation.label.length).toBeGreaterThan(3);
    }
  });

  it("gives every quiz four choices and a real answer", () => {
    for (const unit of units) {
      expect(unit.cards.length).toBeGreaterThanOrEqual(4);
      expect(unit.questions.length).toBeGreaterThanOrEqual(4);
      for (const question of unit.questions) {
        expect(question.choices).toHaveLength(4);
        expect(new Set(question.choices).size).toBe(4);
        expect(question.correctIndex).toBeGreaterThanOrEqual(0);
        expect(question.correctIndex).toBeLessThan(4);
        expect(question.explanation.length).toBeGreaterThan(20);
      }
    }
  });

  it("does not carry agency or academy branding", () => {
    const blob = JSON.stringify(units).toLowerCase();
    for (const banned of ["fairfax", "fcso", "sheriff", "practical plaza"]) {
      expect(blob).not.toContain(banned);
    }
  });
});

describe("study notes and sources", () => {
  it("gives every unit study notes with citations", () => {
    for (const unit of units) {
      expect(unit.notes?.length ?? 0).toBeGreaterThanOrEqual(2);
      for (const note of unit.notes ?? []) {
        expect(note.points.length).toBeGreaterThan(0);
        expect(note.citations.length).toBeGreaterThan(0);
        for (const citation of note.citations) expect(citation.needsVerification).toBe(true);
      }
    }
  });

  it("links nearly every citation to an official or full-text source", () => {
    const citations = units.flatMap((unit) => [
      ...unit.cards.map((card) => card.citation),
      ...unit.questions.map((question) => question.citation),
    ]);
    const unlinked = citations.filter((citation) => !citation.href);
    expect(unlinked.length).toBeLessThanOrEqual(2);
    for (const citation of citations) {
      for (const href of [citation.href, ...(citation.also ?? []).map((link) => link.href)]) {
        if (href) expect(href.startsWith("https://")).toBe(true);
      }
    }
  });
});
