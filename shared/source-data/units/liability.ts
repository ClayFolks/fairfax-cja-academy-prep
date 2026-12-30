import { card, cite, code, question } from "../cite.ts";
import type { Unit } from "../types.ts";

const DCJS_LEGAL =
  "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues";

export const liabilityUnit: Unit = {
  id: "liability-civil-rights",
  number: 32,
  title: "Liability, false arrest, civil rights, and limitations",
  summary: "Civil and criminal exposure for unlawful arrests and searches, federal civil-rights laws, and time limits for prosecution.",
  topic: "Liability and procedure",
  free: false,
  cards: [
    card(
      "liability-civil-rights-c1",
      "What is false arrest?",
      "False arrest is an arrest made without legal authority, such as an arrest without probable cause or without a valid warrant where one was required. It can lead to civil liability and, if the person is held, a false imprisonment claim. If you learn the wrong person was arrested, release the person promptly and document what happened.",
      cite("DCJS law-enforcement legal outcomes (liability: false arrest)", DCJS_LEGAL),
    ),
    card(
      "liability-civil-rights-c2",
      "What does Virginia law say about searching without a warrant?",
      "Section 19.2-59 says no officer shall search any place, thing, or person except under a warrant issued by a proper officer, and an officer who searches otherwise is guilty of malfeasance in office and liable to the person harmed for compensatory and punitive damages. A second offense means forfeiting the office. Recognized exceptions to the warrant requirement come from the courts, so know which exception you are relying on.",
      code("19.2-59"),
    ),
    card(
      "liability-civil-rights-c3",
      "What is 42 U.S.C. § 1983?",
      "It is the federal civil statute that lets a person sue someone who, acting under color of state law, deprives him of a federal constitutional or legal right. Officers can be sued under it for unlawful searches, arrests, or excessive force.",
      cite("42 U.S.C. § 1983; DCJS law-enforcement legal outcomes (liability)", DCJS_LEGAL),
    ),
    card(
      "liability-civil-rights-c4",
      "What are 18 U.S.C. §§ 241 and 242?",
      "They are federal criminal civil-rights laws. Section 242 punishes a person who, acting under color of law, willfully deprives someone of constitutional rights. Section 241 punishes conspiracies to injure or intimidate a person in exercising federal rights. The training standards list all three federal cites: 18 U.S.C. §§ 241 and 242, and 42 U.S.C. § 1983.",
      cite("18 U.S.C. §§ 241 and 242; DCJS law-enforcement legal outcomes (liability)", DCJS_LEGAL),
    ),
    card(
      "liability-civil-rights-c5",
      "What is the basic statute of limitations for a misdemeanor in Virginia?",
      "Section 19.2-8 says a prosecution for a misdemeanor generally must be commenced within one year after there was cause for it. There are exceptions, such as petit larceny, which may be commenced within five years. Felonies generally have no statute of limitations in Virginia. Check the section for the specific offense.",
      code("19.2-8"),
    ),
    card(
      "liability-civil-rights-c6",
      "How do you reduce liability risk on a call?",
      "Know the elements and the legal basis before you act, follow the Constitution and the Code, use only reasonable force, give required warnings, treat people with respect, intervene when required, and document the facts, including injuries and the reasons for your actions. Good records protect both the case and the officer.",
      cite("DCJS law-enforcement legal outcomes (liability)", DCJS_LEGAL),
    ),
  ],
  questions: [
    question(
      "liability-civil-rights-q1",
      "An officer arrests a person for a misdemeanor with no probable cause and no warrant. What is the main legal risk?",
      [
        "None, because officers cannot be sued.",
        "A false arrest claim, and possible civil-rights liability.",
        "Only a traffic infraction.",
        "Only a contempt charge against the arrestee.",
      ],
      1,
      "An arrest without legal authority can be a false arrest and can support a civil-rights claim.",
      cite("DCJS law-enforcement legal outcomes (liability: false arrest)", DCJS_LEGAL),
    ),
    question(
      "liability-civil-rights-q2",
      "Under § 19.2-59, what can happen to an officer who searches a person or place without a warrant and without a lawful basis?",
      [
        "Nothing, because the section applies only to private citizens.",
        "The officer can be guilty of malfeasance in office and liable for compensatory and punitive damages.",
        "The officer automatically receives a promotion.",
        "Only a warning from the magistrate.",
      ],
      1,
      "Section 19.2-59 provides for malfeasance and damages, and forfeiture of office for a second offense.",
      code("19.2-59"),
    ),
    question(
      "liability-civil-rights-q3",
      "Which federal law is the civil lawsuit statute for deprivation of rights under color of state law?",
      [
        "42 U.S.C. § 1983.",
        "Va. Code § 18.2-57.",
        "18 U.S.C. § 242.",
        "The Fourth Amendment itself.",
      ],
      0,
      "Section 1983 is the civil action. Sections 241 and 242 are federal criminal civil-rights statutes.",
      cite("42 U.S.C. § 1983", DCJS_LEGAL),
    ),
    question(
      "liability-civil-rights-q4",
      "Which federal statute is the criminal law for willfully depriving a person of rights while acting under color of law?",
      [
        "42 U.S.C. § 1983.",
        "18 U.S.C. § 242.",
        "Va. Code § 19.2-59.",
        "Va. Code § 19.2-8.",
      ],
      1,
      "18 U.S.C. § 242 is criminal. 42 U.S.C. § 1983 is civil.",
      cite("18 U.S.C. § 242", DCJS_LEGAL),
    ),
    question(
      "liability-civil-rights-q5",
      "As a general rule under § 19.2-8, within what time must a misdemeanor prosecution be commenced?",
      [
        "One year, with listed exceptions such as five years for petit larceny.",
        "Thirty days.",
        "Ten years.",
        "There is never a limit for misdemeanors.",
      ],
      0,
      "The general misdemeanor limit is one year, and the section lists exceptions.",
      code("19.2-8"),
    ),
  ],
};
