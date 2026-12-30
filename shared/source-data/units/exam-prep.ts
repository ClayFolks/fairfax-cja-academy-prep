import { card, cite, code, question } from "../cite.ts";
import type { Unit } from "../types.ts";

const DCJS_LEO =
  "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers";
const DCJS_PT =
  "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/physical-training";

export const examPrepUnit: Unit = {
  id: "exam-prep-strategy",
  number: 35,
  title: "Written and practical exam strategy",
  summary: "How to study the public training outcomes, read scenario questions, prepare for practicals, and keep physical training on track.",
  topic: "Exam preparation",
  free: false,
  cards: [
    card(
      "exam-prep-strategy-c1",
      "Where can you see what the academy is required to teach?",
      "The Virginia compulsory minimum training standards list performance outcomes for law-enforcement officers by category, including professionalism, legal issues, communication, patrol, investigations, defensive tactics, weapons, driving, and physical training. Use them as a checklist of topics, and follow your academy’s own syllabus and instructors for what is tested.",
      cite("DCJS law-enforcement performance outcomes", DCJS_LEO),
    ),
    card(
      "exam-prep-strategy-c2",
      "How should you read a scenario question?",
      "Find the facts that matter: where you are, whether the person is in custody, whether you saw the crime, what the person said, and what you are asked to decide. Match those facts to the elements or the legal rule. Watch for words like “always,” “never,” and “only,” which often make an answer wrong.",
      cite("DCJS law-enforcement performance outcomes", DCJS_LEO),
    ),
    card(
      "exam-prep-strategy-c3",
      "How do you study elements of crimes?",
      "Break each crime into its elements and practice stating them in order. For common-law crimes such as robbery and larceny, learn the common-law elements and then the statute that sets the punishment. Use the Code section next to each flashcard to check the current wording.",
      cite("Va. Code Title 18.2", "https://law.lis.virginia.gov/vacode/title18.2/"),
    ),
    card(
      "exam-prep-strategy-c4",
      "How should you prepare for practical exercises?",
      "Practice the steps out loud: officer safety, contact and communication, investigation, legal basis for any stop or arrest, and documentation. For interview practicals, know Miranda and invocation. For courtroom testimony, review your notes and the case file and practice answering only what is asked.",
      cite("DCJS law-enforcement communication outcomes (3.5)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/communication"),
    ),
    card(
      "exam-prep-strategy-c5",
      "What does spaced review mean?",
      "Review a unit shortly after learning it, then again a few days later, and again before the test. Mix older units with new ones. Cards you mark “still learning” are the ones to repeat first.",
      cite("Study method (no legal source)"),
    ),
    card(
      "exam-prep-strategy-c6",
      "Where do physical training standards come from?",
      "The public DCJS performance outcomes include a physical training category, marked optional, that covers exercise and work-performance tasks. Your academy sets its own physical testing schedule and standards, so use the academy’s guidance for what you must pass.",
      cite("DCJS law-enforcement physical training outcomes", DCJS_PT),
    ),
  ],
  questions: [
    question(
      "exam-prep-strategy-q1",
      "A scenario question says an officer “may always” search a car after any stop. What should make you cautious?",
      [
        "Nothing. Absolute words are always correct.",
        "The word “always.” Search rules depend on the legal basis, such as probable cause, consent, or arrest.",
        "The word “officer.”",
        "The word “car.”",
      ],
      1,
      "Absolute words often signal an answer that ignores exceptions and limits.",
      cite("U.S. Const. amend. IV"),
    ),
    question(
      "exam-prep-strategy-q2",
      "Which public source lists the performance outcomes Virginia academies must cover?",
      [
        "The DCJS compulsory minimum training standards and performance outcomes.",
        "A private blog.",
        "The vehicle code only.",
        "A social media post.",
      ],
      0,
      "DCJS publishes the performance outcomes by category.",
      cite("DCJS law-enforcement performance outcomes", DCJS_LEO),
    ),
    question(
      "exam-prep-strategy-q3",
      "For robbery, which is the best way to study?",
      [
        "Memorize only the penalty.",
        "Learn the common-law elements, then the punishment statute, and check the Code section.",
        "Skip it because it is common law.",
        "Memorize a headline.",
      ],
      1,
      "Common-law crimes keep their elements from the common law; the statute sets punishment.",
      code("18.2-58"),
    ),
    question(
      "exam-prep-strategy-q4",
      "Which review plan best supports long-term memory?",
      [
        "Read everything once the night before.",
        "Review soon after learning, again a few days later, and again before the test, mixing old and new units.",
        "Never review cards you missed.",
        "Study only your favorite unit.",
      ],
      1,
      "Spaced, mixed review helps memory more than one long session.",
      cite("Study method (no legal source)"),
    ),
    question(
      "exam-prep-strategy-q5",
      "Where should you confirm the physical testing standards you must meet?",
      [
        "With your academy, which sets its testing schedule and standards.",
        "From a stranger online.",
        "From a movie.",
        "There are no physical requirements anywhere.",
      ],
      0,
      "DCJS lists physical training outcomes, but the academy sets its own testing details.",
      cite("DCJS law-enforcement physical training outcomes", DCJS_PT),
    ),
  ],
};
