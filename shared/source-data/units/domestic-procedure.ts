import { card, code, codes, question } from "../cite.ts";
import type { Unit } from "../types.ts";

export const domesticProcedureUnit: Unit = {
  id: "domestic-procedure",
  number: 27,
  title: "Domestic procedure: arrest, reports, and protective orders",
  summary: "Warrantless domestic arrest, the predominant physical aggressor, the required report, and emergency protective orders.",
  topic: "Family abuse and protective orders",
  free: false,
  cards: [
    card(
      "domestic-procedure-c1",
      "When may you arrest without a warrant for domestic assault and battery or a protective-order violation?",
      "Section 19.2-81.3(A) lets an officer arrest without a warrant for an alleged violation of § 18.2-57.2 (assault and battery against a family or household member), § 18.2-60.4, or § 16.1-253.2 (protective-order violations), whether or not it happened in the officer’s presence. The arrest must rest on probable cause, personal observations, the reasonable complaint of a person who saw it, or personal investigation.",
      codes("Va. Code §§ 19.2-81.3, 18.2-57.2, 18.2-60.4, and 16.1-253.2", "19.2-81.3", ["18.2-57.2", "16.1-253.2"]),
    ),
    card(
      "domestic-procedure-c2",
      "Who is the “predominant physical aggressor,” and must you arrest that person?",
      "With probable cause of a violation of § 18.2-57.2 or § 16.1-253.2, the officer shall arrest the person he has probable cause to believe, on the totality of the circumstances, was the predominant physical aggressor, unless special circumstances dictate another course. The statute lists the factors: who was the first aggressor; protection of the health and safety of family and household members; prior complaints of family abuse; the relative severity of the injuries; whether injuries were inflicted in self-defense; witness statements; and other observations.",
      code("19.2-81.3"),
    ),
    card(
      "domestic-procedure-c3",
      "What must you do on a family-abuse call even if nobody is arrested?",
      "Section 19.2-81.3(D): regardless of whether an arrest is made, the officer shall file a written report with his department. It states whether any arrests were made and, where required, includes a written statement of the special circumstances that dictated a course other than arrest. The officer also gives the allegedly abused person, orally and in writing, information about legal and community resources.",
      code("19.2-81.3"),
    ),
    card(
      "domestic-procedure-c4",
      "When do you petition for an emergency protective order after a domestic arrest?",
      "Section 19.2-81.3(E): in every case of an arrest under that section for a violation of § 18.2-57.2, the officer shall petition for an emergency protective order under § 16.1-253.4 when the arrested person is brought before the magistrate, unless the arrested person is a minor. Even without an arrest, if the officer has probable cause to believe a danger of acts of family abuse exists, the officer shall seek an emergency protective order, again unless the suspected abuser is a minor.",
      codes("Va. Code §§ 19.2-81.3 and 16.1-253.4", "19.2-81.3", ["16.1-253.4"]),
    ),
    card(
      "domestic-procedure-c5",
      "How long does a family-abuse emergency protective order last?",
      "Under § 16.1-253.4, an emergency protective order expires at 11:59 p.m. on the third day after it is issued. If that falls on a day the court is not in session, it is extended to 11:59 p.m. on the next day the juvenile and domestic relations district court is in session. The order can bar family abuse, bar contact, and give the household member possession of the home. A judge or magistrate issues it; the officer asks for it.",
      code("16.1-253.4"),
    ),
    card(
      "domestic-procedure-c6",
      "What is the other emergency protective order, and what happens if someone violates an order?",
      "Section 19.2-152.8 is the emergency protective order for an act of violence, force, or threat that is not limited to family abuse, and it has the same three-day timing. Violating a family-abuse protective order is charged under § 16.1-253.2, and violating a § 19.2-152.8, 19.2-152.9, or 19.2-152.10 order under § 18.2-60.4. Both are generally Class 1 misdemeanors, with higher penalties for repeat violations and for violations while armed. Section 18.2-308.1:4 separately bars a person subject to a protective order from purchasing or transporting a firearm while the order is in effect.",
      codes("Va. Code §§ 19.2-152.8, 16.1-253.2, 18.2-60.4, and 18.2-308.1:4", "19.2-152.8", ["16.1-253.2", "18.2-60.4", "18.2-308.1:4"]),
    ),
  ],
  questions: [
    question(
      "domestic-procedure-q1",
      "You arrive after a domestic assault is over. The victim has fresh injuries and describes what her husband did. It did not happen in your presence. Can you arrest without a warrant?",
      [
        "No. A misdemeanor outside your presence always needs a warrant.",
        "Yes. Section 19.2-81.3 allows a warrantless arrest for § 18.2-57.2 on probable cause even if it was not committed in your presence.",
        "Only if the husband confesses.",
        "Only if a magistrate is on the scene.",
      ],
      1,
      "Section 19.2-81.3 is the domestic exception to the usual in-presence rule for misdemeanors. It still requires probable cause.",
      codes("Va. Code §§ 19.2-81.3 and 18.2-57.2", "19.2-81.3", ["18.2-57.2"]),
    ),
    question(
      "domestic-procedure-q2",
      "Both partners have scratches. Which fact is NOT one of the predominant-physical-aggressor considerations listed in § 19.2-81.3?",
      [
        "Who was the first aggressor.",
        "Whether any injuries were inflicted in self-defense.",
        "Which partner called 911 first.",
        "The relative severity of the injuries.",
      ],
      2,
      "The statute lists first aggressor, health and safety, prior complaints, relative severity of injuries, self-defense, witness statements, and other observations. Who dialed first is not on that list, although the content of statements can matter.",
      code("19.2-81.3"),
    ),
    question(
      "domestic-procedure-q3",
      "You investigate a family-abuse complaint and decide not to arrest anyone. Do you still write a report?",
      [
        "No. Reports are only for arrests.",
        "Yes. Section 19.2-81.3(D) requires a written report whether or not an arrest is made, and you must give the allegedly abused person resource information orally and in writing.",
        "Only if the victim asks for one in writing.",
        "Only if children were present.",
      ],
      1,
      "The report duty applies regardless of arrest. If you did not arrest because of special circumstances, the report includes that statement.",
      code("19.2-81.3"),
    ),
    question(
      "domestic-procedure-q4",
      "You arrest an adult for assault and battery against his wife under § 18.2-57.2. At the magistrate, what does § 19.2-81.3(E) tell you to do?",
      [
        "Nothing about protective orders; that is only the victim’s job.",
        "Petition for an emergency protective order under § 16.1-253.4.",
        "Issue the protective order yourself.",
        "Wait until the trial to mention protective orders.",
      ],
      1,
      "After a § 18.2-57.2 arrest of an adult, the officer petitions for the EPO when the arrestee is brought before the magistrate. The judge or magistrate issues it.",
      codes("Va. Code §§ 19.2-81.3 and 16.1-253.4", "19.2-81.3", ["16.1-253.4"]),
    ),
    question(
      "domestic-procedure-q5",
      "A family-abuse emergency protective order is issued on Monday. Ignoring court-closure extensions, when does it expire under § 16.1-253.4?",
      [
        "At midnight Monday.",
        "At 11:59 p.m. on Thursday, the third day after issuance.",
        "After 30 days.",
        "After one year.",
      ],
      1,
      "The order expires at 11:59 p.m. on the third day following issuance, extended to the next day the juvenile and domestic relations district court sits if the court is closed.",
      code("16.1-253.4"),
    ),
  ],
};
