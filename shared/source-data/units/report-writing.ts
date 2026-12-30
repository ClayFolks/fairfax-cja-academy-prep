import { card, cite, code, question } from "../cite.ts";
import type { Unit } from "../types.ts";

const DCJS_COMM =
  "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/communication";

export const reportWritingUnit: Unit = {
  id: "report-writing",
  number: 31,
  title: "Report writing and field notes",
  summary: "What goes in an incident report, how to write the narrative, and what goes to the prosecutor with the case file.",
  topic: "Communication and reports",
  free: false,
  cards: [
    card(
      "report-writing-c1",
      "What information belongs in an incident or offense report?",
      "The training standards list: the offense or charge; date and location; a description of the details; the victim’s full name, address, phone, and date of birth; the suspect’s full name, address, phone, date of birth, identification number if available, and injuries during arrest if any; complainant information; witness information; and statements from all parties involved.",
      cite("DCJS law-enforcement communication outcomes (3.4)", DCJS_COMM),
    ),
    card(
      "report-writing-c2",
      "What is proper narrative style?",
      "Proper grammar and spelling; accurate statements of facts; a complete and detailed account; impartial, clear, and concise language; chronological order; past tense; and active voice. Write what you saw, heard, and did, in the order it happened.",
      cite("DCJS law-enforcement communication outcomes (3.4)", DCJS_COMM),
    ),
    card(
      "report-writing-c3",
      "Why does every element of the crime need to be in the report?",
      "The report has to let a reader match the facts to the elements of the charge. If the report never says how the property was taken, or what the intent was, the prosecutor and the court cannot see that element. Write the facts that prove each element, not just the name of the crime.",
      cite("DCJS law-enforcement communication outcomes (3.4)", DCJS_COMM),
    ),
    card(
      "report-writing-c4",
      "What goes with the report in the case file for the Commonwealth’s Attorney?",
      "Suspect, victim, and witness statements if any; lab reports and analysis if available; investigative or follow-up reports, typed or neatly printed; photos and other evidence kept in the case file; and audio or video recordings if available.",
      cite("DCJS law-enforcement communication outcomes (3.4)", DCJS_COMM),
    ),
    card(
      "report-writing-c5",
      "How do field notes support the report and later testimony?",
      "Notes taken at the scene capture names, times, exact quotes, and observations before memory fades. Write the report from the notes, and keep the notes, because you may review them later to refresh your memory before testifying. Notes that are read in court can be reviewed by the defense, so keep them accurate and professional.",
      cite("DCJS law-enforcement communication outcomes (3.4 and 3.5)", DCJS_COMM),
    ),
    card(
      "report-writing-c6",
      "Why does report accuracy matter in court?",
      "On cross-examination, a defense attorney may try to show that the officer recorded information inaccurately or left it out of the report. Reports can also be part of discovery: § 19.2-265.4 refers to relevant police reports and body-worn camera footage among discovery materials. A clear, complete, truthful report holds up.",
      code("19.2-265.4"),
    ),
  ],
  questions: [
    question(
      "report-writing-q1",
      "Which narrative style do the training standards call for?",
      [
        "Present tense, passive voice, and opinions about guilt.",
        "Past tense, active voice, chronological order, and impartial, clear, concise language.",
        "Future tense with slang to sound natural.",
        "No order at all, as long as the charge is named.",
      ],
      1,
      "The standards list chronological order, past tense, active voice, and impartial, clear, concise language.",
      cite("DCJS law-enforcement communication outcomes (3.4)", DCJS_COMM),
    ),
    question(
      "report-writing-q2",
      "Your report says “the suspect committed robbery” but never describes any force, threat, or taking. What is missing?",
      [
        "Nothing. Naming the crime is enough.",
        "The facts that show each element of the offense.",
        "The judge’s signature.",
        "A prediction of the sentence.",
      ],
      1,
      "A report should contain the facts that prove each element, not only the label of the crime.",
      cite("DCJS law-enforcement communication outcomes (3.4)", DCJS_COMM),
    ),
    question(
      "report-writing-q3",
      "Which item is listed as part of the case file submitted to the Commonwealth’s Attorney?",
      [
        "Lab reports and lab analysis, if available.",
        "Your personal social media posts.",
        "The suspect’s opinion of the officer.",
        "A list of unrelated cases.",
      ],
      0,
      "The case file can include statements, lab reports, follow-up reports, photos and evidence, and recordings.",
      cite("DCJS law-enforcement communication outcomes (3.4)", DCJS_COMM),
    ),
    question(
      "report-writing-q4",
      "A witness gave you an exact quote at the scene. What is the best practice?",
      [
        "Rewrite it in your own words and leave out that it was a quote.",
        "Write it down in your notes as close to the exact words as possible, and put it in the report accurately.",
        "Wait a week to see if you remember it.",
        "Leave it out because quotes are never useful.",
      ],
      1,
      "Exact words matter, especially admissions. Record them accurately in notes and in the report.",
      cite("DCJS law-enforcement communication outcomes (3.4)", DCJS_COMM),
    ),
    question(
      "report-writing-q5",
      "Why should a report be complete and accurate before court?",
      [
        "Because it never matters once charges are filed.",
        "Because cross-examination may focus on inaccurate or missing information, and reports can be part of discovery.",
        "Because only the prosecutor reads reports.",
        "Because reports replace testimony entirely.",
      ],
      1,
      "Defense counsel may point to gaps or errors in the report, and discovery rules refer to police reports and camera footage.",
      code("19.2-265.4"),
    ),
  ],
};
