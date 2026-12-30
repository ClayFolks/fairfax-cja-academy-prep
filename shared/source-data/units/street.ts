import { card, code, codes, question } from "../cite.ts";
import type { Unit } from "../types.ts";

export const streetUnit: Unit = {
  id: "trespass-disorderly",
  number: 23,
  title: "Trespass, disorderly conduct, and stalking",
  summary: "Forbidden-entry trespass, the residual disorderly-conduct statute, stalking, and protective-order violations.",
  topic: "Trespass, disorderly conduct, and stalking",
  free: false,
  cards: [
    card(
      "trespass-disorderly-c1",
      "What is trespass after being forbidden?",
      "Section 18.2-119 makes it a Class 1 misdemeanor to go upon or remain upon the lands, buildings, or premises of another, or any portion of them, after having been forbidden to do so, orally or in writing, by the owner, lessee, custodian, or agent, or by a posted sign that can reasonably be seen, or after being prohibited by a listed court protective or custody order that has been served. Authority of law is a defense built into the opening words.",
      code("18.2-119"),
    ),
    card(
      "trespass-disorderly-c2",
      "What is § 18.2-121 for?",
      "It punishes entering the property of another for the purpose of damaging it, or for other listed purposes in the current section. It is not a substitute for ordinary “you were told not to come back” trespass under § 18.2-119. Open § 18.2-121 for the current purposes and grades, including any hate-crime enhancement that the section itself states.",
      code("18.2-121"),
    ),
    card(
      "trespass-disorderly-c3",
      "What is disorderly conduct, and what does it not include?",
      "Section 18.2-415 is a Class 1 misdemeanor, with a cap that the punishment shall not exceed a Class 1 misdemeanor. It requires intent to cause public inconvenience, annoyance, or alarm, or recklessly creating a risk of that, plus one of the listed public-place, funeral, meeting, or school disruptions, including a direct tendency to cause acts of violence. Subsection B says the prohibited conduct does not include the utterance or display of any words, or conduct otherwise made punishable under Title 18.2. If you have an assault, a threat, or another specific crime, charge that instead.",
      code("18.2-415"),
    ),
    card(
      "trespass-disorderly-c4",
      "What is stalking under § 18.2-60.3?",
      "A person who, on more than one occasion, engages in conduct, in person or by other means including mail, telephone, or electronic communication, directed at another person, with the intent to place that person in reasonable fear of death, criminal sexual assault, or bodily injury, or when the person knows or reasonably should know the conduct places the other person in that fear, as to the other person or a family or household member, is guilty of a Class 1 misdemeanor. A second offense within five years is a Class 6 felony. Law-enforcement officers and certain registered private investigators acting in the course of duty are carved out.",
      code("18.2-60.3"),
    ),
    card(
      "trespass-disorderly-c5",
      "What is a protective-order violation under § 18.2-60.4?",
      "Violating a protective order issued under § 19.2-152.8, 19.2-152.9, or 19.2-152.10 is a Class 1 misdemeanor, and a conviction bars a finding of contempt for the same act. Later offenses, and violations while knowingly armed with a firearm or other deadly weapon, have enhanced grades and mandatory minimums in the current subsections. Family-abuse orders under Title 16.1 have their own parallel paths. Open the section that matches the order you are holding.",
      codes("Va. Code §§ 18.2-60.4 and 19.2-152.8", "18.2-60.4", ["19.2-152.8"]),
    ),
    card(
      "trespass-disorderly-c6",
      "How does property damage under § 18.2-137 fit?",
      "Unlawful destruction, defacing, damage, or removal of another’s property, without intent to steal, is a Class 3 misdemeanor in subsection A, with a possible dismissal if the owner is fully paid and files the required affidavit. If the person is not the owner and acts intentionally, subsection B is a Class 1 misdemeanor when the value or damage is less than $1,000, and a Class 6 felony at $1,000 or more. Value can be shown by fair-market repair cost or replacement value.",
      code("18.2-137"),
    ),
  ],
  questions: [
    question(
      "trespass-disorderly-q1",
      "A store manager tells a person, out loud, to leave and not come back. An hour later the person walks back in and stays. What is the baseline charge under § 18.2-119?",
      [
        "A Class 1 misdemeanor: going or remaining on the premises after being forbidden, orally or in writing.",
        "No crime, because the warning was not in writing.",
        "Burglary, because the person came back later.",
        "A civil expulsion only, never a crime.",
      ],
      0,
      "Oral warning is enough under § 18.2-119. Writing and posted signs are alternative ways of forbidding, not the only way. Burglary needs a breaking-and-entering intent that this fact pattern does not supply.",
      code("18.2-119"),
    ),
    question(
      "trespass-disorderly-q2",
      "A person on a public sidewalk shouts ugly words at a passerby. There is no other crime and no conduct with a direct tendency to cause acts of violence. Can you fill the gap with disorderly conduct?",
      [
        "Yes. Any rude word in public is disorderly conduct.",
        "No. Section 18.2-415(B) says the prohibited conduct does not include the utterance or display of any words, or conduct otherwise made punishable under Title 18.2.",
        "Yes, but only if the words mention an officer.",
        "Disorderly conduct is a felony, so the words do not matter.",
      ],
      1,
      "Subsection B is the limit that keeps disorderly conduct from becoming a speech offense or a catch-all for conduct that already has its own crime. You need the intent or reckless-risk element and one of the listed disruptions, and you cannot use the section to punish bare words.",
      code("18.2-415"),
    ),
    question(
      "trespass-disorderly-q3",
      "Over two weeks a person repeatedly follows and messages another person, and knows or reasonably should know that the conduct places that person in reasonable fear of bodily injury. What is the first-offense grade under § 18.2-60.3?",
      [
        "A Class 1 misdemeanor. A second offense within five years is a Class 6 felony.",
        "A Class 2 felony in every case.",
        "No crime unless a protective order already exists.",
        "Only a civil peace bond, never a crime.",
      ],
      0,
      "Stalking is “on more than one occasion,” plus the fear element, and a first offense is a Class 1 misdemeanor. A second within five years is a Class 6 felony. A protective order is a separate tool, not an element of the first stalking charge.",
      code("18.2-60.3"),
    ),
    question(
      "trespass-disorderly-q4",
      "A person served with a § 19.2-152.8 emergency protective order goes back to the protected address in violation of the order, unarmed, first offense. What is the baseline under § 18.2-60.4?",
      [
        "No crime, because emergency orders cannot be enforced criminally.",
        "A Class 1 misdemeanor, and a conviction bars a finding of contempt for the same act.",
        "A Class 6 felony in every first-offense, unarmed case.",
        "Only a traffic infraction.",
      ],
      1,
      "Subsection A makes a violation of a § 19.2-152.8, 19.2-152.9, or 19.2-152.10 order a Class 1 misdemeanor, and the conviction bars contempt for the same act. Enhancements for later offenses, violence, and weapons are in the later subsections. Read those before you announce a felony.",
      code("18.2-60.4"),
    ),
    question(
      "trespass-disorderly-q5",
      "Someone who is not the owner intentionally smashes a store window. The fair-market repair cost is $1,200. There is no intent to steal. What is the grade under § 18.2-137(B)?",
      [
        "A Class 3 misdemeanor only, because there was no intent to steal.",
        "A Class 6 felony, because the person is not the owner, the injury was intentional, and the damage is $1,000 or more.",
        "Grand larceny, because $1,200 is more than $1,000.",
        "No crime if the owner later gets paid.",
      ],
      1,
      "Subsection B, for an intentional injury by a non-owner, is a Class 1 misdemeanor under $1,000 and a Class 6 felony at $1,000 or more. Subsection A’s Class 3 and the optional dismissal-after-payment rule are a different mental state and a different subsection. Larceny needs an intent to steal, which this question takes off the table.",
      code("18.2-137"),
    ),
  ],
};
