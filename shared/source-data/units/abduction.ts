import { card, code, codes, question } from "../cite.ts";
import type { Unit } from "../types.ts";

export const abductionUnit: Unit = {
  id: "abduction",
  number: 21,
  title: "Abduction and kidnapping",
  summary: "The statutory definition, grades, parental exceptions, and abduction with a listed intent.",
  topic: "Abduction",
  free: false,
  cards: [
    card(
      "abduction-c1",
      "What is abduction under § 18.2-47(A)?",
      "A person who, by force, intimidation, or deception, and without legal justification or excuse, seizes, takes, transports, detains, or secretes another person with the intent to deprive that person of personal liberty, or to withhold or conceal the person from someone lawfully entitled to the person’s charge, is guilty of abduction. The Code says “abduction” and “kidnapping” are synonymous. Law-enforcement officers acting in the performance of duty are carved out.",
      code("18.2-47"),
    ),
    card(
      "abduction-c2",
      "What are the ordinary grades in § 18.2-47?",
      "Except as provided in subsection D, abduction of a minor is a Class 2 felony. Abduction for which no punishment is otherwise prescribed is a Class 5 felony. Subsection B also covers forced labor, including certain immigration-document threats as intimidation. If a more specific abduction statute, such as § 18.2-48, applies, use that grade instead.",
      codes("Va. Code §§ 18.2-47 and 18.2-48", "18.2-47", ["18.2-48"]),
    ),
    card(
      "abduction-c3",
      "How does subsection D treat some custody disputes?",
      "If the subsection A offense is committed by a parent or a family or household member, as defined in § 16.1-228, who has been ordered custody or visitation of the person abducted, and the conduct is punishable as contempt in a pending proceeding, it is a Class 1 misdemeanor in addition to contempt. If that person also removes the abducted person from the Commonwealth, it is a Class 6 felony in addition to contempt. This is not a free pass, and it is not the same as a stranger abduction.",
      codes("Va. Code §§ 18.2-47 and 16.1-228", "18.2-47", ["16.1-228"]),
    ),
    card(
      "abduction-c4",
      "What does § 18.2-48 add?",
      "Abduction (i) with intent to extort money or a pecuniary benefit, (ii) with intent to defile, (iii) of a child under 16 for concubinage or prostitution, (iv) of any person for prostitution, or (v) of a minor for manufacturing child pornography, is a Class 2 felony. For (ii) through (v), if the active sentence is less than life, the court also imposes a suspended sentence of no less than 40 years, suspended for the rest of the defendant’s life, subject to revocation.",
      code("18.2-48"),
    ),
    card(
      "abduction-c5",
      "What does § 18.2-49 punish?",
      "It is a Class 5 felony to (1) threaten or attempt to abduct any person with intent to extort money or a pecuniary benefit; (2) assist or aid in the abduction of, or threaten to abduct, a person with intent to defile; or (3) assist or aid in the abduction of, or threaten to abduct, a child under 16 for concubinage or prostitution. A threat or an attempt can be enough. You do not have to wait for a completed § 18.2-48 abduction.",
      code("18.2-49"),
    ),
    card(
      "abduction-c6",
      "Does an officer “abduct” someone by making a lawful arrest?",
      "Section 18.2-47(C) says the section does not apply to any law-enforcement officer in the performance of his duty. A lawful arrest, a lawful detention, or a lawful transport is not charged as abduction. An unlawful detention is a different problem, and it is not cured by slapping an abduction label on a bad stop without reading the elements and the carve-out.",
      code("18.2-47"),
    ),
  ],
  questions: [
    question(
      "abduction-q1",
      "A stranger grabs an adult by the arm, forces the adult into a car, and drives away, intending to hold the adult and not let the adult leave. No robbery, no listed § 18.2-48 intent, and the victim is not a minor. What is the default grade under § 18.2-47?",
      [
        "A Class 5 felony, the grade for abduction when no other punishment is prescribed.",
        "A Class 2 felony, because every abduction of an adult is treated like abduction of a minor.",
        "A Class 1 misdemeanor under subsection D, because every abduction is a custody case.",
        "No crime unless a ransom note is sent.",
      ],
      0,
      "The default, when no other punishment is prescribed, is a Class 5 felony. Abduction of a minor is a Class 2 felony except as provided in subsection D. Subsection D is for certain parents or family or household members in a custody or visitation setting. Section 18.2-48 is a separate, more serious intent list.",
      code("18.2-47"),
    ),
    question(
      "abduction-q2",
      "The victim is 14. The taking matches § 18.2-47(A), is not a subsection D custody case, and is not charged under § 18.2-48. What is the grade?",
      [
        "A Class 5 felony, the same as every adult case.",
        "A Class 2 felony, because, except as provided in subsection D, abduction of a minor is a Class 2 felony.",
        "A civil custody petition only.",
        "A Class 4 misdemeanor.",
      ],
      1,
      "Section 18.2-47(C) is direct: except as provided in subsection D, abduction of a minor is a Class 2 felony. Do not default a child-victim case to Class 5 without reading that sentence.",
      code("18.2-47"),
    ),
    question(
      "abduction-q3",
      "A parent who has been ordered visitation, in a pending court proceeding, takes the child in a way that meets subsection A and keeps the child inside Virginia. What does subsection D say?",
      [
        "No crime, because a parent can never abduct a child.",
        "A Class 2 felony automatically.",
        "A Class 1 misdemeanor in addition to being punishable as contempt of court.",
        "Aggravated murder.",
      ],
      2,
      "Subsection D makes that in-state custody or visitation taking a Class 1 misdemeanor plus contempt. If the same person removes the child from the Commonwealth, it becomes a Class 6 felony plus contempt. It is still a crime. It is not the stranger Class 2 path.",
      code("18.2-47"),
    ),
    question(
      "abduction-q4",
      "The taking is for the purpose of extorting money. Which statute is written for that intent, and what is the grade?",
      [
        "Section 18.2-47(A) only, always a Class 5 felony.",
        "Section 18.2-48, a Class 2 felony, including abduction with intent to extort money or a pecuniary benefit.",
        "Section 18.2-119, trespass.",
        "Section 18.2-49 does not exist.",
      ],
      1,
      "Section 18.2-48(i) is abduction with intent to extort money or a pecuniary benefit, a Class 2 felony. Section 18.2-49 covers a threat or attempt to abduct with that same extortion intent, as a Class 5 felony, when the abduction itself is not completed.",
      codes("Va. Code §§ 18.2-48 and 18.2-49", "18.2-48", ["18.2-49"]),
    ),
    question(
      "abduction-q5",
      "You lawfully arrest a person and transport the person to a magistrate. The person later says this was kidnapping. What does § 18.2-47(C) say?",
      [
        "Every arrest is abduction unless the person consents.",
        "The section does not apply to a law-enforcement officer in the performance of his duty.",
        "You must also charge yourself with § 18.2-48.",
        "Abduction and kidnapping are different crimes, and only kidnapping applies to officers.",
      ],
      1,
      "The officer carve-out is in subsection C, and the same subsection says abduction and kidnapping are synonymous in the Code. A lawful arrest is not charged as abduction. An unlawful detention is a separate problem, not a reason to ignore the carve-out on a good arrest.",
      code("18.2-47"),
    ),
  ],
};
