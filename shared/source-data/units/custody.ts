import { card, code, codes, question } from "../cite.ts";
import type { Unit } from "../types.ts";

export const custodyUnit: Unit = {
  id: "emergency-custody",
  number: 25,
  title: "Emergency custody and temporary detention",
  summary: "Magistrate-issued emergency custody and the next step toward temporary detention, from current Title 37.2.",
  topic: "Mental health custody",
  free: false,
  cards: [
    card(
      "emergency-custody-c1",
      "When may a magistrate issue an emergency custody order?",
      "Current § 37.2-808, the version that expires July 1, 2027, lets a magistrate issue an ECO, on the sworn petition of a responsible person or a treating physician, or on the magistrate’s own motion, when there is probable cause to believe the person (i) has a mental illness and, as a result, there is a substantial likelihood that in the near future the person will cause serious physical harm to himself or others, as evidenced by recent behavior causing, attempting, or threatening harm and other relevant information, or will suffer serious harm due to a lack of capacity to protect himself or provide basic human needs, (ii) is in need of hospitalization or treatment, and (iii) is unwilling or incapable of volunteering. A court may also issue under the statute the section cites. Open the version in force on the date of the order.",
      code("37.2-808"),
    ),
    card(
      "emergency-custody-c2",
      "What happens after an ECO is issued?",
      "A person for whom an ECO is issued is taken into custody and transported to a convenient location to be evaluated for whether the person meets the criteria for temporary detention under § 37.2-809. The evaluation is made by a person designated by the community services board, or a certified evaluator, who is skilled in the diagnosis and treatment of mental illness and who has completed a certification program approved by the Department. This is not a criminal arrest, and it is not a substitute for an arrest when a crime is also afoot.",
      codes("Va. Code §§ 37.2-808 and 37.2-809", "37.2-808", ["37.2-809"]),
    ),
    card(
      "emergency-custody-c3",
      "What may a magistrate consider on probable cause for an ECO?",
      "In addition to the petition, the magistrate may consider recommendations of a treating or examining physician or psychologist licensed in Virginia, if available; past actions of the person; past mental-health treatment; relevant hearsay; and other information the current subsection lists. Hearsay is not automatically barred in this probable-cause decision. Still, the statutory criteria have to be met. A hunch is not probable cause.",
      code("37.2-808"),
    ),
    card(
      "emergency-custody-c4",
      "How is a TDO different from an ECO?",
      "A temporary detention order under current § 37.2-809 is the next, more formal inpatient step after the ECO evaluation, with its own issuance and execution rules and its own time limits. LIS currently carries a version that expires July 1, 2027, and a later version. Use the version in force, and do not recite hours or facilities from a retired form. The ECO gets the person evaluated; the TDO is a different order.",
      code("37.2-809"),
    ),
    card(
      "emergency-custody-c5",
      "Can you use an ECO as a shortcut around a criminal warrant?",
      "No. Section 37.2-808 is a civil mental-health custody statute. If you have probable cause of a crime, you follow Title 19.2. If you have probable cause for an ECO, you follow Title 37.2. You may have both problems at once, but you do not relabel an arrest as an ECO to avoid a magistrate on the criminal charge, and you do not relabel an ECO as an arrest to skip the mental-health criteria.",
      codes("Va. Code §§ 37.2-808 and 19.2-81", "37.2-808", ["19.2-81"]),
    ),
  ],
  questions: [
    question(
      "emergency-custody-q1",
      "A family member tells a magistrate that an adult relative has a mental illness, has just tried to cause serious physical harm to himself, needs hospitalization, and will not volunteer for treatment. The magistrate has probable cause of those facts. What can the magistrate issue under current § 37.2-808?",
      [
        "Nothing. Only a circuit-court judge can ever issue an emergency custody order.",
        "An emergency custody order, on the sworn petition of a responsible person, when the statutory probable-cause criteria are met.",
        "A felony warrant for abduction.",
        "A search warrant for the family’s house, automatically.",
      ],
      1,
      "A magistrate may issue an ECO on a responsible person’s sworn petition, on a treating physician’s petition, or on the magistrate’s own motion, when the probable-cause criteria in the current section are met. This is not a criminal warrant and it is not limited to judges only.",
      code("37.2-808"),
    ),
    question(
      "emergency-custody-q2",
      "You have just served a valid ECO. What is the immediate purpose of the custody?",
      [
        "To punish the person for a crime.",
        "To transport the person to a convenient location for an evaluation of whether the criteria for temporary detention under § 37.2-809 are met.",
        "To hold the person in jail until a grand jury meets.",
        "To skip the evaluation and go straight to a long-term commitment.",
      ],
      1,
      "The ECO is for evaluation toward a possible TDO, by a CSB-designated person or a certified evaluator. It is not a jail sentence and it is not the TDO itself.",
      codes("Va. Code §§ 37.2-808 and 37.2-809", "37.2-808", ["37.2-809"]),
    ),
    question(
      "emergency-custody-q3",
      "A classmate says you should “just ECO” a shoplifting suspect so you can skip the magistrate on the theft. What is wrong with that?",
      [
        "Nothing. An ECO replaces every criminal process.",
        "An ECO is a civil mental-health order with its own criteria. A crime still follows Title 19.2. You do not use one statute to dodge the other.",
        "Shoplifting can only be charged as aggravated murder.",
        "Magistrates cannot issue either order.",
      ],
      1,
      "Title 37.2 and Title 19.2 are different authorities. If the mental-health criteria are also truly present, that is a separate, lawful path. It is not a shortcut around a warrantless-arrest or warrant decision on the theft.",
      codes("Va. Code §§ 37.2-808 and 19.2-81", "37.2-808", ["19.2-81"]),
    ),
    question(
      "emergency-custody-q4",
      "Why does the app tell you to open the current LIS text of §§ 37.2-808 and 37.2-809, not a memorized time limit from an old handout?",
      [
        "Because LIS currently publishes more than one version of these sections, with different effective dates, including a version that expires July 1, 2027.",
        "Because the sections were repealed and no longer exist.",
        "Because emergency custody is only in the U.S. Constitution, not the Code.",
        "Because magistrates are no longer allowed to issue these orders.",
      ],
      0,
      "LIS itself flags multiple versions and effective dates. Recruits should charge and execute from the text in force on the date of the order, not from a retired timeline in a study note. The criteria in this unit are from the version checked on December 3, 2026, and they still have to be rechecked.",
      codes("Va. Code §§ 37.2-808 and 37.2-809", "37.2-808", ["37.2-809"]),
    ),
  ],
};
