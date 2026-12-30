import { card, code, codes, question } from "../cite.ts";
import type { Unit } from "../types.ts";

export const firearmsUnit: Unit = {
  id: "firearms",
  number: 19,
  title: "Firearms and weapons",
  summary: "Brandishing, concealed weapons, school property, possession by prohibited persons, and use of a firearm in a felony.",
  topic: "Weapons and firearms",
  free: false,
  cards: [
    card(
      "firearms-c1",
      "What is brandishing under § 18.2-282?",
      "It is unlawful to point, hold, or brandish a firearm, an air or gas-operated weapon, or an object similar in appearance, whether it can be fired or not, in a manner that reasonably induces fear in another, or to hold such a weapon in a public place in a manner that reasonably induces fear of being shot or injured. Excusable or justifiable self-defense is carved out. It is a Class 1 misdemeanor, or a Class 6 felony if it happens on school property or on public property within 1,000 feet of that school property.",
      code("18.2-282"),
    ),
    card(
      "firearms-c2",
      "What is the baseline concealed-weapon rule?",
      "Section 18.2-308(A) makes it a Class 1 misdemeanor to carry about the person, hidden from common observation, a listed weapon, including a pistol or revolver and the other listed knives and instruments. A second conviction is a Class 6 felony; a third or subsequent is a Class 5 felony. A valid concealed-handgun permit is an affirmative defense to the handgun clause. The section does not apply while a person is in his own place of abode or its curtilage, and it has a long list of other exceptions. Open the current list.",
      code("18.2-308"),
    ),
    card(
      "firearms-c3",
      "What does § 18.2-308.2 forbid a convicted felon to do?",
      "It is a Class 6 felony for a convicted felon — and for certain people with listed juvenile adjudications — to knowingly and intentionally possess or transport a firearm or ammunition, a stun weapon, or explosive material, or to carry a concealed weapon of the § 18.2-308(A) type. A prior violent felony as defined in § 17.1-805 brings a five-year mandatory minimum when the person possesses or transports a firearm. There is a narrow stun-weapon exception in the residence or curtilage. Open the section for the juvenile clauses and the restoration process.",
      code("18.2-308.2"),
    ),
    card(
      "firearms-c4",
      "What is the use or display of a firearm in a felony?",
      "Section 18.2-53.1 makes it a separate felony to use or attempt to use a pistol, shotgun, rifle, or other firearm, or to display it in a threatening manner, while committing or attempting to commit the felonies listed in the section, including murder, rape, robbery, carjacking, burglary, and malicious wounding. A first conviction has a three-year mandatory minimum; a later one has a five-year mandatory minimum. The sentence runs consecutively with the primary felony.",
      code("18.2-53.1"),
    ),
    card(
      "firearms-c5",
      "What does § 18.2-308.1 cover on school property?",
      "Section 18.2-308.1 prohibits possession of a firearm, a stun weapon, or other listed weapons on school property. The grades and the exceptions are in the current section, including any law-enforcement and other listed exemptions. Open the section before you write a school-grounds weapons charge; do not recite an old exception from memory.",
      code("18.2-308.1"),
    ),
    card(
      "firearms-c6",
      "How do §§ 18.2-279 and 18.2-56.1 differ from brandishing?",
      "Section 18.2-279 punishes discharging a firearm or a missile within or at a building or dwelling house. Section 18.2-56.1 punishes reckless handling of firearms, including reckless handling while hunting. These are not the same as pointing a weapon to induce fear under § 18.2-282. Read the conduct: a shot into a house, a reckless handling, or a brandish may be three different statutes. Open each section for the current grade.",
      codes("Va. Code §§ 18.2-279 and 18.2-56.1", "18.2-279", ["18.2-56.1"]),
    ),
  ],
  questions: [
    question(
      "firearms-q1",
      "In a parking lot a person points a realistic replica pistol at a stranger, who is reasonably afraid. The replica cannot be fired. Is § 18.2-282 still in play?",
      [
        "No. The object must be capable of being fired.",
        "Yes. The statute covers a firearm, an air or gas-operated weapon, or an object similar in appearance, whether capable of being fired or not, pointed in a manner that reasonably induces fear.",
        "Only if the parking lot is school property.",
        "Only if the person has a prior felony.",
      ],
      1,
      "Section 18.2-282 expressly includes objects similar in appearance, whether they can be fired or not, when the manner reasonably induces fear. Capability of firing is not the element. Self-defense is a separate statutory carve-out.",
      code("18.2-282"),
    ),
    question(
      "firearms-q2",
      "A first-time violation of concealed carry under § 18.2-308(A) is what grade, before any exception or permit defense?",
      [
        "A Class 6 felony in every case.",
        "A traffic infraction.",
        "A Class 1 misdemeanor. A second conviction is a Class 6 felony; a third or subsequent is a Class 5 felony.",
        "No crime, because Virginia has no concealed-weapon statute.",
      ],
      2,
      "The baseline in subsection A is a Class 1 misdemeanor, then Class 6, then Class 5. A valid concealed-handgun permit is an affirmative defense to the handgun clause, and other exceptions, including the place of abode, still have to be read in the current section.",
      code("18.2-308"),
    ),
    question(
      "firearms-q3",
      "A person previously convicted of a Virginia felony is found with a loaded handgun in a backpack on a public street. What is the starting statute?",
      [
        "Section 18.2-308.2, a Class 6 felony for a felon to possess or transport a firearm, with a possible mandatory minimum if a prior violent felony applies.",
        "Section 18.2-282 only, because a backpack is brandishing.",
        "No crime, because a backpack is not “about his person.”",
        "A civil penalty under Title 4.1.",
      ],
      0,
      "Section 18.2-308.2 is the prohibited-person statute. It is a Class 6 felony, and a prior violent felony as defined in § 17.1-805 brings a five-year mandatory minimum for possessing or transporting a firearm. Brandishing is a different act.",
      code("18.2-308.2"),
    ),
    question(
      "firearms-q4",
      "A robber displays a rifle in a threatening manner while committing the robbery, then is also convicted of robbery. What does § 18.2-53.1 do to the firearm count?",
      [
        "It merges into the robbery and adds no separate time.",
        "It is a separate felony, with a mandatory minimum that runs consecutively with the robbery sentence.",
        "It is only a Class 4 misdemeanor.",
        "It applies only if the rifle is fired.",
      ],
      1,
      "Use or threatening display of a firearm while committing a listed felony is a separate and distinct felony. The mandatory minimum is three years on a first conviction and five years on a later one, and it runs consecutively with the primary felony. Firing the weapon is not required.",
      code("18.2-53.1"),
    ),
    question(
      "firearms-q5",
      "Brandishing on the athletic field of a public high school, including the grounds, is graded how under § 18.2-282?",
      [
        "It stays a Class 1 misdemeanor, the same as a street parking lot.",
        "It is a Class 6 felony when it occurs upon the school, including buildings and grounds, or upon public property within 1,000 feet of such school property.",
        "It is aggravated murder.",
        "School grounds are exempt from brandishing.",
      ],
      1,
      "The school enhancement is written into § 18.2-282: Class 6 felony on the listed school property or on public property within 1,000 feet of that school property. The baseline off school is a Class 1 misdemeanor.",
      code("18.2-282"),
    ),
  ],
};
