import { card, cite, code, codes, question } from "../cite.ts";
import type { Unit } from "../types.ts";

const DCJS_PATROL =
  "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/patrol";
const DCJS_COMM =
  "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/communication";

export const crisisUnit: Unit = {
  id: "crisis-intervention",
  number: 33,
  title: "Crisis intervention and communicating with people in crisis",
  summary: "Recognizing a mental-health crisis, de-escalation, when emergency custody applies, and the MARCUS Alert framework.",
  topic: "Patrol and crisis response",
  free: false,
  cards: [
    card(
      "crisis-intervention-c1",
      "What should you look for when you meet a person who may be in crisis?",
      "The training standards point to: disorders commonly behind abnormal behavior; abnormal behavior and physical signs; the risk of harm to the officer or others; useful sources of information, such as family and witnesses; and the importance of getting help for a person in emotional crisis. The standards also note that substance abuse is treated as a mental illness by statute, and that dementia or Alzheimer’s can affect behavior without necessarily calling for emergency custody.",
      cite("DCJS law-enforcement patrol outcomes (4.49)", DCJS_PATROL),
    ),
    card(
      "crisis-intervention-c2",
      "What communication helps de-escalate a tense encounter?",
      "Show professional respect, identify yourself, and explain why you are there. Use empathy to understand the conflict. Ask for compliance with a lawful order, explain the reason, and tell the person the options: the positive outcome of complying or the consequences of refusing. Non-verbal cues matter too: stance, facial expression, eye contact, personal space, and movement. Keep officer safety through time, distance, and cover.",
      cite("DCJS law-enforcement communication outcomes (de-escalation)", DCJS_COMM),
    ),
    card(
      "crisis-intervention-c3",
      "What are the basic criteria for an adult emergency custody order?",
      "Under § 37.2-808, as summarized in the standards: the person has a mental illness; there is a substantial likelihood that, because of it, the person will in the near future cause serious physical harm to himself or others, or suffer serious harm from being unable to protect himself or meet basic needs; the person needs hospitalization or treatment; and the person is unwilling or unable to volunteer for it. Always open the current LIS text, because these sections have had more than one version.",
      code("37.2-808"),
    ),
    card(
      "crisis-intervention-c4",
      "What if the legal requirements for emergency custody are not met?",
      "The standards say to advise family and friends how to seek an emergency custody order themselves. If the person is arrested on a criminal charge but does not meet the mental-health criteria, pass on any statements or behavior you observed to the booking or intake officer.",
      cite("DCJS law-enforcement patrol outcomes (4.49)", DCJS_PATROL),
    ),
    card(
      "crisis-intervention-c5",
      "Are juvenile emergency custody rules the same as adult rules?",
      "No. Juvenile emergency custody and temporary detention are governed by § 16.1-340 and § 16.1-340.1, and the standards list different criteria for minors. The local community services board evaluates the person, and an evaluation must be completed before a temporary detention order is sought. An ECO is not a prerequisite for a TDO.",
      codes("Va. Code §§ 16.1-340 and 16.1-340.1", "16.1-340", ["16.1-340.1"]),
    ),
    card(
      "crisis-intervention-c6",
      "What is the MARCUS Alert system?",
      "MARCUS stands for Mental Health Awareness Response and Community Understanding Services. The standards describe it as a framework for a statewide crisis response. It is not an alert like an Amber Alert; it requires law enforcement to adopt added resources for mental-health calls, including joint protocols with community services boards, fire and EMS, and other partners, such as a crisis clinician meeting officers on scene.",
      cite("DCJS law-enforcement patrol outcomes (4.49, MARCUS Alert)", DCJS_PATROL),
    ),
  ],
  questions: [
    question(
      "crisis-intervention-q1",
      "You respond to a call about a man shouting in the street. Which step fits the de-escalation guidance best?",
      [
        "Shout louder than he does so he knows you are in charge.",
        "Identify yourself, explain why you are there, use a calm tone, and respect personal space while keeping safe distance.",
        "Refuse to speak and wait for him to leave.",
        "Immediately use force without speaking.",
      ],
      1,
      "Calm, respectful communication, clear identification, and attention to non-verbal cues help de-escalate while keeping safety.",
      cite("DCJS law-enforcement communication outcomes (de-escalation)", DCJS_COMM),
    ),
    question(
      "crisis-intervention-q2",
      "Which is part of the adult emergency custody criteria summarized from § 37.2-808?",
      [
        "The person was rude to a neighbor.",
        "A substantial likelihood that, because of mental illness, the person will in the near future cause serious physical harm to himself or others, or suffer serious harm from being unable to care for himself.",
        "The person has no identification.",
        "The person asked for a ride.",
      ],
      1,
      "The criteria focus on mental illness plus a substantial likelihood of serious harm and the need for treatment the person will not or cannot accept voluntarily.",
      code("37.2-808"),
    ),
    question(
      "crisis-intervention-q3",
      "A family asks for help, but the person does not meet the legal criteria for emergency custody and no crime occurred. What do the standards suggest?",
      [
        "Take the person into custody anyway.",
        "Advise the family how they can seek an emergency custody order themselves.",
        "Arrest the family for calling.",
        "Ignore the call and leave without speaking.",
      ],
      1,
      "When the criteria are not met, officers can explain to family and friends how to petition on their own.",
      cite("DCJS law-enforcement patrol outcomes (4.49)", DCJS_PATROL),
    ),
    question(
      "crisis-intervention-q4",
      "Which sections govern emergency custody and temporary detention for juveniles?",
      [
        "§ 37.2-808 and § 37.2-809 only.",
        "§ 16.1-340 and § 16.1-340.1.",
        "§ 18.2-266.",
        "§ 46.2-300.",
      ],
      1,
      "Juvenile emergency custody and temporary detention are in Title 16.1.",
      codes("Va. Code §§ 16.1-340 and 16.1-340.1", "16.1-340", ["16.1-340.1"]),
    ),
    question(
      "crisis-intervention-q5",
      "What best describes the MARCUS Alert system?",
      [
        "A broadcast alert like an Amber Alert for missing children.",
        "A framework for statewide crisis response that calls for added resources and joint protocols for mental-health calls.",
        "A traffic-signal system.",
        "A warrant database.",
      ],
      1,
      "MARCUS Alert is a crisis-response framework, not a public broadcast alert.",
      cite("DCJS law-enforcement patrol outcomes (4.49, MARCUS Alert)", DCJS_PATROL),
    ),
  ],
};
