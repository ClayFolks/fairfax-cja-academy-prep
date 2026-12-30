export type CitationLink = {
  label: string;
  href: string;
};

export type Citation = {
  /** Human-readable source, such as "Va. Code § 19.2-81". */
  label: string;
  /** Official or full-text page to open while verifying. */
  href?: string;
  /** Extra official pages, used when a card cites more than one Va. Code section. */
  also?: CitationLink[];
  /**
   * The owner verifies every citation on law.lis.virginia.gov before launch.
   * This preview keeps the flag on for every source.
   */
  needsVerification: true;
};

export type Flashcard = {
  id: string;
  front: string;
  back: string;
  citation: Citation;
};

export type Question = {
  id: string;
  prompt: string;
  choices: readonly [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  citation: Citation;
};

export type Unit = {
  id: string;
  number: number;
  title: string;
  /** One-line catalog description. No answers. */
  summary: string;
  /** Topic-coverage tag drawn from public training categories. Not an endorsement. */
  topic: string;
  free: boolean;
  cards: Flashcard[];
  questions: Question[];
  /** Structured study notes, attached from src/data/notes. */
  notes?: StudyNote[];
};

export type StudyNote = {
  id: string;
  heading: string;
  points: string[];
  citations: Citation[];
};
