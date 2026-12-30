import { card, cite, code, codes, question } from "../cite.ts";
import type { Unit } from "../types.ts";

export const recordsPrivacyUnit: Unit = {
  id: "records-privacy",
  number: 34,
  title: "Records, privacy, and victim information",
  summary: "What information officers may share, protections for juvenile and victim information, and why need-to-know matters.",
  topic: "Records and privacy",
  free: false,
  cards: [
    card(
      "records-privacy-c1",
      "Does the Virginia Freedom of Information Act make every police record public?",
      "No. FOIA gives the public access to many public records, but it also contains exclusions for certain law-enforcement and criminal records. Section 2.2-3706 addresses criminal records and emergency communications records. When someone asks for records, follow your agency’s FOIA process instead of handing over files yourself.",
      code("2.2-3706"),
    ),
    card(
      "records-privacy-c2",
      "What does § 19.2-11.2 protect for victims and witnesses?",
      "On request of a crime victim, or certain witnesses, a law-enforcement agency and other listed offices may not disclose the residential address, telephone number, email address, or place of employment of the victim or witness or a family member, except in listed situations such as when required by law or necessary for law-enforcement purposes. Be careful with contact details in reports that others may see.",
      code("19.2-11.2"),
    ),
    card(
      "records-privacy-c3",
      "Are juvenile records treated like adult records?",
      "No. Juvenile court records have their own confidentiality rules. Section 16.1-301 governs confidentiality of law-enforcement records about juveniles and limits who may see them and when. Do not discuss juvenile cases with people who have no right to the information.",
      code("16.1-301"),
    ),
    card(
      "records-privacy-c4",
      "What is the “need to know” rule for law-enforcement information?",
      "Criminal history, investigative details, and database results are for official use. Share them only with people who need them for a legitimate law-enforcement or legal purpose. Gossip about a case, or running a database check for personal curiosity, misuses confidential information, which the ethics standards prohibit.",
      cite("DCJS law-enforcement legal outcomes (2.5, privacy and records)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"),
    ),
    card(
      "records-privacy-c5",
      "Why do camera footage and reports need careful handling?",
      "Body-worn camera footage and police reports can become discovery material in a criminal case, as § 19.2-265.4 shows. They may also contain victim information protected by law. Store, label, and release them through agency procedure.",
      codes("Va. Code §§ 19.2-265.4 and 19.2-11.2", "19.2-265.4", ["19.2-11.2"]),
    ),
  ],
  questions: [
    question(
      "records-privacy-q1",
      "A neighbor asks you for a copy of the investigative file on an open case. What is the best response?",
      [
        "Hand it over, because FOIA makes all police files public.",
        "Explain that records requests go through the agency’s FOIA process, and that some law-enforcement records are excluded.",
        "Read the file aloud to him.",
        "Post it online.",
      ],
      1,
      "FOIA has exclusions for certain criminal and law-enforcement records, and agencies handle requests through their own process.",
      code("2.2-3706"),
    ),
    question(
      "records-privacy-q2",
      "A victim of a crime asks that her home address and phone number not be released. Which section addresses that request?",
      [
        "§ 19.2-11.2.",
        "§ 18.2-266.",
        "§ 46.2-862.",
        "§ 18.2-388.",
      ],
      0,
      "Section 19.2-11.2 protects victim and witness contact information on request, with listed exceptions.",
      code("19.2-11.2"),
    ),
    question(
      "records-privacy-q3",
      "A reporter asks you about a juvenile suspect’s record. What should guide you?",
      [
        "Juvenile records are public like adult records.",
        "Juvenile law-enforcement records have confidentiality limits, such as § 16.1-301, so refer the request to the agency process.",
        "You may share anything if the reporter promises not to publish it.",
        "Only the juvenile’s friends may hear it.",
      ],
      1,
      "Juvenile records are confidential except as the statutes allow.",
      code("16.1-301"),
    ),
    question(
      "records-privacy-q4",
      "You run a criminal history check on a celebrity because you are curious. What is the problem?",
      [
        "Nothing, if you do not tell anyone.",
        "Database access is for legitimate official purposes; using it for personal curiosity misuses confidential information.",
        "It is required for officer safety.",
        "It is allowed on weekends.",
      ],
      1,
      "Need-to-know limits access to official purposes, and ethics rules bar misusing confidential information.",
      cite("DCJS law-enforcement legal outcomes (2.5, privacy and records)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"),
    ),
  ],
};
