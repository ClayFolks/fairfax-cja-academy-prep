import { card, code, codes, question } from "../cite.ts";
import type { Unit } from "../types.ts";

export const substancesUnit: Unit = {
  id: "controlled-substances",
  number: 20,
  title: "Controlled substances",
  summary: "Possession and distribution of controlled substances, and the current marijuana limits in Title 4.1.",
  topic: "Controlled substances",
  free: false,
  cards: [
    card(
      "controlled-substances-c1",
      "What does § 18.2-250 punish?",
      "It is unlawful to possess a controlled substance except as authorized in the Drug Control Act. The grade follows the schedule: a Schedule I or II substance is generally a Class 5 felony (with a listed cannabimimetic-agent exception). Schedules III through VI step down through misdemeanor classes. Open the current subsections for the schedule that is in your case. Do not charge marijuana under the repealed § 18.2-250.1.",
      code("18.2-250"),
    ),
    card(
      "controlled-substances-c2",
      "What does current § 18.2-248 forbid?",
      "The version effective until July 1, 2027 makes it unlawful, except as authorized in the Drug Control Act, to manufacture, sell, give, distribute, or possess with intent to manufacture, sell, give, or distribute a controlled substance or an imitation controlled substance. The penalty tables are long and quantity-specific. Open the current section, and do not use a post-July 1, 2027 version as if it were already in force.",
      code("18.2-248"),
    ),
    card(
      "controlled-substances-c3",
      "How much marijuana may a person 21 or older possess in public under § 4.1-1100?",
      "A person 21 or older may lawfully possess on his person or in any public place not more than two ounces of marijuana, or an equivalent amount of marijuana product set by Board regulation. Possessing more than that amount, but not enough to hit the higher criminal tiers, is generally a civil penalty of no more than $25, except as the same section otherwise provides.",
      code("4.1-1100"),
    ),
    card(
      "controlled-substances-c4",
      "When does public marijuana possession become a crime for an adult?",
      "Except for possession in a residence or by a licensee in the course of marijuana-establishment duties, more than four ounces but not more than one pound on the person or in a public place is a Class 3 misdemeanor, and a second or subsequent offense is a Class 2 misdemeanor. More than one pound is a felony punishable by one to 10 years and a fine of not more than $250,000, or both. Stay inside § 4.1-1100. The old simple-possession statute, § 18.2-250.1, is repealed.",
      code("4.1-1100"),
    ),
    card(
      "controlled-substances-c5",
      "What is the school-property drug rule in current § 18.2-255.2?",
      "The version effective until July 1, 2027 makes it unlawful to manufacture, sell, or distribute, or to possess with intent to sell, give, or distribute, a controlled substance, an imitation controlled substance, or marijuana upon listed properties, including a school or a clearly marked licensed child day center, public property or property open to public use within 1,000 feet of that property, a school bus, and other listed places. Open the current list and the penalty subsection. Do not treat every possession of two ounces of marijuana by a 21-year-old as this felony enhancement.",
      code("18.2-255.2"),
    ),
    card(
      "controlled-substances-c6",
      "How do you tell possession from possession with intent?",
      "Section 18.2-250 is simple possession. Section 18.2-248 is manufacturing, selling, giving, distributing, or possessing with that intent. Intent can be proved by facts, not by a hunch: quantity, packaging, scales, a price list, or an exchange of money. For an imitation controlled substance, the current § 18.2-248(B) lets the court consider whether a distribution included a demand for money or property, and whether the amount was substantially greater than a reasonable estimate of the market value of the finished form. Open both sections before you up-charge.",
      codes("Va. Code §§ 18.2-248 and 18.2-250", "18.2-248", ["18.2-250"]),
    ),
  ],
  questions: [
    question(
      "controlled-substances-q1",
      "A 22-year-old is walking on a sidewalk with one ounce of marijuana and no other drugs. Which source is the right starting point?",
      [
        "Repealed § 18.2-250.1, because all marijuana possession is still a Title 18.2 crime.",
        "Section 4.1-1100, which currently allows a person 21 or older to possess not more than two ounces on the person or in a public place.",
        "Section 18.2-248, automatic distribution, because any public possession is sale.",
        "Section 18.2-31, aggravated murder.",
      ],
      1,
      "Title 4.1 now has the adult public-possession rule: not more than two ounces is lawful for a person 21 or older. Section 18.2-250.1 is repealed. Distribution still lives in other statutes, but one ounce on a sidewalk, standing alone, is not a distribution case.",
      code("4.1-1100"),
    ),
    question(
      "controlled-substances-q2",
      "A 30-year-old is stopped in a park with six ounces of marijuana, not in a residence and not as a licensee. What does § 4.1-1100(C) say?",
      [
        "A lawful amount, because any amount under a pound is legal.",
        "Only the $25 civil penalty, with no criminal grade.",
        "A Class 3 misdemeanor for more than four ounces but not more than one pound, or a Class 2 misdemeanor on a second or subsequent offense.",
        "A Class 5 felony under § 18.2-250.",
      ],
      2,
      "Six ounces is more than four ounces and not more than one pound, so subsection C(i) is a Class 3 misdemeanor, or Class 2 on a later offense. The $25 civil penalty is for amounts over the two-ounce lawful cap that do not reach this criminal tier. Section 18.2-250 is controlled substances, not this marijuana quantity rule.",
      code("4.1-1100"),
    ),
    question(
      "controlled-substances-q3",
      "A person, not an inmate, possesses a Schedule II tablet with no prescription and no other facts of sale. What is the usual grade under § 18.2-250?",
      [
        "A Class 5 felony, which is the general Schedule I or II possession grade. Confirm any listed exception in the current subsection.",
        "A Class 4 misdemeanor, the same as Schedule VI.",
        "Always a mandatory life sentence.",
        "No crime, because only sale is illegal.",
      ],
      0,
      "Schedule I or II possession is generally a Class 5 felony. The section then steps down for later schedules, and it has a listed cannabimimetic-agent exception. Open the subsection that matches the schedule actually in the lab report.",
      code("18.2-250"),
    ),
    question(
      "controlled-substances-q4",
      "You have a sale of a controlled substance, not marijuana, in a quantity that looks like distribution. Which statute is written for manufacture, sale, gift, distribution, or possession with that intent?",
      [
        "Section 18.2-250 only.",
        "Section 4.1-1100 only.",
        "Current § 18.2-248, which is still in force until July 1, 2027, with penalty tables you must open before charging.",
        "Section 18.2-119, trespass.",
      ],
      2,
      "Section 18.2-248 is the distribution and possession-with-intent statute. LIS currently carries a version effective until July 1, 2027, and a later version. Charge from the version that is in force on the date of the offense. Section 18.2-250 is simple possession.",
      code("18.2-248"),
    ),
    question(
      "controlled-substances-q5",
      "A classmate says any marijuana on school grounds is automatically a § 18.2-255.2 case, even a lawful two-ounce personal possession by a 21-year-old visitor with no intent to sell. What is the careful reading?",
      [
        "Section 18.2-255.2, in the version now in force, targets manufacture, sale, or distribution, or possession with intent to sell, give, or distribute, on the listed properties. It is not a substitute for the Title 4.1 possession limits. Open the current list and elements.",
        "Every milligram of marijuana on a sidewalk near a school is that felony, with no intent required.",
        "The section was repealed and cannot be charged.",
        "School property is exempt from all drug laws.",
      ],
      0,
      "The current § 18.2-255.2 is an intent-to-distribute and distribution statute on listed properties, including a 1,000-foot zone and school buses. It is not a simple-possession rule. Simple adult possession is in Title 4.1. Read the elements before you enhance a charge.",
      code("18.2-255.2"),
    ),
  ],
};
