import type { Citation, CitationLink, Flashcard, Question } from "./types.ts";

/** Every call sets needsVerification. Do not build citations any other way. */
export function cite(label: string, href?: string, also?: CitationLink[]): Citation {
  return { label, href, also, needsVerification: true };
}

export function vacode(section: string): string {
  const title = section.match(/^(\d+\.\d+)/)?.[1] ?? "";
  return `https://law.lis.virginia.gov/vacode/title${title}/section${section}/`;
}

export function code(section: string): Citation {
  return cite(`Va. Code § ${section}`, vacode(section));
}

export function codes(
  label: string,
  primarySection: string,
  alsoSections: string[] = [],
): Citation {
  const also = alsoSections.map((section) => ({
    label: `Also open § ${section}`,
    href: vacode(section),
  }));
  return cite(label, vacode(primarySection), also.length ? also : undefined);
}

export function card(
  id: string,
  front: string,
  back: string,
  citation: Citation,
): Flashcard {
  return { id, front, back, citation };
}

export function question(
  id: string,
  prompt: string,
  choices: [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
  explanation: string,
  citation: Citation,
): Question {
  return { id, prompt, choices, correctIndex, explanation, citation };
}
