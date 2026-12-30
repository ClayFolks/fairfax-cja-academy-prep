import { card, cite, question } from "../cite.ts";
import type { Unit } from "../types.ts";

export const searchOfPersonsUnit: Unit = {
  id: "search-of-persons",
  number: 28,
  title: "Search of persons, search incident to arrest, and seizure",
  summary: "Frisk versus search, what a lawful custodial arrest lets you search, plain view, and what may be seized.",
  topic: "Search and seizure",
  free: false,
  cards: [
    card(
      "search-of-persons-c1",
      "How is a Terry frisk different from a search incident to arrest?",
      "A frisk is a limited pat-down of the outer clothing for weapons, allowed only when you reasonably suspect the person is armed and dangerous. A search incident to arrest comes after a lawful custodial arrest and is a full search of the person. Do not call a full search a frisk, and do not turn a frisk into a search for evidence.",
      cite("Terry v. Ohio, 392 U.S. 1 (1968); United States v. Robinson, 414 U.S. 218 (1973)"),
    ),
    card(
      "search-of-persons-c2",
      "What does United States v. Robinson allow?",
      "When an officer makes a lawful custodial arrest, he may search the person as an incident of that arrest. The authority comes from the lawful arrest itself; the officer does not need a separate reason to believe the person has a weapon or evidence. The search still has to be reasonable in the way it is carried out.",
      cite("United States v. Robinson, 414 U.S. 218 (1973)"),
    ),
    card(
      "search-of-persons-c3",
      "How far around the arrested person may a search incident to arrest reach?",
      "Chimel v. California limited the search to the arrestee’s person and the area within his immediate control, the area where he might grab a weapon or destroy evidence. It does not justify searching the whole house. Once the person is secured and can no longer reach the area, the reason for searching it is weaker, and you look for another lawful basis.",
      cite("Chimel v. California, 395 U.S. 752 (1969)"),
    ),
    card(
      "search-of-persons-c4",
      "What is the plain view doctrine?",
      "Horton v. California: if an officer is lawfully present and sees an item whose incriminating character is immediately apparent, and he has lawful access to it, he may seize it without a warrant. It does not let you move things around or open containers to find out what something is.",
      cite("Plain view doctrine, Horton v. California, 496 U.S. 128 (1990)"),
    ),
    card(
      "search-of-persons-c5",
      "What does the “plain feel” rule add during a frisk?",
      "Minnesota v. Dickerson: during a lawful frisk, if the officer feels an object whose identity as contraband is immediately apparent, he may seize it. If he has to squeeze, slide, or manipulate the object to figure out what it is, that further search is not allowed.",
      cite("Minnesota v. Dickerson, 508 U.S. 366 (1993)"),
    ),
    card(
      "search-of-persons-c6",
      "What does the exclusionary rule mean for evidence from an unlawful search?",
      "Mapp v. Ohio applied the exclusionary rule to the states: evidence obtained through a search or seizure that violates the Fourth Amendment can be kept out of the state criminal trial. Virginia also lets a person aggrieved by an unlawful search move to suppress the seized property under § 19.2-60. Getting the search right on the street is what protects the case.",
      cite("Mapp v. Ohio, 367 U.S. 643 (1961); Va. Code § 19.2-60", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-60/"),
    ),
  ],
  questions: [
    question(
      "search-of-persons-q1",
      "You lawfully arrest a person for a crime. May you search his pockets incident to that arrest without a separate belief that he has a weapon?",
      [
        "No. You may only pat the outer clothing.",
        "Yes. A lawful custodial arrest allows a search of the person incident to that arrest.",
        "No, unless he consents.",
        "Only if a magistrate approves it first.",
      ],
      1,
      "Robinson ties the search of the person to the lawful custodial arrest itself.",
      cite("United States v. Robinson, 414 U.S. 218 (1973)"),
    ),
    question(
      "search-of-persons-q2",
      "You arrest a man in his living room and handcuff him. You then search every room of the house for evidence. What is the problem under Chimel?",
      [
        "Nothing. An arrest allows a search of the whole house.",
        "A search incident to arrest reaches only the person and the area within his immediate control, not the whole house.",
        "The problem is only that he was handcuffed.",
        "Nothing, if the arrest was for a felony.",
      ],
      1,
      "Chimel limits the search incident to arrest to the person and the area he could reach. A search of the rest of the house needs its own warrant or exception.",
      cite("Chimel v. California, 395 U.S. 752 (1969)"),
    ),
    question(
      "search-of-persons-q3",
      "You are lawfully inside a home on a domestic call. On the kitchen table, in plain sight, you see a bag of what is immediately apparent to be drugs. What does plain view allow?",
      [
        "Nothing without a search warrant.",
        "You may seize it, because you are lawfully present, it is in plain view, and its incriminating character is immediately apparent.",
        "You may seize it only if the owner consents.",
        "You may seize it only after an arrest for drugs.",
      ],
      1,
      "Plain view requires lawful presence, lawful access, and an immediately apparent incriminating character.",
      cite("Horton v. California, 496 U.S. 128 (1990)"),
    ),
    question(
      "search-of-persons-q4",
      "During a lawful frisk you feel a small lump. You squeeze and roll it between your fingers until you decide it is drugs. What does Minnesota v. Dickerson say?",
      [
        "That is allowed, because the frisk was lawful.",
        "Manipulating the object to learn what it is goes beyond the frisk, so the seizure is not justified by plain feel.",
        "That is allowed if the person is nervous.",
        "That is allowed only at night.",
      ],
      1,
      "Plain feel works only when the contraband nature is immediately apparent by touch. Exploring the object is a further search.",
      cite("Minnesota v. Dickerson, 508 U.S. 366 (1993)"),
    ),
    question(
      "search-of-persons-q5",
      "Why does an unlawful search matter at trial in a Virginia court?",
      [
        "It does not. Evidence is always admitted.",
        "Mapp v. Ohio applied the exclusionary rule to the states, and § 19.2-60 lets the aggrieved person move to suppress seized property.",
        "Only federal courts can suppress evidence.",
        "It matters only if the defendant testifies.",
      ],
      1,
      "Evidence from an unconstitutional search can be suppressed. That is why the legal basis for every search must be clear and written down.",
      cite("Mapp v. Ohio, 367 U.S. 643 (1961); Va. Code § 19.2-60", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-60/"),
    ),
  ],
};
