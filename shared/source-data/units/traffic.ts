import { card, code, codes, question } from "../cite.ts";
import type { Unit } from "../types.ts";

export const trafficUnit: Unit = {
  id: "traffic-essentials",
  number: 24,
  title: "Traffic essentials",
  summary: "Reckless driving, eluding, crash duties, and driving while suspended, from Title 46.2.",
  topic: "Motor vehicle law",
  free: false,
  cards: [
    card(
      "traffic-essentials-c1",
      "What is the general reckless-driving rule?",
      "Section 46.2-852 says that, irrespective of the maximum speeds permitted by law, any person who drives a vehicle on any highway recklessly, or at a speed or in a manner so as to endanger the life, limb, or property of any person, is guilty of reckless driving. Other sections in the same article list specific reckless-driving acts. This section is the general definition; open the current penalty section before you quote a class or a license consequence.",
      code("46.2-852"),
    ),
    card(
      "traffic-essentials-c2",
      "What is eluding under § 46.2-817?",
      "If a person has received a visible or audible signal from a law-enforcement officer to stop, and then drives in willful and wanton disregard of that signal, or attempts to escape or elude the officer on foot, in the vehicle, or by any other means, it is a Class 2 misdemeanor. If the person drives in willful and wanton disregard so as to interfere with or endanger the operation of the law-enforcement vehicle or endanger a person, it is a Class 6 felony. If an officer is killed as a direct and proximate result of a subsection B pursuit, it is a Class 4 felony. A reasonable belief that the pursuer was not an officer is an affirmative defense to A and B.",
      code("46.2-817"),
    ),
    card(
      "traffic-essentials-c3",
      "What must a driver do after a crash with injury, death, or damage to attended property?",
      "Section 46.2-894 requires an immediate stop as close to the scene as possible without obstructing traffic, a report of name, address, license number, and registration to law enforcement or to the injured person, the other driver or occupant, or the custodian of damaged property, and reasonable assistance to an injured person, including transport for medical care if it is apparent or requested. If the driver is prevented by injuries, the driver must comply as soon as reasonably possible.",
      code("46.2-894"),
    ),
    card(
      "traffic-essentials-c4",
      "What are the crash-duty grades?",
      "A violation of § 46.2-894 is a Class 5 felony if the accident results in injury or death of any person, or in more than $1,000 of damage to property. It is a Class 1 misdemeanor if the accident results in damage of $1,000 or less to property. The dollar line is about property damage; injury or death is already in the felony clause, without a dollar amount.",
      code("46.2-894"),
    ),
    card(
      "traffic-essentials-c5",
      "What does § 46.2-301 forbid?",
      "It is unlawful to drive after the driver’s license, learner’s permit, or privilege to drive has been suspended or revoked, or after the person has been directed not to drive, or forbidden to drive, as the current section states. The section also has impoundment rules and listed exceptions. Open the current text for the grade that matches the facts, and do not confuse this with a mere no-operator’s-license case under a different section.",
      code("46.2-301"),
    ),
    card(
      "traffic-essentials-c6",
      "Is a traffic infraction the same as a crime?",
      "Section 18.2-8 says offenses are felonies or misdemeanors, and that traffic infractions are violations of public order as defined in § 46.2-100 and are not deemed to be criminal in nature. Reckless driving, eluding, and the crash-duty felonies and misdemeanors in this unit are not “just infractions.” Read the statute you are charging. If it is an infraction, say so. If it is a misdemeanor or a felony, do not downgrade it in the report to make the stop sound lighter.",
      codes("Va. Code §§ 18.2-8 and 46.2-852", "18.2-8", ["46.2-852"]),
    ),
  ],
  questions: [
    question(
      "traffic-essentials-q1",
      "A driver, in the daytime, weaves through a crowded highway at a speed that endangers other people, even if the posted limit was not the main problem. Which general rule applies?",
      [
        "No violation, because the posted limit was not proved.",
        "Section 46.2-852: driving on a highway recklessly, or at a speed or in a manner so as to endanger life, limb, or property, is reckless driving, irrespective of the maximum speeds permitted by law.",
        "Only a traffic infraction, because Title 46.2 is never criminal.",
        "Eluding, even though no officer gave a signal to stop.",
      ],
      1,
      "The general reckless-driving rule does not depend on beating a posted maximum. Endangering life, limb, or property, or driving recklessly, is enough under § 46.2-852. Eluding needs a signal to stop. And § 18.2-8 does not turn every 46.2 offense into a non-criminal infraction.",
      code("46.2-852"),
    ),
    question(
      "traffic-essentials-q2",
      "An officer in a marked unit gives a visible and audible signal to stop. The driver hears and sees it, then speeds through an intersection in a way that endangers a pedestrian. What is the grade under § 46.2-817?",
      [
        "A Class 2 misdemeanor only, because no one was struck.",
        "A Class 6 felony under subsection B, because the driving was in willful and wanton disregard of the signal so as to endanger a person.",
        "A Class 4 felony automatically, even if no officer was killed.",
        "No crime, because the driver later stopped at home.",
      ],
      1,
      "Subsection A is the Class 2 misdemeanor eluding. Subsection B raises it to a Class 6 felony when the disregard interferes with or endangers the officer’s vehicle or endangers a person. Subsection C, the Class 4 felony, requires the officer’s death as a direct and proximate result of a subsection B pursuit.",
      code("46.2-817"),
    ),
    question(
      "traffic-essentials-q3",
      "A driver hits a parked, attended car, causes $1,800 in damage, and leaves without stopping or reporting. No one is hurt. What is the grade under § 46.2-894?",
      [
        "A Class 1 misdemeanor, because no one was injured.",
        "A Class 5 felony, because the accident resulted in more than $1,000 of damage to property.",
        "No duty to stop for attended property, only for injuries.",
        "A civil ticket for failing to exchange insurance, nothing more.",
      ],
      1,
      "The felony clause covers injury, death, or more than $1,000 in property damage. $1,800 in damage to attended property is in that clause even with no injury. The Class 1 misdemeanor is for property damage of $1,000 or less.",
      code("46.2-894"),
    ),
    question(
      "traffic-essentials-q4",
      "After a crash a driver is too badly hurt to walk over and exchange information at the scene. What does § 46.2-894 still require?",
      [
        "Nothing. Injury cancels every duty.",
        "As soon as reasonably possible, the driver must make the required report to the State Police or local law-enforcement agency and make a reasonable effort to locate the other person and provide the required identifying information.",
        "Only a report to an insurance company, never to the police.",
        "The passenger must be arrested instead.",
      ],
      1,
      "The statute itself provides for the driver who is prevented by injuries from complying at the scene: comply as soon as reasonably possible, report to law enforcement, and make a reasonable effort to locate the other person. It is not a total exemption.",
      code("46.2-894"),
    ),
    question(
      "traffic-essentials-q5",
      "A classmate says every Title 46.2 violation is a non-criminal traffic infraction under § 18.2-8. What is the accurate split?",
      [
        "That is right. Reckless driving and eluding are infractions.",
        "Section 18.2-8 says traffic infractions, as defined in § 46.2-100, are not deemed criminal. It does not convert reckless driving, eluding, or a felony crash-duty violation into infractions. Read the statute you are charging.",
        "Everything in Title 46.2 is a felony.",
        "Section 18.2-8 was repealed.",
      ],
      1,
      "Section 18.2-8 distinguishes felonies, misdemeanors, and traffic infractions. Infractions are a defined, non-criminal category. The offenses in this unit have their own criminal grades, or, as with § 46.2-852, a definition that you follow to the penalty section. Do not blur that line in a report.",
      code("18.2-8"),
    ),
  ],
};
