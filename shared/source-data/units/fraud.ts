import { card, code, codes, question } from "../cite.ts";
import type { Unit } from "../types.ts";

export const fraudUnit: Unit = {
  id: "fraud-identity",
  number: 22,
  title: "Fraud, forgery, and identity theft",
  summary: "False pretenses, forgery of writings, identity theft, and forgery of public records.",
  topic: "Fraud and forgery",
  free: false,
  cards: [
    card(
      "fraud-identity-c1",
      "What is obtaining money by false pretense?",
      "Section 18.2-178(A) says that a person who, by any false pretense or token, and with intent to defraud, obtains from any person money, a gift certificate, or other property that may be the subject of larceny, is deemed guilty of larceny of that property. If the person obtains, with that intent, a signature to a writing whose false making would be forgery, it is a Class 4 felony.",
      code("18.2-178"),
    ),
    card(
      "fraud-identity-c2",
      "How is that different from larceny by taking?",
      "Ordinary larceny starts with a trespassory taking of someone else’s property. False pretenses starts with a lie, a token, or a trick, plus intent to defraud, that causes the victim to hand the property over. The statute then treats that obtaining as larceny, so the grand and petit lines in §§ 18.2-95 and 18.2-96 still matter for the property itself. The signature clause is its own Class 4 felony.",
      codes("Va. Code §§ 18.2-178, 18.2-95, and 18.2-96", "18.2-178", ["18.2-95", "18.2-96"]),
    ),
    card(
      "fraud-identity-c3",
      "What is identity theft under § 18.2-186.3?",
      "It is unlawful, without authorization or permission of the person who is the subject of the identifying information, and with the intent to defraud, to obtain, record, or access non-public identifying information, or to obtain money, credit, loans, goods, services, or identification documents through that information, including while impersonating a law-enforcement or other listed official. A separate subsection covers obtaining such information with the intent to sell or distribute it. Open the section for the current grades and the restitution rules. Do not treat every misdialed account login as this felony without the intent element.",
      code("18.2-186.3"),
    ),
    card(
      "fraud-identity-c4",
      "What does § 18.2-172 cover?",
      "Section 18.2-172 punishes forging, or uttering a forged writing, of writings other than the public records and coin or bank-note writings covered in nearby sections. Open the section for the current elements and grade. If the writing is a public record, start with § 18.2-168 instead. If the writing is a coin or bank note, start with § 18.2-170.",
      codes("Va. Code §§ 18.2-172 and 18.2-168", "18.2-172", ["18.2-168"]),
    ),
    card(
      "fraud-identity-c5",
      "What is forgery of public records?",
      "Section 18.2-168 is the statute for forging public records. It is a different starting point from forging “other writings” under § 18.2-172. Open § 18.2-168 for the current grade and the list of records it covers. A court paper, a vital record, or a similar official writing belongs here until the section itself says otherwise.",
      code("18.2-168"),
    ),
    card(
      "fraud-identity-c6",
      "Why does venue matter in a false-pretense case?",
      "Section 18.2-178(B) lets the trial be in the county or city where any act was performed in furtherance of the offense, or where the accused resided at the time of the offense. That is broader than “only where the money changed hands.” Still file where the statute actually puts venue, and do not invent a county because it is convenient for the investigator.",
      code("18.2-178"),
    ),
  ],
  questions: [
    question(
      "fraud-identity-q1",
      "A seller takes $800 in cash after lying that a computer is new, with intent to defraud. The buyer hands the money over. Which statute is written for that obtaining?",
      [
        "Section 18.2-178, which treats obtaining, by false pretense or token, with intent to defraud, of money or other larcenable property as larceny of that property.",
        "Section 18.2-89, burglary, because a lie was told indoors.",
        "Section 18.2-47, abduction.",
        "No crime, because the buyer handed the money over willingly.",
      ],
      0,
      "Willing delivery is the point of false pretenses: the victim was tricked, not pickpocketed. Section 18.2-178 deems that obtaining to be larceny. The $800 amount still has to be run through the grand and petit lines.",
      code("18.2-178"),
    ),
    question(
      "fraud-identity-q2",
      "The same person, with intent to defraud, gets a victim to sign a document whose false making would be forgery. What is that piece under § 18.2-178(A)?",
      [
        "Petit larceny automatically.",
        "A Class 4 felony, the signature clause.",
        "Only a civil contract dispute.",
        "Forgery of a public record under § 18.2-168, in every case.",
      ],
      1,
      "The second clause of § 18.2-178(A) is a Class 4 felony when the person obtains a signature to a writing whose false making would be forgery. It is not automatically a public-record case, and it is not the same as obtaining the cash itself.",
      code("18.2-178"),
    ),
    question(
      "fraud-identity-q3",
      "A person, without permission and with intent to defraud, uses another person’s Social Security number to open a credit account and buy goods. What statute is built for that?",
      [
        "Section 18.2-186.3, identity theft, which includes obtaining money, credit, loans, goods, or services through another person’s identifying information.",
        "Section 18.2-266, DUI.",
        "Section 46.2-852, reckless driving.",
        "No Virginia statute covers identifying information.",
      ],
      0,
      "Section 18.2-186.3 is the identity-theft statute. The intent to defraud and the lack of authorization are elements. Open the current penalty subsections before you announce a grade, because the section is long and fact-specific.",
      code("18.2-186.3"),
    ),
    question(
      "fraud-identity-q4",
      "You have a forged will that is not a public record and is not a bank note. Which forgery statute do you open first?",
      [
        "Section 18.2-168 only, because every writing is a public record.",
        "Section 18.2-170, coin and bank notes, because a will is a note.",
        "Section 18.2-172, forging or uttering other writings, and then confirm that §§ 18.2-168 and 18.2-170 do not control.",
        "Section 18.2-32, murder.",
      ],
      2,
      "Section 18.2-172 is the residual forgery and uttering statute for writings that are not pulled out by the public-record or coin-and-bank-note sections. Always check those more specific sections first.",
      codes("Va. Code §§ 18.2-172 and 18.2-168", "18.2-172", ["18.2-168"]),
    ),
    question(
      "fraud-identity-q5",
      "A false-pretense scheme was set up by calls from County A, the accused lived in County B at the time, and the money was collected in County C. What does § 18.2-178(B) allow?",
      [
        "Venue only in County C, and nowhere else.",
        "Venue in a county or city where any act was performed in furtherance of the offense, or where the accused resided at the time.",
        "Venue in any county the investigator likes, including one with no connection at all.",
        "Venue is never in Virginia if a phone was used.",
      ],
      1,
      "Subsection B is written more broadly than a single “money changed hands” county. An act in furtherance, or the accused’s residence at the time, can fix venue. It still has to be a county or city actually named in that subsection, not a convenient forum with no statutory hook.",
      code("18.2-178"),
    ),
  ],
};
