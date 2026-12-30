import { card, cite, question } from "../cite.ts";
import type { Unit } from "../types.ts";

export const edwardsUnit: Unit = {
  id: "edwards-invocation",
  number: 26,
  title: "Invoking counsel or silence: Edwards and after",
  summary: "What happens after a suspect asks for a lawyer or says he wants to stay silent, and when questioning may start again.",
  topic: "Interviews, Miranda, and invocation",
  free: false,
  cards: [
    card(
      "edwards-invocation-c1",
      "What is the Edwards rule?",
      "Once a suspect in custody clearly asks for a lawyer, interrogation must stop. It may not start again until a lawyer is present, unless the suspect himself starts further communication about the investigation. The request has to be clear enough that a reasonable officer would understand it as a request for counsel.",
      cite("Edwards v. Arizona, 451 U.S. 477 (1981)"),
    ),
    card(
      "edwards-invocation-c2",
      "Who can “reinitiate” after a request for counsel?",
      "The suspect. An officer who comes back later and asks, “Have you changed your mind?” is starting the questioning again, and that is not reinitiation by the suspect. If the suspect asks you a question about the investigation, write down his exact words, and get a fresh waiver before any interrogation.",
      cite("Edwards v. Arizona, 451 U.S. 477 (1981)"),
    ),
    card(
      "edwards-invocation-c3",
      "Does the Edwards rule last forever?",
      "No. Maryland v. Shatzer held that if there is a break in custody of at least 14 days, the Edwards protection ends, and officers may try to question the suspect again after fresh warnings. A suspect who is moved from the station to the general jail population and stays there is treated as having returned to normal life for this purpose.",
      cite("Maryland v. Shatzer, 559 U.S. 98 (2010)"),
    ),
    card(
      "edwards-invocation-c4",
      "If a suspect just stays silent, has he invoked the right to remain silent?",
      "Not by silence alone. Berghuis v. Thompkins held that a suspect who wants to invoke the right to remain silent must do so clearly. A suspect who understood the warnings and then answered questions after a long silence was found to have waived the right. Best practice is still to ask a short clarifying question when a statement is unclear, and to write down exactly what was said.",
      cite("Berghuis v. Thompkins, 560 U.S. 370 (2010)"),
    ),
    card(
      "edwards-invocation-c5",
      "Does a request for a lawyer also cover later questioning about a different crime?",
      "Yes. Arizona v. Roberson held that once a suspect asks for counsel, officers may not question him about a separate offense either, unless counsel is present or the suspect reinitiates. The request is not limited to the crime you first mentioned.",
      cite("Arizona v. Roberson, 486 U.S. 675 (1988)"),
    ),
    card(
      "edwards-invocation-c6",
      "Can a suspect ask for a lawyer before he is in custody?",
      "The Edwards protection is tied to custodial interrogation. A person who is not in custody and says “I want a lawyer” has not triggered Edwards, because Miranda itself applies only to custodial interrogation. Once he is in custody, though, treat any clear request for counsel seriously, stop questioning, and document it.",
      cite("Miranda v. Arizona, 384 U.S. 436 (1966); Edwards v. Arizona, 451 U.S. 477 (1981)"),
    ),
  ],
  questions: [
    question(
      "edwards-invocation-q1",
      "During custodial questioning, a suspect says, “I want a lawyer before I say anything else.” What do you do?",
      [
        "Keep asking questions until he signs the waiver form.",
        "Stop interrogation. Do not question him again unless a lawyer is present or he himself starts the conversation about the case.",
        "Tell him he can have a lawyer after he answers one more question.",
        "Move him to another room and have a different officer start over.",
      ],
      1,
      "A clear request for counsel ends interrogation. Switching officers or rooms does not reset it. Write down the exact words and the time.",
      cite("Edwards v. Arizona, 451 U.S. 477 (1981)"),
    ),
    question(
      "edwards-invocation-q2",
      "A suspect asked for a lawyer on Monday. On Tuesday, an officer who knows about the request goes to his cell and says, “Ready to talk now?” He then confesses. Is that confession the product of reinitiation by the suspect?",
      [
        "Yes, because a new day started.",
        "Yes, because he answered.",
        "No. The officer started the contact. Reinitiation has to come from the suspect.",
        "No, unless the suspect asked for a lawyer again that morning.",
      ],
      2,
      "Edwards puts the stop on police-initiated interrogation. The suspect answering a question the officer asked is not the suspect starting the conversation.",
      cite("Edwards v. Arizona, 451 U.S. 477 (1981)"),
    ),
    question(
      "edwards-invocation-q3",
      "A suspect invoked counsel, was released, and lived at home for three weeks. Officers then approach him at home and want to question him about the same case. What does Maryland v. Shatzer say?",
      [
        "Edwards bars all later questioning forever.",
        "After a break in custody of at least 14 days, officers may try to question him again after fresh Miranda warnings.",
        "They may question him only if he is re-arrested.",
        "They may question him only in front of a magistrate.",
      ],
      1,
      "Shatzer set a 14-day break-in-custody line. Fresh warnings and a valid waiver are still needed.",
      cite("Maryland v. Shatzer, 559 U.S. 98 (2010)"),
    ),
    question(
      "edwards-invocation-q4",
      "A suspect in custody is read his rights, says he understands them, and then sits silent for almost three hours. Near the end he answers “yes” to a question about the crime. Under Berghuis v. Thompkins, did his silence alone invoke the right to remain silent?",
      [
        "Yes. Any silence is an invocation.",
        "No. An invocation of the right to remain silent must be unambiguous; understanding the rights and then answering can be an implied waiver.",
        "Yes, unless he signed a waiver.",
        "No, because Miranda does not apply to long interviews.",
      ],
      1,
      "Thompkins requires a clear invocation. Document the warnings, his statement that he understood them, and the questions and answers that followed.",
      cite("Berghuis v. Thompkins, 560 U.S. 370 (2010)"),
    ),
    question(
      "edwards-invocation-q5",
      "A suspect in custody asks for a lawyer about a burglary. The next day, a detective from another unit questions him about an unrelated robbery, without a lawyer. What does Arizona v. Roberson say?",
      [
        "That is allowed, because it is a different crime.",
        "That is not allowed. After a request for counsel, police-initiated questioning about any offense is barred unless counsel is present or the suspect reinitiates.",
        "That is allowed if the detective did not know about the request.",
        "That is allowed if the suspect is an adult.",
      ],
      1,
      "Roberson extends Edwards to questioning about other offenses. Whether the second officer knew of the request does not cure it.",
      cite("Arizona v. Roberson, 486 U.S. 675 (1988)"),
    ),
  ],
};
