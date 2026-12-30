import { cite } from "../cite.ts";
import type { StudyNote } from "../types.ts";

export const notesByUnit: Record<string, StudyNote[]> = {
  "civil-criminal": [
    {
      id: "civil-criminal-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What is a civil matter. A civil matter is a complaint about a private wrong, not a crime. Money, property lines, contracts, and many neighbor disputes live here. The person can ask the clerk of the general district court how to file, or talk to a lawyer. You do not give them legal advice, and you do not invent a charge to make the problem go away.",
        "What is a criminal matter. A criminal matter is a violation of a law or ordinance that can bring jail, a fine, or both. Your job is to match facts to elements. If an element is missing, you do not have that crime, even if someone is angry.",
        "Which titles do recruits actually open. Title 18.2 is crimes and punishments. Title 19.2 is criminal procedure: arrests, warrants, searches, bail. Title 16.1 is juveniles and family-abuse protective orders. Title 46.2 is motor vehicles. Start with the title, then the section. Do not charge from a headline.",
      ],
      citations: [
        cite("DCJS legal topic: civil and criminal matters (coverage only)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues",),
        cite("Va. Code Titles 18.2, 19.2, 16.1, and 46.2", "https://law.lis.virginia.gov/vacode/title18.2/"),
      ],
    },
    {
      id: "civil-criminal-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "How do you read a citation like § 18.2-57.2. The number before the hyphen is the title. 18.2 is Crimes. The number after the hyphen is the section. A colon, as in 18.2-67.4:1, marks a later section inserted beside an older one. “§” means section. Open that exact section on law.lis.virginia.gov. Notes in a binder go stale.",
        "What is the difference between a common-law crime and a statute. Some Virginia crimes, including robbery and larceny, still take their elements from the common law. The statute then sets the punishment or a grade. § 18.2-58 punishes robbery. It does not restate every element. If you only memorize the penalty, you will miss the crime.",
        "How does the Code classify offenses. Section 18.2-8 says offenses are felonies or misdemeanors: if the offense is punishable with confinement in a state correctional facility, it is a felony; otherwise it is a misdemeanor. Traffic infractions are violations of public order under § 46.2-100 and are not deemed criminal. Section 18.2-9 then splits felonies into Classes 1 through 6 and misdemeanors into Classes 1 through 4. Section 18.2-10 sets the punishments, including life for a Class 1 felony.",
      ],
      citations: [
        cite("Va. Code § 18.2-57.2", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-57.2/"),
        cite("Va. Code § 18.2-58", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-58/"),
        cite("Va. Code §§ 18.2-8, 18.2-9, and 18.2-10", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-8/", [{"label":"Also open § 18.2-9","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-9/"},{"label":"Also open § 18.2-10","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-10/"}]),
      ],
    },
  ],
  "court-documents": [
    {
      id: "court-documents-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What does an arrest warrant do. An arrest warrant is a written order, from an official authorized to issue it, commanding an officer to arrest a named or described person for a described offense and bring that person before a court. It is not a search warrant, and it is not a substitute for probable cause. The probable cause finding is what allowed the official to issue it.",
        "What is a summons, compared with a warrant. A summons orders a person to appear in court. It does not, by itself, authorize you to take the person into custody the way an arrest warrant does. For many misdemeanors committed in your presence, § 19.2-74 requires a summons and a release upon a written promise to appear. Read the current exceptions — they are not a list of every serious-sounding misdemeanor, and assault is not named as an automatic custodial-arrest offense. Title 46.2, the DUI offenses in § 19.2-81(D), and the “likely to cause harm or disregard the summons” clauses are the places to start.",
        "What is a subpoena. A subpoena compels a witness to come to court and testify, or to bring listed records. It does not authorize an arrest for the crime being investigated, and it is not a search warrant. Ignoring a subpoena is its own problem, handled by the court, not by you inventing a new charge on the street.",
      ],
      citations: [
        cite("Va. Code § 19.2-72", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-72/"),
        cite("Va. Code § 19.2-74", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-74/"),
        cite("Va. Code Title 19.2, witness process (confirm the current subpoena sections)", "https://law.lis.virginia.gov/vacode/title19.2/"),
      ],
    },
    {
      id: "court-documents-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What is an emergency protective order. An emergency protective order is a short court order, often issued by a magistrate, that can forbid contact and order a person to stay away. In family-abuse cases the authority is § 16.1-253.4. Other acts of violence use the protective-order sections in Title 19.2, starting at § 19.2-152.8. Read the order you were handed. Enforce that order, not the one you wish it said.",
        "How is a search warrant different from an arrest warrant. A search warrant authorizes a search of a described place for described things, based on probable cause in an affidavit. An arrest warrant authorizes an arrest of a person for an offense. Serving one does not give you the other. If you have an arrest warrant and no search authority, you do not get to hunt through a house for evidence.",
        "How is a general emergency protective order under § 19.2-152.8 different from a family-abuse EPO. Section 19.2-152.8 lets a circuit, general district, or JDR judge, or a magistrate, issue a written or oral ex parte emergency protective order to protect the health or safety of any person. On a sworn assertion of an act of violence, force, or threat, plus probable danger of a further act or a petition or warrant for a related criminal offense, the judge or magistrate shall impose listed conditions. Family-abuse emergency orders under § 16.1-253.4 are a related but separate path. Open both sections for duration and conditions; do not mix the two forms.",
      ],
      citations: [
        cite("Va. Code §§ 16.1-253.4 and 19.2-152.8", "https://law.lis.virginia.gov/vacode/title16.1/section16.1-253.4/", [{"label":"Also open § 19.2-152.8","href":"https://law.lis.virginia.gov/vacode/title19.2/section19.2-152.8/"}]),
        cite("Va. Code §§ 19.2-56 and 19.2-72", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-56/", [{"label":"Open § 19.2-72","href":"https://law.lis.virginia.gov/vacode/title19.2/section19.2-72/"}]),
        cite("Va. Code §§ 19.2-152.8 and 16.1-253.4", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-152.8/", [{"label":"Also open § 16.1-253.4","href":"https://law.lis.virginia.gov/vacode/title16.1/section16.1-253.4/"}]),
      ],
    },
  ],
  "arrest-warrants": [
    {
      id: "arrest-warrants-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What must a magistrate find before issuing an arrest warrant. Probable cause that the accused committed an offense. The magistrate examines the complainant, and any other witnesses, under oath. A hunch, a hunch plus a bad attitude, or “the victim wants a warrant” is not the standard. If the magistrate does not find probable cause, there is no warrant.",
        "When is a written complaint required. A written complaint is required if the complainant is not a law-enforcement officer. A written complaint is also required for a felony, even if the complainant is an officer. If no warrant issues on a citizen’s written complaint, the writing goes back to the complainant.",
        "Can a magistrate issue a felony warrant on a citizen complaint alone. No. § 19.2-72 says a magistrate may not issue a felony arrest warrant based on a complaint by someone other than a law-enforcement officer or an animal control officer unless the attorney for the Commonwealth, or a law-enforcement agency with jurisdiction, has authorized it first.",
      ],
      citations: [
        cite("Va. Code § 19.2-72", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-72/"),
      ],
    },
    {
      id: "arrest-warrants-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What must the warrant itself contain. Section 19.2-72 requires the warrant to do five things: name the officer or officers who are to serve it; name the accused or describe the person so they can be identified; describe the offense with reasonable certainty; command that the accused be arrested and brought before a court in the locality where the offense was allegedly committed; and be signed by the issuing officer.",
        "Who is allowed to issue the warrant. Only an official authorized to issue criminal process. § 19.2-71 and Rule 3A:3 of the Rules of the Supreme Court of Virginia are the lists recruits are tested on. A magistrate is the official you will use most. Do not accept a warrant from a coworker, a supervisor, or the complainant.",
        "How is a warrant or summons executed under § 19.2-76. A law-enforcement officer may execute, within his jurisdiction, a warrant, capias, or summons issued anywhere in the Commonwealth. A warrant or capias is executed by arresting the accused. A summons is executed by delivering a copy to the accused personally. The officer endorses the date of execution and returns a warrant or capias to a judicial officer, and a summons to the court to which it is returnable. The section also covers arrests outside the county or city of trial. Open it before you leave a warrant unreturned.",
      ],
      citations: [
        cite("Va. Code § 19.2-72", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-72/"),
        cite("Va. Code § 19.2-71 and Va. Sup. Ct. Rule 3A:3", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-71/"),
        cite("Va. Code § 19.2-76", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-76/"),
      ],
    },
  ],
  "warrantless-arrest": [
    {
      id: "warrantless-arrest-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What is the baseline rule in § 19.2-81. An officer with arrest powers may arrest without a warrant when a person commits any crime in the officer’s presence, and when the officer has probable cause to believe the person committed a felony even if the officer did not see it. “Reasonable grounds” and probable cause are the words the statute uses for that felony authority.",
        "What about a misdemeanor you did not see. The baseline does not let you arrest for a misdemeanor that happened outside your presence. You get a warrant, unless a specific statute or a specific subsection creates an exception. The exceptions recruits use most are driving while intoxicated, certain accident-scene crimes, and family-abuse arrests. Do not invent a new exception on a call.",
        "How long do you have for a warrantless DUI arrest. Section 19.2-81(D) allows a warrantless arrest, at any location, within three hours of the alleged offense, of a person the officer has probable cause to suspect of driving or operating while intoxicated in violation of § 18.2-266, § 18.2-266.1, § 46.2-341.24, or subsection B of § 29.1-738, or a similar ordinance. The driving does not have to have happened in the officer’s presence.",
      ],
      citations: [
        cite("Va. Code § 19.2-81", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-81/"),
        cite("Va. Code §§ 19.2-81(D) and 18.2-266", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-81/", [{"label":"Open § 18.2-266","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-266/"}]),
      ],
    },
    {
      id: "warrantless-arrest-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What does the accident-scene rule add. At the scene of a motor-vehicle accident, or at a hospital where a person from that crash was taken, an officer who has developed probable cause through a personal investigation, including eyewitness accounts, may arrest a person who is still there. The statute also covers the apprehension of a person charged with motor-vehicle theft. “The scene” includes a spot the vehicles were moved to at an officer’s direction for safety.",
        "What do you do immediately after a warrantless arrest. Section 19.2-82 requires the officer to take the person before a magistrate or other issuing official who can deal with bail, without unnecessary delay. The curb is not the end of the arrest. The person is informed of the charge, and a magistrate decides the next step. Do not shop for a friendlier magistrate in another locality.",
        "Besides § 18.2-266, what else sits inside the three-hour warrantless rule in § 19.2-81(D). The current subsection lets you arrest, at any location, within three hours of the alleged offense, a person you have probable cause to suspect of driving or operating while intoxicated in violation of § 18.2-266, § 18.2-266.1, § 46.2-341.24, or subsection B of § 29.1-738, or a similar ordinance. Under-21 alcohol driving and commercial-vehicle and boat-intoxication statutes are in that list. Do not pretend the rule is only “adult 0.08 DUI.”",
      ],
      citations: [
        cite("Va. Code § 19.2-81", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-81/"),
        cite("Va. Code § 19.2-82", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-82/"),
        cite("Va. Code §§ 19.2-81(D) and 18.2-266.1", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-81/", [{"label":"Also open § 18.2-266.1","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-266.1/"}]),
      ],
    },
  ],
  "terry-stops": [
    {
      id: "terry-stops-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What does the Fourth Amendment forbid. Unreasonable searches and seizures. A seizure of a person can be an arrest or a shorter stop. A search can be of a person, a car, or a place. The usual path is a warrant based on probable cause. Exceptions exist, and each one has a limit. “I am an officer” is not an exception.",
        "What is the difference between reasonable suspicion and probable cause. Reasonable suspicion is a specific, articulable set of facts that crime is afoot. It justifies a brief investigative stop. It is less than probable cause, and it is more than a hunch, a stereotype, or “he looked nervous.” Probable cause is a fair probability that a crime was committed and that this person committed it, or that evidence is in the place you want to search. Write the facts, not the conclusion.",
        "What does Terry v. Ohio allow. A stop, when you have reasonable suspicion that the person is involved in crime, for long enough to confirm or dispel that suspicion. A frisk, only when you separately have reasonable suspicion that the person is armed and dangerous. The frisk is a pat of the outer clothing for weapons. It is not a search for drugs, receipts, or stolen credit cards.",
      ],
      citations: [
        cite("U.S. Const. amend. IV", "https://www.law.cornell.edu/constitution/fourth_amendment",),
        cite("Terry v. Ohio, 392 U.S. 1 (1968)", "https://www.law.cornell.edu/supremecourt/text/392/1",),
      ],
    },
    {
      id: "terry-stops-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What is plain feel, and what is a consensual encounter. If, during a lawful frisk, you feel an object whose contraband character is immediately apparent, Minnesota v. Dickerson allows you to seize it. Squeezing, sliding, and exploring the pocket to figure it out is a search, and it needs its own justification. Separately, a consensual encounter is not a seizure: a reasonable person would feel free to leave. The moment you convey that they are not free to leave, you need at least reasonable suspicion.",
        "Why is a bare anonymous tip usually not enough. Florida v. J.L. rejected a stop based on an anonymous tip that a young man in a plaid shirt at a bus stop had a gun, with nothing more. A tip needs indicia of reliability: the caller’s basis of knowledge, predictions you can test, or independent facts you observe. “Someone said so” is not reasonable suspicion.",
        "What does § 19.2-59 say about searches without a warrant. The statute’s baseline is that no officer or other person shall search a place, thing, or person except by virtue of and under a warrant issued by a proper officer. A search otherwise than under a search warrant is malfeasance, with compensatory and punitive damages, and a second offense forfeits the office. There is a narrow game- and marine-fisheries proviso. The constitutional warrant exceptions you study in this unit still have to be read with this section and the cases. Do not treat the first sentence as wiping out every exception, and do not ignore the statute either.",
      ],
      citations: [
        cite("Minnesota v. Dickerson, 508 U.S. 366 (1993)", "https://www.law.cornell.edu/supremecourt/text/508/366",),
        cite("Florida v. J.L., 529 U.S. 266 (2000)", "https://www.law.cornell.edu/supremecourt/text/529/266",),
        cite("Va. Code § 19.2-59", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-59/"),
      ],
    },
  ],
  "search-warrants": [
    {
      id: "search-warrants-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What does a search warrant need. An affidavit stating facts that give the issuing official probable cause, and a warrant that particularly describes the place to be searched and the things to be seized. § 19.2-56 says the official issues the warrant only after finding probable cause in that affidavit. A conclusion — “drugs are inside” — without facts is not an affidavit.",
        "How fast, and for how long, may you serve it. The warrant commands that the place be searched forthwith, meaning as soon as reasonably practical while probable cause still exists. A search warrant not executed within 15 days of issuance is void and goes back to the official who issued it. Day 16 is not “close enough.”",
        "What are the warrant exceptions you must be able to name. Consent. Search incident to a lawful arrest. Exigent circumstances, including hot pursuit of a fleeing felon. Plain view. A vehicle search with probable cause under Carroll. An inventory of an impounded car under a real policy. Each exception has its own test. “The door was unlocked” is not one of them.",
      ],
      citations: [
        cite("Va. Code § 19.2-56", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-56/"),
        cite("U.S. Const. amend. IV; warrant-exception cases collected in the unit", "https://www.law.cornell.edu/constitution/fourth_amendment",),
      ],
    },
    {
      id: "search-warrants-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What are the rules of consent. Consent must be voluntary. You look at the person’s age, the tone of the request, any show of force, and whether they understood they could say no. Consent is limited to what a reasonable person would think they allowed. A co-occupant who is present and objects controls the door. Georgia v. Randolph says you do not search over that objection on the other occupant’s consent.",
        "What is plain view, precisely. You are lawfully in the place. You see the item from that lawful position. Its incriminating character is immediately apparent, which means you have probable cause without a further search. Then you may seize it. Plain view is not a reason to enter. It is a reason to seize something you already had a right to see.",
        "What must be filed before a search warrant issues under § 19.2-54. No search warrant shall be issued until an affidavit is filed with the issuing officer, reasonably describing the place, thing, or person to be searched and the things or persons to be searched for, alleging material facts that constitute probable cause, and alleging substantially the offense, or the identity of a person to be arrested, to which the search relates. The object sought must constitute evidence of that offense, or be the person to be arrested. The affidavit is certified and delivered to the circuit-court clerk of the city or county where the search is made, within seven days after issuance. General search warrants are prohibited. Open the section for the current filing methods, including electronic transmission.",
      ],
      citations: [
        cite("Georgia v. Randolph, 547 U.S. 103 (2006)", "https://tile.loc.gov/storage-services/service/ll/usrep/usrep547/usrep547103/usrep547103.pdf",),
        cite("Plain view doctrine, Horton v. California, 496 U.S. 128 (1990)", "https://www.law.cornell.edu/supremecourt/text/496/128",),
        cite("Va. Code § 19.2-54", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-54/"),
      ],
    },
  ],
  "vehicle-searches": [
    {
      id: "vehicle-searches-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What is the Carroll doctrine. If you have probable cause that a vehicle contains evidence of a crime, you may search the parts of the vehicle where that evidence could be, without a warrant. The classic reason is that cars move. Probable cause is still required. A traffic infraction is not probable cause to search the trunk.",
        "What did Arizona v. Gant do to a search incident to arrest. After you arrest an occupant, you may search the vehicle incident to that arrest in only two situations. One: the arrestee is unsecured and within reaching distance of the passenger compartment. Two: you have reason to believe the vehicle contains evidence of the offense you arrested them for. A handcuffed driver in the back of your car, arrested for a suspended license, does not give you the passenger compartment.",
        "What is a lawful inventory. When you lawfully impound a vehicle, a standardized policy can require you to list its contents, to protect the owner’s property and the agency. An inventory is not a search for evidence wearing a different name. If you would not have towed the car except to look in the trunk, it is not an inventory.",
      ],
      citations: [
        cite("Carroll v. United States, 267 U.S. 132 (1925)", "https://www.law.cornell.edu/supremecourt/text/267/132",),
        cite("Arizona v. Gant, 556 U.S. 332 (2009)", "https://tile.loc.gov/storage-services/service/ll/usrep/usrep556/usrep556332/usrep556332.pdf",),
        cite("Inventory-search doctrine; confirm the leading cases and your agency’s written policy", "https://www.law.cornell.edu/supremecourt/text/428/364", [{"label":"Read Colorado v. Bertine, 479 U.S. 367","href":"https://www.law.cornell.edu/supremecourt/text/479/367"}]),
      ],
    },
    {
      id: "vehicle-searches-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "When does a traffic stop have to end. When the mission of the stop is done, or you have new reasonable suspicion. Rodriguez v. United States held that you may not add time to a completed stop, even a few minutes, to wait for a narcotics dog if you have no independent reasonable suspicion. The stop is a Terry seizure. It is not an open-ended detention.",
        "Does an arrest open the trunk. No. A search incident to arrest, even when Gant allows it, is aimed at the passenger compartment the arrestee could reach, or at evidence of the crime of arrest. The trunk needs its own authority: probable cause under Carroll, voluntary consent that covers the trunk, or a genuine inventory of a car you are actually impounding.",
        "How does § 19.2-81(D) relate to a vehicle DUI investigation. The three-hour, any-location warrantless-arrest rule in § 19.2-81(D) covers suspected violations of § 18.2-266, § 18.2-266.1, § 46.2-341.24, and § 29.1-738(B), or a similar ordinance. That is arrest authority, not a free-standing vehicle-search theory. A search of the car still needs its own doctrine: probable cause under Carroll, a lawful inventory, consent, or another real exception. Do not treat the DUI arrest clock as a search warrant for the trunk.",
      ],
      citations: [
        cite("Rodriguez v. United States, 575 U.S. 348 (2015)", "https://tile.loc.gov/storage-services/service/ll/usrep/usrep575/usrep575348/usrep575348.pdf",),
        cite("Arizona v. Gant, 556 U.S. 332 (2009); Carroll v. United States, 267 U.S. 132 (1925)", "https://tile.loc.gov/storage-services/service/ll/usrep/usrep556/usrep556332/usrep556332.pdf", [{"label":"Read 267 U.S. 132","href":"https://www.law.cornell.edu/supremecourt/text/267/132"}]),
        cite("Va. Code §§ 19.2-81(D) and 18.2-266", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-81/", [{"label":"Also open § 18.2-266","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-266/"}]),
      ],
    },
  ],
  "miranda": [
    {
      id: "miranda-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "When are Miranda warnings required. When two things are true at the same time: the person is in custody, and you are interrogating them. Custody means a formal arrest or a restraint comparable to arrest. Interrogation means questions or actions you should know are reasonably likely to draw an incriminating answer. Missing either piece, the warnings are not required.",
        "What do the warnings cover. The person has the right to remain silent. Anything said can be used against them. They have the right to an attorney. If they cannot afford an attorney, one will be appointed. Virginia does not add a magic fifth sentence. A waiver has to be knowing, intelligent, and voluntary. A nod you never documented is a bad waiver.",
        "Does a traffic stop require Miranda. Ordinary questioning during a routine traffic stop is not custody. Berkemer v. McCarty treats the stop as a Terry seizure, not as the equivalent of a formal arrest. If the stop turns into an arrest, or the restraint becomes arrest-like, the warnings are required before interrogation. Ask yourself what a reasonable person in that seat would believe.",
      ],
      citations: [
        cite("Miranda v. Arizona, 384 U.S. 436 (1966)", "https://www.law.cornell.edu/supremecourt/text/384/436",),
        cite("Berkemer v. McCarty, 468 U.S. 420 (1984)", "https://www.law.cornell.edu/supremecourt/text/468/420",),
      ],
    },
    {
      id: "miranda-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What happens when the person asks for a lawyer. Edwards v. Arizona says you stop interrogation until counsel is present, unless the suspect reinitiates the conversation. “I want a lawyer” is not a pause while you rephrase the question. A later waiver, after you kept talking, is the problem Edwards is about. If the person only says they want to stay silent, honor that too. The counsel rule is the stricter one.",
        "What is voluntariness, separate from Miranda. Due process keeps out a statement that was not voluntary. Threats, physical abuse, and promises of a specific outcome — “confess and I will make sure you get probation” — are the classic problems. Reading the card does not cure a promise you made before or after it. A blurted statement, with no question from you, is not an interrogation. Write down who spoke first.",
        "Is taking a person before a magistrate a substitute for Miranda. No. Section 19.2-82 requires you to bring a person arrested without a warrant before a magistrate without unnecessary delay. That is a presentment duty. Miranda warnings are required when you interrogate a person who is in custody. You can comply with § 19.2-82 and still violate Miranda, or give complete warnings and still delay presentment. Do both jobs. Do not treat the magistrate’s advice of rights as a cure for an earlier unwarned station-house interrogation.",
      ],
      citations: [
        cite("Edwards v. Arizona, 451 U.S. 477 (1981)", "https://www.law.cornell.edu/supremecourt/text/451/477",),
        cite("Miranda v. Arizona, 384 U.S. 436 (1966); due-process voluntariness", "https://www.law.cornell.edu/supremecourt/text/384/436",),
        cite("Va. Code § 19.2-82", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-82/"),
      ],
    },
  ],
  "use-of-force": [
    {
      id: "use-of-force-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What does Graham v. Connor ask. Whether the force was objectively reasonable under the Fourth Amendment. The question is asked from the scene, not from a quiet chair the next week. The factors are the severity of the crime, whether the person poses an immediate threat to officers or others, and whether the person is actively resisting or trying to flee. The statute’s definition of excessive force in § 19.2-83.3 tracks those same ideas.",
        "What did Tennessee v. Garner hold. Deadly force against a fleeing person is unreasonable unless the officer has probable cause to believe the person poses a significant threat of death or serious physical injury to the officer or others. Fleeing from a non-dangerous felony, unarmed, is not that threat. Garner is the constitutional floor. Virginia’s statute is stricter still.",
        "When does § 19.2-83.5 allow deadly force. All four of these must be true. Deadly force is immediately necessary to protect the officer or another person — not the subject — from serious bodily injury or death. A warning was given if a warning was feasible. The action is reasonable in the totality of the circumstances. All other options have been exhausted, or they do not reasonably fit these facts. “He might get away” does not satisfy the section.",
      ],
      citations: [
        cite("Graham v. Connor, 490 U.S. 386 (1989); Va. Code § 19.2-83.3", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-83.3/", [{"label":"Read 490 U.S. 386","href":"https://www.law.cornell.edu/supremecourt/text/490/386"}]),
        cite("Tennessee v. Garner, 471 U.S. 1 (1985)", "https://www.law.cornell.edu/supremecourt/text/471/1",),
        cite("Va. Code § 19.2-83.5", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-83.5/"),
      ],
    },
    {
      id: "use-of-force-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What does § 19.2-83.4 prohibit. A neck restraint is prohibited unless it is immediately necessary to protect the officer or another person from death or serious bodily injury. The same immediate-necessity line applies to shooting at or into a moving vehicle. Kinetic impact munitions are prohibited unless they are necessary to protect someone from bodily injury. These are not “discouraged techniques.” They are statutory limits.",
        "What do you owe when another officer uses excessive force. Section 19.2-83.6 says that if you see another officer using or trying to use excessive force, you intervene when intervention is feasible, to end it. You render aid, as circumstances reasonably permit, to a person injured by excessive force. You report what you saw, through your agency’s misconduct process. Section 19.2-83.6:1 adds a duty, while you are performing your duties, to render aid to a person you see suffering from a serious bodily injury or a life-threatening condition, as circumstances objectively permit, if you determine that aid can be rendered without endangering yourself, that person, or others.",
        "What is the separate duty in § 19.2-83.6:1. While you are performing your duties, you must render aid to a person you see suffering from a serious bodily injury or a life-threatening condition, as circumstances objectively permit, if you determine that aid can be rendered without endangering yourself, that person, or others. This is broader than the duty in § 19.2-83.6 to aid a person injured by another officer’s excessive force. Open both sections. The official page for § 19.2-83.6:1 is its own LIS address.",
      ],
      citations: [
        cite("Va. Code § 19.2-83.4", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-83.4/"),
        cite("Va. Code §§ 19.2-83.6 and 19.2-83.6:1", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-83.6/", [{"label":"Also open § 19.2-83.6:1","href":"https://law.lis.virginia.gov/vacode/title19.2/section19.2-83.6:1/"}]),
      ],
    },
  ],
  "robbery-carjacking": [
    {
      id: "robbery-carjacking-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What are the elements of robbery in Virginia. Robbery is still a common-law crime. The taking is of personal property of another, with intent to steal, from the person or in their presence, against their will, by violence or by intimidation. All of those pieces have to be there. § 18.2-58 is the penalty section. It does not replace the elements. Check the current grades, including any increase for a weapon or for serious injury, on LIS.",
        "Does robbery require a blow. No. Intimidation is enough: a threat that would make a reasonable person fear bodily harm and give up the property. “Presence” means the victim is close enough that the violence or the fear can work on them. A taking from a shelf while the only employee is unaware, in a back room, is larceny, not robbery.",
        "How is a purse snatch different. A sudden taking, with no force against the person and no threat, is larceny from the person, not robbery. Force used only to take the property, without force against the victim’s resistance, is the line Virginia cases argue about. If you shove the victim, or you wrench the bag hard enough that you overcome resistance, be ready to explain the force. When you are unsure, write the facts and let the elements decide. Do not upgrade a snatch by using the word “robbery” in the report.",
      ],
      citations: [
        cite("Va. Code § 18.2-58", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-58/"),
        cite("Va. Code §§ 18.2-58 and 18.2-95", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-58/", [{"label":"Also open § 18.2-95","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-95/"}]),
      ],
    },
    {
      id: "robbery-carjacking-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What is carjacking. Section 18.2-58.1 defines it. The person intentionally seizes a motor vehicle of another, or seizes control of it, intending to deprive the person in possession of that control either permanently or temporarily. The means are violence, a threat or display of a firearm or other deadly weapon, or putting the person in fear of serious bodily harm. It is a felony punished by life or by a term of not less than fifteen years. Temporary deprivation is enough. That is the difference from larceny.",
        "What is § 18.2-53.1, next to a robbery. Using or displaying a firearm in the commission of a listed felony, including robbery, is a separate offense. It carries a mandatory minimum and it is sentenced consecutive to the underlying felony. Confirm the current minimums in the section before you memorize a number of years. Do not fold the gun into the robbery count and drop the firearm charge because the robbery already feels serious.",
        "How does a firearm change a robbery charge. Robbery itself is still the common-law crime, with punishment in § 18.2-58. If the person uses or attempts to use a firearm, or displays it in a threatening manner, while committing or attempting the robbery, § 18.2-53.1 is a separate felony with a three-year mandatory minimum on a first conviction and a five-year mandatory minimum later, run consecutively. Do not treat the firearm count as already “included” in the robbery sentence.",
      ],
      citations: [
        cite("Va. Code § 18.2-58.1", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-58.1/"),
        cite("Va. Code § 18.2-53.1", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-53.1/"),
        cite("Va. Code §§ 18.2-58 and 18.2-53.1", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-58/", [{"label":"Also open § 18.2-53.1","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-53.1/"}]),
      ],
    },
  ],
  "assault-domestic": [
    {
      id: "assault-domestic-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What is an assault, and what is a battery. An assault is an attempt or offer to do bodily harm that puts the person in reasonable fear, with a present ability to carry it out. A battery is the unlawful touching itself. Virginia usually charges them together under § 18.2-57, which generally makes assault and battery a Class 1 misdemeanor and raises the grade for specified victims. Read the current subsections before you rely on a grade.",
        "What does malicious wounding require. Section 18.2-51 covers maliciously shooting, stabbing, cutting, wounding, or otherwise causing bodily injury, with intent to maim, disfigure, disable, or kill. Done with malice, it is a Class 3 felony. Done unlawfully but without malice, with that same intent, it is a Class 6 felony. A bruise from a shove is not automatically a wounding. The intent to maim, disfigure, disable, or kill is the element people skip.",
        "What is assault and battery against a family or household member. Section 18.2-57.2 makes it a Class 1 misdemeanor. It becomes a Class 6 felony when the warrant or indictment alleges two prior qualifying offenses against a family or household member, on different dates, within 20 years. The qualifying list includes prior domestic assaults and several wounding and strangulation crimes. “Family or household member” is defined in § 16.1-228, not in the assault section.",
      ],
      citations: [
        cite("Va. Code § 18.2-57", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-57/"),
        cite("Va. Code § 18.2-51", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-51/"),
        cite("Va. Code §§ 18.2-57.2 and 16.1-228", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-57.2/", [{"label":"Also open § 16.1-228","href":"https://law.lis.virginia.gov/vacode/title16.1/section16.1-228/"}]),
      ],
    },
    {
      id: "assault-domestic-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "Who counts as a family or household member. Open § 16.1-228 and use its full list. It includes a spouse and a former spouse; parents, stepparents, children, stepchildren, siblings, half-siblings, grandparents, and grandchildren, whether or not they live together; specified in-laws who live in the same home; any person who has a child in common; any person who cohabits with the accused or who did so within the previous 12 months, plus children of either who then live in the home; a legal custodian of a juvenile; and the person’s intimate partner. “They broke up” does not automatically end the status.",
        "What does § 19.2-81.3 require at a domestic assault. You may arrest for § 18.2-57.2 even though it did not happen in your presence, if you have probable cause from observation, a reasonable complaint of someone who saw it, or your own investigation. If you have probable cause, you shall arrest the predominant physical aggressor unless special circumstances dictate another course. You file a written report either way. You tell the abused person, orally and in writing, about legal and community resources. When you do arrest, you petition for an emergency protective order under § 16.1-253.4 as the person is brought before the magistrate, unless the arrested person is a minor.",
        "What is aggravated malicious wounding. Section 18.2-51.2(A) is a Class 2 felony: a person maliciously shoots, stabs, cuts, or wounds another, or by any means causes bodily injury, with the intent to maim, disfigure, disable, or kill, and the victim is thereby severely injured and is caused to suffer permanent and significant physical impairment. That last clause is what takes the case beyond ordinary malicious wounding in § 18.2-51. Open both sections before you write the higher charge.",
      ],
      citations: [
        cite("Va. Code § 16.1-228", "https://law.lis.virginia.gov/vacode/title16.1/section16.1-228/"),
        cite("Va. Code §§ 19.2-81.3 and 16.1-253.4", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-81.3/", [{"label":"Open § 16.1-253.4","href":"https://law.lis.virginia.gov/vacode/title16.1/section16.1-253.4/"}]),
        cite("Va. Code §§ 18.2-51.2 and 18.2-51", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-51.2/", [{"label":"Also open § 18.2-51","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-51/"}]),
      ],
    },
  ],
  "larceny": [
    {
      id: "larceny-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What are the elements of larceny. Larceny is a common-law crime: a trespassory taking and carrying away of the personal property of another, with intent to permanently deprive the owner of it. A temporary use, with a real intent to give it back, is not larceny. Borrowing a car without permission can still be a separate offense. Do not force every taking into the word “stole.”",
        "When is larceny grand. Section 18.2-95 draws three lines. From the person: money or goods of $5 or more. Not from the person: goods of $1,000 or more. A firearm: grand larceny regardless of its value. Grand larceny is a felony, with a range of one to 20 years, or up to 12 months in jail and a fine up to $2,500, or both, in the jury’s or the court’s discretion.",
        "What is petit larceny. Section 18.2-96 is the larceny that does not meet the grand-larceny lines. A $400 bicycle from a yard is the example. It is a Class 1 misdemeanor.",
      ],
      citations: [
        cite("Common-law larceny; punishments in Va. Code §§ 18.2-95 and 18.2-96", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-95/", [{"label":"Also open § 18.2-96","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-96/"}]),
        cite("Va. Code § 18.2-95", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-95/"),
        cite("Va. Code § 18.2-96", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-96/"),
      ],
    },
    {
      id: "larceny-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What is receiving stolen property. Section 18.2-108 punishes buying, receiving, or helping to conceal stolen goods, knowing they were stolen. The receiver is deemed guilty of larceny of those goods. You do not have to convict the original thief first. “I got a great deal” is not knowledge. Knowledge can be proved by what the person was told, the price, and the circumstances. Guessing is not proof.",
        "How is embezzlement different from larceny. Section 18.2-111 covers a person who was entrusted with property — an employee, a cashier, an agent — and then fraudulently converts it to their own use. The original possession was lawful, so the “trespassory taking” element of larceny is missing. The statute says the person is deemed guilty of larceny and is punished that way. Charging a theft that never had a trespass is how embezzlement cases get lost.",
        "How does obtaining property by false pretenses relate to larceny. Section 18.2-178 treats a person who, by a false pretense or token, with intent to defraud, obtains money, a gift certificate, or other larcenable property as guilty of larceny of that property. The taking looks willing, because the victim handed it over. The grand and petit lines in §§ 18.2-95 and 18.2-96 still decide the grade of that larceny. The signature clause in the same section is a separate Class 4 felony.",
      ],
      citations: [
        cite("Va. Code § 18.2-108", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-108/"),
        cite("Va. Code § 18.2-111", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-111/"),
        cite("Va. Code §§ 18.2-178 and 18.2-95", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-178/", [{"label":"Also open § 18.2-95","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-95/"},{"label":"Also open § 18.2-96","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-96/"}]),
      ],
    },
  ],
  "dwi": [
    {
      id: "dwi-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What are the ways to violate § 18.2-266. It is unlawful to drive or operate a motor vehicle, engine, or train in any of these conditions. A blood-alcohol concentration of 0.08 percent or more, or 0.08 grams or more per 210 liters of breath. Under the influence of alcohol. Under the influence of any drug, to a degree that impairs safe driving. Under the combined influence of alcohol and a drug, to that same degree. Or at or above the statute’s per-se levels for cocaine, methamphetamine, phencyclidine, or MDMA. A charge under the section supports a conviction on any of those clauses. Mopeds ridden on a public highway count as motor vehicles for this article.",
        "Is 0.08 the only way to prove it. No. Clause (ii) is “under the influence of alcohol,” with no number attached. A driver at 0.06 who cannot safely operate the vehicle can still be under the influence. The 0.08 clause is a per-se theory. It is not a requirement that you ignore everything else. Write the driving, the observations, and the test. Do not write only the number.",
        "What is the preliminary breath test. Section 18.2-267 is the roadside screen. It helps you decide whether you have probable cause. It is not the evidential test. Refusing the preliminary test is not the same offense as refusing the evidential test under § 18.2-268.3. Read both sections before a practical, including the sentence about whether the preliminary result comes into the trial.",
      ],
      citations: [
        cite("Va. Code § 18.2-266", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-266/"),
        cite("Va. Code §§ 18.2-267 and 18.2-268.3", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-267/", [{"label":"Open § 18.2-268.3","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-268.3/"}]),
      ],
    },
    {
      id: "dwi-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What is implied consent. Section 18.2-268.2 treats a person who operates a motor vehicle on a highway in the Commonwealth as having consented to a breath or blood test if they are arrested, within three hours of the alleged offense, for § 18.2-266, § 18.2-266.1, or subsection B of § 18.2-272, or a similar ordinance. The arrest comes first. Then the test.",
        "What is an unreasonable refusal. First breath refusal is civil, and the one-year suspension is real. A breath refusal becomes a Class 1 misdemeanor if, within 10 years, the person has a listed prior: a prior refusal under this section, a prior § 18.2-266, or an offense listed in § 18.2-270(E). A blood-test refusal stays a civil offense, with its own one-year or three-year suspension rules. Use the official form.",
        "What is under-21 alcohol driving under § 18.2-266.1. It is unlawful for a person younger than 21 to operate a motor vehicle after illegally consuming alcohol. A person with a blood-alcohol concentration of 0.02 percent or more, but less than 0.08, as indicated by a chemical test under this article, violates the section. It is a Class 1 misdemeanor. Punishment includes a one-year license forfeiture from the date of conviction, and a mandatory minimum $500 fine or a mandatory minimum of 50 hours of community service. That suspension is in addition to the administrative suspension in § 46.2-391.2. Open the section for restricted-license and ignition-interlock rules. This is not a substitute for a 0.08 or other § 18.2-266 charge when those elements are met.",
      ],
      citations: [
        cite("Va. Code § 18.2-268.2", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-268.2/"),
        cite("Va. Code § 18.2-268.3", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-268.3/"),
        cite("Va. Code § 18.2-266.1", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-266.1/"),
      ],
    },
  ],
  "burglary": [
    {
      id: "burglary-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What is common-law burglary under § 18.2-89. Breaking and entering the dwelling house of another in the nighttime, with intent to commit a felony or any larceny inside. It is a Class 3 felony, and a Class 2 felony if the person was armed with a deadly weapon at the time of entry. “Dwelling,” “breaking,” “nighttime,” and “intent” are four different facts. Missing one of them moves you to a different section, or off burglary entirely.",
        "When is it nighttime. Virginia cases define nighttime, for this crime, as the hours from sunset to sunrise. It is not “whenever it feels dark,” and it is not a clock time you invent. If you cannot say whether entry was after sunset, you may still have statutory burglary under a section that allows a daytime breaking. Write the time, and check sunset if the time is close.",
        "What does § 18.2-90 add. It covers entering a dwelling in the nighttime without a breaking, and breaking and entering a dwelling in the daytime, when the intent is to commit murder, rape, robbery, or arson. It also reaches other listed structures, including a building affixed to realty, on the terms the section spells out. It is statutory burglary, a Class 3 felony, or a Class 2 felony if the person is armed at entry. Read the structure list. A car is not a dwelling unless it is used as one.",
      ],
      citations: [
        cite("Va. Code § 18.2-89", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-89/"),
        cite("Wright v. Commonwealth, 49 Va. App. 312 (2007); Va. Code § 18.2-89", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-89/"),
        cite("Va. Code § 18.2-90", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-90/"),
      ],
    },
    {
      id: "burglary-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What does § 18.2-91 change. The same kinds of entry described in § 18.2-90, done with intent to commit larceny, assault and battery, or a felony other than murder, rape, robbery, or arson. The punishment is not the Class 3 felony used in § 18.2-90, unless the person was armed with a deadly weapon at entry, which makes it a Class 2 felony. Intent decides which section you are in. “They went inside” does not.",
        "When does the intent have to exist. At the moment of the entry. A person who goes in to sleep, and only later decides to steal, has not committed burglary. The later theft can still be larceny. Breaking can be pushing open a closed door, or using a code on a locked one. An open doorway that they walk through is an entry without a breaking, which is why the nighttime-without-breaking theory in § 18.2-90 matters.",
        "How is § 18.2-121 different from burglary. Section 18.2-121 punishes entering the property of another for the purpose of damaging it, or for other purposes listed in the current section. Burglary under §§ 18.2-89, 18.2-90, and 18.2-91 is a breaking and entering, with the intents those sections name, often of a dwelling or other listed structure. A person who walks onto a yard to smash a window may be in § 18.2-121, or in property-damage under § 18.2-137, without being in the burglary statutes. Open each section and pick the one whose elements you can actually prove.",
      ],
      citations: [
        cite("Va. Code § 18.2-91", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-91/"),
        cite("Va. Code §§ 18.2-89, 18.2-90, and 18.2-91", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-89/", [{"label":"Open § 18.2-90","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-90/"},{"label":"Open § 18.2-91","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-91/"}]),
        cite("Va. Code §§ 18.2-121, 18.2-89, and 18.2-137", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-121/", [{"label":"Also open § 18.2-89","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-89/"},{"label":"Also open § 18.2-137","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-137/"}]),
      ],
    },
  ],
  "juvenile": [
    {
      id: "juvenile-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "Who is handled in juvenile court. A juvenile is a person under 18. Delinquency and custody decisions go to the juvenile and domestic relations district court, not to the adult general district court, unless a transfer statute actually moves the case. You do not “charge them as an adult on the street” because the offense looks serious. Transfer is a court decision under Title 16.1.",
        "What is a delinquent act, as opposed to a status problem. A delinquent act is an act that would be a crime if an adult did it. Running away, skipping school, and breaking a curfew are status matters. They can make a child a child in need of supervision or services. They are not a reason to invent a criminal code section. The definitions live in § 16.1-228.",
        "Where do you look before you take a juvenile into custody. Section 16.1-246 is its own list. It is not a copy of the adult warrantless-arrest statute. Some grounds match crimes in your presence or a detention order. Some do not. If the fact pattern is not on that list, you do not have custody authority, even if you would have arrested an adult on similar facts. Read the list.",
      ],
      citations: [
        cite("Va. Code Title 16.1, juvenile and domestic relations courts", "https://law.lis.virginia.gov/vacode/title16.1/"),
        cite("Va. Code § 16.1-228", "https://law.lis.virginia.gov/vacode/title16.1/section16.1-228/"),
        cite("Va. Code § 16.1-246", "https://law.lis.virginia.gov/vacode/title16.1/section16.1-246/"),
      ],
    },
    {
      id: "juvenile-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What do you do after custody. Section 16.1-247 tells the person who took the juvenile into custody what happens next. That includes notice to a parent, guardian, or legal custodian, and contact with the intake officer of the court service unit. Section 16.1-249 limits the places a juvenile may be confined. An adult lockup is not the default. If a statute allows a temporary stop in an adult facility, it will say so, and it will say under what conditions.",
        "How do Miranda and age interact. J.D.B. v. North Carolina says a child’s age is relevant to whether they were in custody, when the age was known or would have been objectively apparent. There is no Virginia statute that says a parent’s signature makes every statement admissible, or that the absence of a parent makes every statement worthless. Voluntariness still matters. Do not tell a juvenile that “this stays between us,” and do not interrogate a custodial juvenile without the warnings.",
        "Where may a juvenile be confined under § 16.1-249. If a juvenile is ordered to remain in detention or shelter care under § 16.1-248.1, the current places include an approved foster home, a licensed child-welfare facility, a Department-approved detention or group home if the juvenile is alleged to be delinquent, another suitable place designated by the court and approved by the Department, and a separately certified juvenile facility on a regional-jail site to the extent federal law allows. A juvenile younger than 11, even when alleged of certain listed serious acts, may not be detained in a secure detention facility under this section. No juvenile shall be detained in an adult jail except as provided in subsection D, E, F, or G. Open those subsections before you ever place a child in an adult lockup.",
      ],
      citations: [
        cite("Va. Code §§ 16.1-247 and 16.1-249", "https://law.lis.virginia.gov/vacode/title16.1/section16.1-247/", [{"label":"Also open § 16.1-249","href":"https://law.lis.virginia.gov/vacode/title16.1/section16.1-249/"}]),
        cite("J.D.B. v. North Carolina, 564 U.S. 261 (2011)", "https://www.law.cornell.edu/supremecourt/text/564/261",),
        cite("Va. Code §§ 16.1-249 and 16.1-248.1", "https://law.lis.virginia.gov/vacode/title16.1/section16.1-249/", [{"label":"Also open § 16.1-248.1","href":"https://law.lis.virginia.gov/vacode/title16.1/section16.1-248.1/"}]),
      ],
    },
  ],
  "courts-testimony": [
    {
      id: "courts-testimony-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What does each trial court hear. General district court hears misdemeanors, traffic cases, a limited band of civil cases, and preliminary hearings in felony cases. Circuit court hears felony trials and de novo appeals from general district court. The juvenile and domestic relations district court hears juvenile matters and family-abuse protective orders. The Court of Appeals and the Supreme Court of Virginia are appellate courts. You do not pick the court that feels more convenient.",
        "What is the standard at a felony preliminary hearing. Probable cause, not guilt beyond a reasonable doubt. The judge is deciding whether the case should go to circuit court. You testify to the facts that establish each element. You do not argue. If you only have a suspicion, say what you have and stop. Overstating the standard is how officers get crossed up on the stand.",
        "How do you testify. Re-read your report before you walk in. Listen to the whole question. Answer that question, then stop. “I don’t know” and “I don’t remember” are complete answers when they are true. Do not guess, do not argue with the lawyer, and do not add a detail you did not see because the story sounds better with it. If you need your report to refresh your memory, ask. Do not read from it as if it were the testimony itself until the court lets you.",
      ],
      citations: [
        cite("Va. Const. art. VI; organization of the Virginia courts", "https://www.vacourts.gov/"),
        cite("Va. Code Title 19.2, preliminary hearings", "https://law.lis.virginia.gov/vacode/title19.2/"),
        cite("Duties of a witness; Va. Code § 18.2-434 (perjury)", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-434/"),
      ],
    },
    {
      id: "courts-testimony-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What is perjury. Section 18.2-434 makes perjury a Class 5 felony: willfully swearing falsely under oath about a material matter, and also certain written declarations under penalty of perjury. Material means the fact could influence the outcome.",
        "What do you owe the prosecutor under Brady. Brady v. Maryland requires the prosecution to disclose material favorable evidence to the defense. That includes evidence that undercuts guilt and evidence that impeaches a witness. Your piece of that duty is to get the favorable information to the Commonwealth’s Attorney, including things that hurt the case: a witness who was intoxicated, a description that changed, a search you are no longer sure was lawful. You do not bury it in a notebook.",
        "When can a certificate of analysis come in under § 19.2-187. In a criminal hearing or trial, a duly attested certificate of analysis from a person in a listed laboratory, or a person licensed as the section describes, is admissible as evidence of the facts and results stated, if the filing and notice rules are met. That includes filing with the clerk at least seven days before a proceeding in the situations the section names, or satisfying § 19.2-187.1 when the accused has not objected. Open both sections. A lab sheet in your pocket, never filed, is not automatically in evidence.",
      ],
      citations: [
        cite("Va. Code § 18.2-434", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-434/"),
        cite("Brady v. Maryland, 373 U.S. 83 (1963)", "https://www.law.cornell.edu/supremecourt/text/373/83",),
        cite("Va. Code § 19.2-187", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-187/"),
      ],
    },
  ],
  "evidence": [
    {
      id: "evidence-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What is your job with evidence. Collect it, identify it, and keep it in the condition you found it, as far as safety and aid allow. You are not the person who decides weight. A jury does that. If you move something, you need a reason you can say out loud: a weapon under a person you are treating, a hazard, a piece of evidence that weather is about to destroy. “I was curious” is not a reason.",
        "What is a chain of custody. A chain of custody is the account of every person who had the item, when they had it, where it was, and that it is the same item in the same condition. Rule 2:901 requires enough evidence that the item is what you claim it is. A gap — an hour in a personal car, a locker with no log, a bag you cannot say you sealed — is the cross-examination. Write the transfer when it happens, not at the end of the shift from memory.",
        "Who has to be able to testify about the item. Each person who handled it should be able to say what they did. You do not need every person in the agency. You do need the people who actually possessed it. “Somebody at the station took it” is not a link. If you hand a wallet to a partner, that partner is now in the chain, and the report should say so.",
      ],
      citations: [
        cite("Crime-scene practice; Va. Sup. Ct. R. 2:901 on authentication", "https://www.vacourts.gov/courts/scv/rulesofcourt.pdf",),
        cite("Va. Sup. Ct. R. 2:901", "https://www.vacourts.gov/courts/scv/rulesofcourt.pdf",),
      ],
    },
    {
      id: "evidence-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "When do you photograph before you touch. Before you move an item, if you can do it safely. The photograph shows where it was. Then you move it, and you write why. Aid comes before photographs when a person is hurt and the item is in the way. A gun under a bleeding patient gets moved. A gun on an empty floor, with the scene safe, gets photographed first.",
        "What is hearsay, in one sentence you can use. Hearsay is an out-of-court statement offered to prove that what it says is true. “The neighbor told me the driver ran the light” is the neighbor’s statement. If you did not see the light, your report should say who told you, not “the driver ran the light” as if you saw it. There are exceptions. You do not need to recite them on the street. You do need to label other people’s words as other people’s words.",
        "How does a certificate of analysis fit into the evidence file. The chain of custody still has to get the item to a listed laboratory and back. Section 19.2-187 then decides when the written certificate can stand in at a hearing or trial for the facts and results it states, if it is duly attested and the filing or § 19.2-187.1 notice rules are met. A perfect chain does not skip those filing rules, and a filed certificate does not repair a broken chain. Do both jobs, and open the current section for the listed laboratories and the seven-day filing path.",
      ],
      citations: [
        cite("Crime-scene practice; condition and location as part of authentication", "https://www.vacourts.gov/courts/scv/rulesofcourt.pdf",),
        cite("Va. Sup. Ct. R. 2:802", "https://www.vacourts.gov/courts/scv/rulesofcourt.pdf",),
        cite("Va. Code § 19.2-187", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-187/"),
      ],
    },
  ],
  "homicide": [
    {
      id: "homicide-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What is aggravated murder under current Virginia law. Section 18.2-31 is titled aggravated murder, not capital murder. It is a Class 1 felony: a willful, deliberate, and premeditated killing in one of the listed circumstances, such as murder for hire, murder in the commission of robbery or attempted robbery, or the killing of a law-enforcement officer. Open the section and use the current list. Do not write “capital murder” on a charge sheet.",
        "What is a Class 1 felony punishment. Section 18.2-10(a) sets imprisonment for life, and a fine of not more than $100,000, for a Class 1 felony. A person who was 18 or older at the time of the offense and is sentenced to life is not eligible for parole, good-conduct or earned sentence credits, or the listed conditional-release statutes. Confirm the current subsection before you explain a sentence.",
        "How does § 18.2-32 split first- and second-degree murder. Murder other than aggravated murder, by poison, lying in wait, imprisonment, starving, or by any willful, deliberate, and premeditated killing, or in the commission or attempt of listed felonies (arson, rape, robbery, burglary, abduction, and the sex offenses named in the section), except as provided in § 18.2-31, is first-degree murder, a Class 2 felony. All murder other than aggravated murder and first-degree murder is second-degree murder, punishable by five to 40 years.",
      ],
      citations: [
        cite("Va. Code § 18.2-31", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-31/"),
        cite("Va. Code § 18.2-10", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-10/"),
        cite("Va. Code §§ 18.2-32 and 18.2-31", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-32/", [{"label":"Also open § 18.2-31","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-31/"}]),
      ],
    },
    {
      id: "homicide-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What is felony homicide. Section 18.2-33 is the accidental killing, contrary to the intention of the parties, while in the prosecution of a felonious act other than the felonies specified in §§ 18.2-31 and 18.2-32. It is murder of the second degree, punishable by five to 40 years. If the underlying felony is already in the first-degree or aggravated-murder lists, do not force the case into § 18.2-33.",
        "How are voluntary and involuntary manslaughter punished. Section 18.2-35 makes voluntary manslaughter a Class 5 felony. Section 18.2-36 makes involuntary manslaughter a Class 5 felony. A Class 5 felony under § 18.2-10(e) is one to 10 years, or, in the court’s or jury’s discretion, up to 12 months in jail and a fine of up to $2,500, either or both. The mental-state difference is still a common-law question you study with the cases; the grades are in these sections.",
        "When is a DUI death involuntary manslaughter. Section 18.2-36.1(A) makes it involuntary manslaughter to unintentionally cause another person’s death as a result of driving under the influence in violation of clause (ii), (iii), or (iv) of § 18.2-266, or a substantially similar local ordinance. If the conduct was also so gross, wanton, and culpable as to show a reckless disregard for human life, subsection B is aggravated involuntary manslaughter: one to 20 years, with a one-year mandatory minimum.",
      ],
      citations: [
        cite("Va. Code §§ 18.2-33, 18.2-31, and 18.2-32", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-33/", [{"label":"Also open § 18.2-31","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-31/"},{"label":"Also open § 18.2-32","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-32/"}]),
        cite("Va. Code §§ 18.2-35 and 18.2-36", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-35/", [{"label":"Also open § 18.2-36","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-36/"}]),
        cite("Va. Code §§ 18.2-36.1 and 18.2-266", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-36.1/", [{"label":"Also open § 18.2-266","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-266/"}]),
      ],
    },
  ],
  "firearms": [
    {
      id: "firearms-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What is brandishing under § 18.2-282. It is unlawful to point, hold, or brandish a firearm, an air or gas-operated weapon, or an object similar in appearance, whether it can be fired or not, in a manner that reasonably induces fear in another, or to hold such a weapon in a public place in a manner that reasonably induces fear of being shot or injured. Excusable or justifiable self-defense is carved out. It is a Class 1 misdemeanor, or a Class 6 felony if it happens on school property or on public property within 1,000 feet of that school property.",
        "What is the baseline concealed-weapon rule. Section 18.2-308(A) makes it a Class 1 misdemeanor to carry about the person, hidden from common observation, a listed weapon, including a pistol or revolver and the other listed knives and instruments. A second conviction is a Class 6 felony; a third or subsequent is a Class 5 felony. A valid concealed-handgun permit is an affirmative defense to the handgun clause. The section does not apply while a person is in his own place of abode or its curtilage, and it has a long list of other exceptions. Open the current list.",
        "What does § 18.2-308.2 forbid a convicted felon to do. It is a Class 6 felony for a convicted felon — and for certain people with listed juvenile adjudications — to knowingly and intentionally possess or transport a firearm or ammunition, a stun weapon, or explosive material, or to carry a concealed weapon of the § 18.2-308(A) type. A prior violent felony as defined in § 17.1-805 brings a five-year mandatory minimum when the person possesses or transports a firearm. There is a narrow stun-weapon exception in the residence or curtilage. Open the section for the juvenile clauses and the restoration process.",
      ],
      citations: [
        cite("Va. Code § 18.2-282", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-282/"),
        cite("Va. Code § 18.2-308", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-308/"),
        cite("Va. Code § 18.2-308.2", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-308.2/"),
      ],
    },
    {
      id: "firearms-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What is the use or display of a firearm in a felony. Section 18.2-53.1 makes it a separate felony to use or attempt to use a pistol, shotgun, rifle, or other firearm, or to display it in a threatening manner, while committing or attempting to commit the felonies listed in the section, including murder, rape, robbery, carjacking, burglary, and malicious wounding. A first conviction has a three-year mandatory minimum; a later one has a five-year mandatory minimum. The sentence runs consecutively with the primary felony.",
        "What does § 18.2-308.1 cover on school property. Section 18.2-308.1 prohibits possession of a firearm, a stun weapon, or other listed weapons on school property. The grades and the exceptions are in the current section, including any law-enforcement and other listed exemptions. Open the section before you write a school-grounds weapons charge; do not recite an old exception from memory.",
        "How do §§ 18.2-279 and 18.2-56.1 differ from brandishing. Section 18.2-279 punishes discharging a firearm or a missile within or at a building or dwelling house. Section 18.2-56.1 punishes reckless handling of firearms, including reckless handling while hunting. These are not the same as pointing a weapon to induce fear under § 18.2-282. Read the conduct: a shot into a house, a reckless handling, or a brandish may be three different statutes. Open each section for the current grade.",
      ],
      citations: [
        cite("Va. Code § 18.2-53.1", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-53.1/"),
        cite("Va. Code § 18.2-308.1", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-308.1/"),
        cite("Va. Code §§ 18.2-279 and 18.2-56.1", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-279/", [{"label":"Also open § 18.2-56.1","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-56.1/"}]),
      ],
    },
  ],
  "controlled-substances": [
    {
      id: "controlled-substances-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What does § 18.2-250 punish. It is unlawful to possess a controlled substance except as authorized in the Drug Control Act. The grade follows the schedule: a Schedule I or II substance is generally a Class 5 felony (with a listed cannabimimetic-agent exception). Schedules III through VI step down through misdemeanor classes. Open the current subsections for the schedule that is in your case. Do not charge marijuana under the repealed § 18.2-250.1.",
        "What does current § 18.2-248 forbid. The version effective until July 1, 2027 makes it unlawful, except as authorized in the Drug Control Act, to manufacture, sell, give, distribute, or possess with intent to manufacture, sell, give, or distribute a controlled substance or an imitation controlled substance. The penalty tables are long and quantity-specific. Open the current section, and do not use a post-July 1, 2027 version as if it were already in force.",
        "How much marijuana may a person 21 or older possess in public under § 4.1-1100. A person 21 or older may lawfully possess on his person or in any public place not more than two ounces of marijuana, or an equivalent amount of marijuana product set by Board regulation. Possessing more than that amount, but not enough to hit the higher criminal tiers, is generally a civil penalty of no more than $25, except as the same section otherwise provides.",
      ],
      citations: [
        cite("Va. Code § 18.2-250", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-250/"),
        cite("Va. Code § 18.2-248", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-248/"),
        cite("Va. Code § 4.1-1100", "https://law.lis.virginia.gov/vacode/title4.1/section4.1-1100/"),
      ],
    },
    {
      id: "controlled-substances-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "When does public marijuana possession become a crime for an adult. Except for possession in a residence or by a licensee in the course of marijuana-establishment duties, more than four ounces but not more than one pound on the person or in a public place is a Class 3 misdemeanor, and a second or subsequent offense is a Class 2 misdemeanor. More than one pound is a felony punishable by one to 10 years and a fine of not more than $250,000, or both. Stay inside § 4.1-1100. The old simple-possession statute, § 18.2-250.1, is repealed.",
        "What is the school-property drug rule in current § 18.2-255.2. The version effective until July 1, 2027 makes it unlawful to manufacture, sell, or distribute, or to possess with intent to sell, give, or distribute, a controlled substance, an imitation controlled substance, or marijuana upon listed properties, including a school or a clearly marked licensed child day center, public property or property open to public use within 1,000 feet of that property, a school bus, and other listed places. Open the current list and the penalty subsection. Do not treat every possession of two ounces of marijuana by a 21-year-old as this felony enhancement.",
        "How do you tell possession from possession with intent. Section 18.2-250 is simple possession. Section 18.2-248 is manufacturing, selling, giving, distributing, or possessing with that intent. Intent can be proved by facts, not by a hunch: quantity, packaging, scales, a price list, or an exchange of money. For an imitation controlled substance, the current § 18.2-248(B) lets the court consider whether a distribution included a demand for money or property, and whether the amount was substantially greater than a reasonable estimate of the market value of the finished form. Open both sections before you up-charge.",
      ],
      citations: [
        cite("Va. Code § 4.1-1100", "https://law.lis.virginia.gov/vacode/title4.1/section4.1-1100/"),
        cite("Va. Code § 18.2-255.2", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-255.2/"),
        cite("Va. Code §§ 18.2-248 and 18.2-250", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-248/", [{"label":"Also open § 18.2-250","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-250/"}]),
      ],
    },
  ],
  "abduction": [
    {
      id: "abduction-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What is abduction under § 18.2-47(A). A person who, by force, intimidation, or deception, and without legal justification or excuse, seizes, takes, transports, detains, or secretes another person with the intent to deprive that person of personal liberty, or to withhold or conceal the person from someone lawfully entitled to the person’s charge, is guilty of abduction. The Code says “abduction” and “kidnapping” are synonymous. Law-enforcement officers acting in the performance of duty are carved out.",
        "What are the ordinary grades in § 18.2-47. Except as provided in subsection D, abduction of a minor is a Class 2 felony. Abduction for which no punishment is otherwise prescribed is a Class 5 felony. Subsection B also covers forced labor, including certain immigration-document threats as intimidation. If a more specific abduction statute, such as § 18.2-48, applies, use that grade instead.",
        "How does subsection D treat some custody disputes. If the subsection A offense is committed by a parent or a family or household member, as defined in § 16.1-228, who has been ordered custody or visitation of the person abducted, and the conduct is punishable as contempt in a pending proceeding, it is a Class 1 misdemeanor in addition to contempt. If that person also removes the abducted person from the Commonwealth, it is a Class 6 felony in addition to contempt. This is not a free pass, and it is not the same as a stranger abduction.",
      ],
      citations: [
        cite("Va. Code § 18.2-47", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-47/"),
        cite("Va. Code §§ 18.2-47 and 18.2-48", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-47/", [{"label":"Also open § 18.2-48","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-48/"}]),
        cite("Va. Code §§ 18.2-47 and 16.1-228", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-47/", [{"label":"Also open § 16.1-228","href":"https://law.lis.virginia.gov/vacode/title16.1/section16.1-228/"}]),
      ],
    },
    {
      id: "abduction-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What does § 18.2-48 add. Abduction (i) with intent to extort money or a pecuniary benefit, (ii) with intent to defile, (iii) of a child under 16 for concubinage or prostitution, (iv) of any person for prostitution, or (v) of a minor for manufacturing child pornography, is a Class 2 felony. For (ii) through (v), if the active sentence is less than life, the court also imposes a suspended sentence of no less than 40 years, suspended for the rest of the defendant’s life, subject to revocation.",
        "What does § 18.2-49 punish. It is a Class 5 felony to (1) threaten or attempt to abduct any person with intent to extort money or a pecuniary benefit; (2) assist or aid in the abduction of, or threaten to abduct, a person with intent to defile; or (3) assist or aid in the abduction of, or threaten to abduct, a child under 16 for concubinage or prostitution. A threat or an attempt can be enough. You do not have to wait for a completed § 18.2-48 abduction.",
        "Does an officer “abduct” someone by making a lawful arrest. Section 18.2-47(C) says the section does not apply to any law-enforcement officer in the performance of his duty. A lawful arrest, a lawful detention, or a lawful transport is not charged as abduction. An unlawful detention is a different problem, and it is not cured by slapping an abduction label on a bad stop without reading the elements and the carve-out.",
      ],
      citations: [
        cite("Va. Code § 18.2-48", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-48/"),
        cite("Va. Code § 18.2-49", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-49/"),
        cite("Va. Code § 18.2-47", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-47/"),
      ],
    },
  ],
  "fraud-identity": [
    {
      id: "fraud-identity-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What is obtaining money by false pretense. Section 18.2-178(A) says that a person who, by any false pretense or token, and with intent to defraud, obtains from any person money, a gift certificate, or other property that may be the subject of larceny, is deemed guilty of larceny of that property. If the person obtains, with that intent, a signature to a writing whose false making would be forgery, it is a Class 4 felony.",
        "How is that different from larceny by taking. Ordinary larceny starts with a trespassory taking of someone else’s property. False pretenses starts with a lie, a token, or a trick, plus intent to defraud, that causes the victim to hand the property over. The statute then treats that obtaining as larceny, so the grand and petit lines in §§ 18.2-95 and 18.2-96 still matter for the property itself. The signature clause is its own Class 4 felony.",
        "What is identity theft under § 18.2-186.3. It is unlawful, without authorization or permission of the person who is the subject of the identifying information, and with the intent to defraud, to obtain, record, or access non-public identifying information, or to obtain money, credit, loans, goods, services, or identification documents through that information, including while impersonating a law-enforcement or other listed official. A separate subsection covers obtaining such information with the intent to sell or distribute it. Open the section for the current grades and the restitution rules. Do not treat every misdialed account login as this felony without the intent element.",
      ],
      citations: [
        cite("Va. Code § 18.2-178", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-178/"),
        cite("Va. Code §§ 18.2-178, 18.2-95, and 18.2-96", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-178/", [{"label":"Also open § 18.2-95","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-95/"},{"label":"Also open § 18.2-96","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-96/"}]),
        cite("Va. Code § 18.2-186.3", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-186.3/"),
      ],
    },
    {
      id: "fraud-identity-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What does § 18.2-172 cover. Section 18.2-172 punishes forging, or uttering a forged writing, of writings other than the public records and coin or bank-note writings covered in nearby sections. Open the section for the current elements and grade. If the writing is a public record, start with § 18.2-168 instead. If the writing is a coin or bank note, start with § 18.2-170.",
        "What is forgery of public records. Section 18.2-168 is the statute for forging public records. It is a different starting point from forging “other writings” under § 18.2-172. Open § 18.2-168 for the current grade and the list of records it covers. A court paper, a vital record, or a similar official writing belongs here until the section itself says otherwise.",
        "Why does venue matter in a false-pretense case. Section 18.2-178(B) lets the trial be in the county or city where any act was performed in furtherance of the offense, or where the accused resided at the time of the offense. That is broader than “only where the money changed hands.” Still file where the statute actually puts venue, and do not invent a county because it is convenient for the investigator.",
      ],
      citations: [
        cite("Va. Code §§ 18.2-172 and 18.2-168", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-172/", [{"label":"Also open § 18.2-168","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-168/"}]),
        cite("Va. Code § 18.2-168", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-168/"),
        cite("Va. Code § 18.2-178", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-178/"),
      ],
    },
  ],
  "trespass-disorderly": [
    {
      id: "trespass-disorderly-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What is trespass after being forbidden. Section 18.2-119 makes it a Class 1 misdemeanor to go upon or remain upon the lands, buildings, or premises of another, or any portion of them, after having been forbidden to do so, orally or in writing, by the owner, lessee, custodian, or agent, or by a posted sign that can reasonably be seen, or after being prohibited by a listed court protective or custody order that has been served. Authority of law is a defense built into the opening words.",
        "What is § 18.2-121 for. It punishes entering the property of another for the purpose of damaging it, or for other listed purposes in the current section. It is not a substitute for ordinary “you were told not to come back” trespass under § 18.2-119. Open § 18.2-121 for the current purposes and grades, including any hate-crime enhancement that the section itself states.",
        "What is disorderly conduct, and what does it not include. Section 18.2-415 is a Class 1 misdemeanor, with a cap that the punishment shall not exceed a Class 1 misdemeanor. It requires intent to cause public inconvenience, annoyance, or alarm, or recklessly creating a risk of that, plus one of the listed public-place, funeral, meeting, or school disruptions, including a direct tendency to cause acts of violence. Subsection B says the prohibited conduct does not include the utterance or display of any words, or conduct otherwise made punishable under Title 18.2. If you have an assault, a threat, or another specific crime, charge that instead.",
      ],
      citations: [
        cite("Va. Code § 18.2-119", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-119/"),
        cite("Va. Code § 18.2-121", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-121/"),
        cite("Va. Code § 18.2-415", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-415/"),
      ],
    },
    {
      id: "trespass-disorderly-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What is stalking under § 18.2-60.3. A person who, on more than one occasion, engages in conduct, in person or by other means including mail, telephone, or electronic communication, directed at another person, with the intent to place that person in reasonable fear of death, criminal sexual assault, or bodily injury, or when the person knows or reasonably should know the conduct places the other person in that fear, as to the other person or a family or household member, is guilty of a Class 1 misdemeanor. A second offense within five years is a Class 6 felony. Law-enforcement officers and certain registered private investigators acting in the course of duty are carved out.",
        "What is a protective-order violation under § 18.2-60.4. Violating a protective order issued under § 19.2-152.8, 19.2-152.9, or 19.2-152.10 is a Class 1 misdemeanor, and a conviction bars a finding of contempt for the same act. Later offenses, and violations while knowingly armed with a firearm or other deadly weapon, have enhanced grades and mandatory minimums in the current subsections. Family-abuse orders under Title 16.1 have their own parallel paths. Open the section that matches the order you are holding.",
        "How does property damage under § 18.2-137 fit. Unlawful destruction, defacing, damage, or removal of another’s property, without intent to steal, is a Class 3 misdemeanor in subsection A, with a possible dismissal if the owner is fully paid and files the required affidavit. If the person is not the owner and acts intentionally, subsection B is a Class 1 misdemeanor when the value or damage is less than $1,000, and a Class 6 felony at $1,000 or more. Value can be shown by fair-market repair cost or replacement value.",
      ],
      citations: [
        cite("Va. Code § 18.2-60.3", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-60.3/"),
        cite("Va. Code §§ 18.2-60.4 and 19.2-152.8", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-60.4/", [{"label":"Also open § 19.2-152.8","href":"https://law.lis.virginia.gov/vacode/title19.2/section19.2-152.8/"}]),
        cite("Va. Code § 18.2-137", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-137/"),
      ],
    },
  ],
  "traffic-essentials": [
    {
      id: "traffic-essentials-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What is the general reckless-driving rule. Section 46.2-852 says that, irrespective of the maximum speeds permitted by law, any person who drives a vehicle on any highway recklessly, or at a speed or in a manner so as to endanger the life, limb, or property of any person, is guilty of reckless driving. Other sections in the same article list specific reckless-driving acts. This section is the general definition; open the current penalty section before you quote a class or a license consequence.",
        "What is eluding under § 46.2-817. If a person has received a visible or audible signal from a law-enforcement officer to stop, and then drives in willful and wanton disregard of that signal, or attempts to escape or elude the officer on foot, in the vehicle, or by any other means, it is a Class 2 misdemeanor. If the person drives in willful and wanton disregard so as to interfere with or endanger the operation of the law-enforcement vehicle or endanger a person, it is a Class 6 felony. If an officer is killed as a direct and proximate result of a subsection B pursuit, it is a Class 4 felony. A reasonable belief that the pursuer was not an officer is an affirmative defense to A and B.",
        "What must a driver do after a crash with injury, death, or damage to attended property. Section 46.2-894 requires an immediate stop as close to the scene as possible without obstructing traffic, a report of name, address, license number, and registration to law enforcement or to the injured person, the other driver or occupant, or the custodian of damaged property, and reasonable assistance to an injured person, including transport for medical care if it is apparent or requested. If the driver is prevented by injuries, the driver must comply as soon as reasonably possible.",
      ],
      citations: [
        cite("Va. Code § 46.2-852", "https://law.lis.virginia.gov/vacode/title46.2/section46.2-852/"),
        cite("Va. Code § 46.2-817", "https://law.lis.virginia.gov/vacode/title46.2/section46.2-817/"),
        cite("Va. Code § 46.2-894", "https://law.lis.virginia.gov/vacode/title46.2/section46.2-894/"),
      ],
    },
    {
      id: "traffic-essentials-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What are the crash-duty grades. A violation of § 46.2-894 is a Class 5 felony if the accident results in injury or death of any person, or in more than $1,000 of damage to property. It is a Class 1 misdemeanor if the accident results in damage of $1,000 or less to property. The dollar line is about property damage; injury or death is already in the felony clause, without a dollar amount.",
        "What does § 46.2-301 forbid. It is unlawful to drive after the driver’s license, learner’s permit, or privilege to drive has been suspended or revoked, or after the person has been directed not to drive, or forbidden to drive, as the current section states. The section also has impoundment rules and listed exceptions. Open the current text for the grade that matches the facts, and do not confuse this with a mere no-operator’s-license case under a different section.",
        "Is a traffic infraction the same as a crime. Section 18.2-8 says offenses are felonies or misdemeanors, and that traffic infractions are violations of public order as defined in § 46.2-100 and are not deemed to be criminal in nature. Reckless driving, eluding, and the crash-duty felonies and misdemeanors in this unit are not “just infractions.” Read the statute you are charging. If it is an infraction, say so. If it is a misdemeanor or a felony, do not downgrade it in the report to make the stop sound lighter.",
      ],
      citations: [
        cite("Va. Code § 46.2-894", "https://law.lis.virginia.gov/vacode/title46.2/section46.2-894/"),
        cite("Va. Code § 46.2-301", "https://law.lis.virginia.gov/vacode/title46.2/section46.2-301/"),
        cite("Va. Code §§ 18.2-8 and 46.2-852", "https://law.lis.virginia.gov/vacode/title18.2/section18.2-8/", [{"label":"Also open § 46.2-852","href":"https://law.lis.virginia.gov/vacode/title46.2/section46.2-852/"}]),
      ],
    },
  ],
  "emergency-custody": [
    {
      id: "emergency-custody-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "When may a magistrate issue an emergency custody order. Current § 37.2-808, the version that expires July 1, 2027, lets a magistrate issue an ECO, on the sworn petition of a responsible person or a treating physician, or on the magistrate’s own motion, when there is probable cause to believe the person (i) has a mental illness and, as a result, there is a substantial likelihood that in the near future the person will cause serious physical harm to himself or others, as evidenced by recent behavior causing, attempting, or threatening harm and other relevant information, or will suffer serious harm due to a lack of capacity to protect himself or provide basic human needs, (ii) is in need of hospitalization or treatment, and (iii) is unwilling or incapable of volunteering. A court may also issue under the statute the section cites. Open the version in force on the date of the order.",
        "What happens after an ECO is issued. A person for whom an ECO is issued is taken into custody and transported to a convenient location to be evaluated for whether the person meets the criteria for temporary detention under § 37.2-809. The evaluation is made by a person designated by the community services board, or a certified evaluator, who is skilled in the diagnosis and treatment of mental illness and who has completed a certification program approved by the Department. This is not a criminal arrest, and it is not a substitute for an arrest when a crime is also afoot.",
        "What may a magistrate consider on probable cause for an ECO. In addition to the petition, the magistrate may consider recommendations of a treating or examining physician or psychologist licensed in Virginia, if available; past actions of the person; past mental-health treatment; relevant hearsay; and other information the current subsection lists. Hearsay is not automatically barred in this probable-cause decision. Still, the statutory criteria have to be met. A hunch is not probable cause.",
      ],
      citations: [
        cite("Va. Code § 37.2-808", "https://law.lis.virginia.gov/vacode/title37.2/section37.2-808/"),
        cite("Va. Code §§ 37.2-808 and 37.2-809", "https://law.lis.virginia.gov/vacode/title37.2/section37.2-808/", [{"label":"Also open § 37.2-809","href":"https://law.lis.virginia.gov/vacode/title37.2/section37.2-809/"}]),
      ],
    },
    {
      id: "emergency-custody-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "How is a TDO different from an ECO. A temporary detention order under current § 37.2-809 is the next, more formal inpatient step after the ECO evaluation, with its own issuance and execution rules and its own time limits. LIS currently carries a version that expires July 1, 2027, and a later version. Use the version in force, and do not recite hours or facilities from a retired form. The ECO gets the person evaluated; the TDO is a different order.",
        "Can you use an ECO as a shortcut around a criminal warrant. No. Section 37.2-808 is a civil mental-health custody statute. If you have probable cause of a crime, you follow Title 19.2. If you have probable cause for an ECO, you follow Title 37.2. You may have both problems at once, but you do not relabel an arrest as an ECO to avoid a magistrate on the criminal charge, and you do not relabel an ECO as an arrest to skip the mental-health criteria.",
      ],
      citations: [
        cite("Va. Code § 37.2-809", "https://law.lis.virginia.gov/vacode/title37.2/section37.2-809/"),
        cite("Va. Code §§ 37.2-808 and 19.2-81", "https://law.lis.virginia.gov/vacode/title37.2/section37.2-808/", [{"label":"Also open § 19.2-81","href":"https://law.lis.virginia.gov/vacode/title19.2/section19.2-81/"}]),
      ],
    },
  ],
  "edwards-invocation": [
    {
      id: "edwards-invocation-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What is the Edwards rule. Once a suspect in custody clearly asks for a lawyer, interrogation must stop. It may not start again until a lawyer is present, unless the suspect himself starts further communication about the investigation. The request has to be clear enough that a reasonable officer would understand it as a request for counsel.",
        "Who can “reinitiate” after a request for counsel. The suspect. An officer who comes back later and asks, “Have you changed your mind?” is starting the questioning again, and that is not reinitiation by the suspect. If the suspect asks you a question about the investigation, write down his exact words, and get a fresh waiver before any interrogation.",
        "Does the Edwards rule last forever. No. Maryland v. Shatzer held that if there is a break in custody of at least 14 days, the Edwards protection ends, and officers may try to question the suspect again after fresh warnings. A suspect who is moved from the station to the general jail population and stays there is treated as having returned to normal life for this purpose.",
      ],
      citations: [
        cite("Edwards v. Arizona, 451 U.S. 477 (1981)", "https://www.law.cornell.edu/supremecourt/text/451/477",),
        cite("Maryland v. Shatzer, 559 U.S. 98 (2010)", "https://www.courtlistener.com/opinion/1734/maryland-v-shatzer/",),
      ],
    },
    {
      id: "edwards-invocation-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "If a suspect just stays silent, has he invoked the right to remain silent. Not by silence alone. Berghuis v. Thompkins held that a suspect who wants to invoke the right to remain silent must do so clearly. A suspect who understood the warnings and then answered questions after a long silence was found to have waived the right. Best practice is still to ask a short clarifying question when a statement is unclear, and to write down exactly what was said.",
        "Does a request for a lawyer also cover later questioning about a different crime. Yes. Arizona v. Roberson held that once a suspect asks for counsel, officers may not question him about a separate offense either, unless counsel is present or the suspect reinitiates. The request is not limited to the crime you first mentioned.",
        "Can a suspect ask for a lawyer before he is in custody. The Edwards protection is tied to custodial interrogation. A person who is not in custody and says “I want a lawyer” has not triggered Edwards, because Miranda itself applies only to custodial interrogation. Once he is in custody, though, treat any clear request for counsel seriously, stop questioning, and document it.",
      ],
      citations: [
        cite("Berghuis v. Thompkins, 560 U.S. 370 (2010)", "https://tile.loc.gov/storage-services/service/ll/usrep/usrep560/usrep560370/usrep560370.pdf",),
        cite("Arizona v. Roberson, 486 U.S. 675 (1988)", "https://www.law.cornell.edu/supremecourt/text/486/675",),
        cite("Miranda v. Arizona, 384 U.S. 436 (1966); Edwards v. Arizona, 451 U.S. 477 (1981)", "https://www.law.cornell.edu/supremecourt/text/384/436", [{"label":"Read 451 U.S. 477","href":"https://www.law.cornell.edu/supremecourt/text/451/477"}]),
      ],
    },
  ],
  "domestic-procedure": [
    {
      id: "domestic-procedure-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "When may you arrest without a warrant for domestic assault and battery or a protective-order violation. Section 19.2-81.3(A) lets an officer arrest without a warrant for an alleged violation of § 18.2-57.2 (assault and battery against a family or household member), § 18.2-60.4, or § 16.1-253.2 (protective-order violations), whether or not it happened in the officer’s presence. The arrest must rest on probable cause, personal observations, the reasonable complaint of a person who saw it, or personal investigation.",
        "Who is the “predominant physical aggressor,” and must you arrest that person. With probable cause of a violation of § 18.2-57.2 or § 16.1-253.2, the officer shall arrest the person he has probable cause to believe, on the totality of the circumstances, was the predominant physical aggressor, unless special circumstances dictate another course. The statute lists the factors: who was the first aggressor; protection of the health and safety of family and household members; prior complaints of family abuse; the relative severity of the injuries; whether injuries were inflicted in self-defense; witness statements; and other observations.",
        "What must you do on a family-abuse call even if nobody is arrested. Section 19.2-81.3(D): regardless of whether an arrest is made, the officer shall file a written report with his department. It states whether any arrests were made and, where required, includes a written statement of the special circumstances that dictated a course other than arrest. The officer also gives the allegedly abused person, orally and in writing, information about legal and community resources.",
      ],
      citations: [
        cite("Va. Code §§ 19.2-81.3, 18.2-57.2, 18.2-60.4, and 16.1-253.2", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-81.3/", [{"label":"Also open § 18.2-57.2","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-57.2/"},{"label":"Also open § 16.1-253.2","href":"https://law.lis.virginia.gov/vacode/title16.1/section16.1-253.2/"},{"label":"Open § 18.2-60.4","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-60.4/"}]),
        cite("Va. Code § 19.2-81.3", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-81.3/"),
      ],
    },
    {
      id: "domestic-procedure-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "When do you petition for an emergency protective order after a domestic arrest. Section 19.2-81.3(E): in every case of an arrest under that section for a violation of § 18.2-57.2, the officer shall petition for an emergency protective order under § 16.1-253.4 when the arrested person is brought before the magistrate, unless the arrested person is a minor. Even without an arrest, if the officer has probable cause to believe a danger of acts of family abuse exists, the officer shall seek an emergency protective order, again unless the suspected abuser is a minor.",
        "How long does a family-abuse emergency protective order last. Under § 16.1-253.4, an emergency protective order expires at 11:59 p.m. on the third day after it is issued. If that falls on a day the court is not in session, it is extended to 11:59 p.m. on the next day the juvenile and domestic relations district court is in session. The order can bar family abuse, bar contact, and give the household member possession of the home. A judge or magistrate issues it; the officer asks for it.",
        "What is the other emergency protective order, and what happens if someone violates an order. Section 19.2-152.8 is the emergency protective order for an act of violence, force, or threat that is not limited to family abuse, and it has the same three-day timing. Violating a family-abuse protective order is charged under § 16.1-253.2, and violating a § 19.2-152.8, 19.2-152.9, or 19.2-152.10 order under § 18.2-60.4. Both are generally Class 1 misdemeanors, with higher penalties for repeat violations and for violations while armed. Section 18.2-308.1:4 separately bars a person subject to a protective order from purchasing or transporting a firearm while the order is in effect.",
      ],
      citations: [
        cite("Va. Code §§ 19.2-81.3 and 16.1-253.4", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-81.3/", [{"label":"Also open § 16.1-253.4","href":"https://law.lis.virginia.gov/vacode/title16.1/section16.1-253.4/"}]),
        cite("Va. Code § 16.1-253.4", "https://law.lis.virginia.gov/vacode/title16.1/section16.1-253.4/"),
        cite("Va. Code §§ 19.2-152.8, 16.1-253.2, 18.2-60.4, and 18.2-308.1:4", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-152.8/", [{"label":"Also open § 16.1-253.2","href":"https://law.lis.virginia.gov/vacode/title16.1/section16.1-253.2/"},{"label":"Also open § 18.2-60.4","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-60.4/"},{"label":"Also open § 18.2-308.1:4","href":"https://law.lis.virginia.gov/vacode/title18.2/section18.2-308.1:4/"}]),
      ],
    },
  ],
  "search-of-persons": [
    {
      id: "search-of-persons-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "How is a Terry frisk different from a search incident to arrest. A frisk is a limited pat-down of the outer clothing for weapons, allowed only when you reasonably suspect the person is armed and dangerous. A search incident to arrest comes after a lawful custodial arrest and is a full search of the person. Do not call a full search a frisk, and do not turn a frisk into a search for evidence.",
        "What does United States v. Robinson allow. When an officer makes a lawful custodial arrest, he may search the person as an incident of that arrest. The authority comes from the lawful arrest itself; the officer does not need a separate reason to believe the person has a weapon or evidence. The search still has to be reasonable in the way it is carried out.",
        "How far around the arrested person may a search incident to arrest reach. Chimel v. California limited the search to the arrestee’s person and the area within his immediate control, the area where he might grab a weapon or destroy evidence. It does not justify searching the whole house. Once the person is secured and can no longer reach the area, the reason for searching it is weaker, and you look for another lawful basis.",
      ],
      citations: [
        cite("Terry v. Ohio, 392 U.S. 1 (1968); United States v. Robinson, 414 U.S. 218 (1973)", "https://www.law.cornell.edu/supremecourt/text/392/1", [{"label":"Read 414 U.S. 218","href":"https://www.law.cornell.edu/supremecourt/text/414/218"}]),
        cite("United States v. Robinson, 414 U.S. 218 (1973)", "https://www.law.cornell.edu/supremecourt/text/414/218",),
        cite("Chimel v. California, 395 U.S. 752 (1969)", "https://www.law.cornell.edu/supremecourt/text/395/752",),
      ],
    },
    {
      id: "search-of-persons-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What is the plain view doctrine. Horton v. California: if an officer is lawfully present and sees an item whose incriminating character is immediately apparent, and he has lawful access to it, he may seize it without a warrant. It does not let you move things around or open containers to find out what something is.",
        "What does the “plain feel” rule add during a frisk. Minnesota v. Dickerson: during a lawful frisk, if the officer feels an object whose identity as contraband is immediately apparent, he may seize it. If he has to squeeze, slide, or manipulate the object to figure out what it is, that further search is not allowed.",
        "What does the exclusionary rule mean for evidence from an unlawful search. Mapp v. Ohio applied the exclusionary rule to the states: evidence obtained through a search or seizure that violates the Fourth Amendment can be kept out of the state criminal trial. Virginia also lets a person aggrieved by an unlawful search move to suppress the seized property under § 19.2-60. Getting the search right on the street is what protects the case.",
      ],
      citations: [
        cite("Plain view doctrine, Horton v. California, 496 U.S. 128 (1990)", "https://www.law.cornell.edu/supremecourt/text/496/128",),
        cite("Minnesota v. Dickerson, 508 U.S. 366 (1993)", "https://www.law.cornell.edu/supremecourt/text/508/366",),
        cite("Mapp v. Ohio, 367 U.S. 643 (1961); Va. Code § 19.2-60", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-60/", [{"label":"Read 367 U.S. 643","href":"https://www.law.cornell.edu/supremecourt/text/367/643"}]),
      ],
    },
  ],
  "constitutional-amendments": [
    {
      id: "constitutional-amendments-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What does the Fourth Amendment protect. The right of the people to be secure in their persons, houses, papers, and effects against unreasonable searches and seizures, and it requires warrants to be supported by probable cause and to particularly describe the place to be searched and the persons or things to be seized. Stops, frisks, arrests, search warrants, and use of force as a seizure are all Fourth Amendment questions.",
        "What did Katz v. United States add to Fourth Amendment analysis. Katz held that the Fourth Amendment protects people, not places. A conversation in a closed phone booth was protected because the caller relied on privacy there. The later shorthand is a two-part test: the person had an actual expectation of privacy, and society is prepared to recognize that expectation as reasonable.",
        "What does the Fifth Amendment cover for officers on the street. Among other things, it says no person shall be compelled in any criminal case to be a witness against himself. Miranda warnings protect that privilege during custodial interrogation. A statement must also be voluntary under due process, which is a separate question from whether warnings were given.",
      ],
      citations: [
        cite("U.S. Const. amend. IV", "https://www.law.cornell.edu/constitution/fourth_amendment",),
        cite("Katz v. United States, 389 U.S. 347 (1967)", "https://www.law.cornell.edu/supremecourt/text/389/347",),
        cite("U.S. Const. amend. V; Miranda v. Arizona, 384 U.S. 436 (1966)", "https://www.law.cornell.edu/supremecourt/text/384/436", [{"label":"Read Amendment V","href":"https://www.law.cornell.edu/constitution/fifth_amendment"}]),
      ],
    },
    {
      id: "constitutional-amendments-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What does the Sixth Amendment give the accused. In criminal prosecutions, the accused has the right to a speedy and public trial by an impartial jury, to be informed of the accusation, to be confronted with the witnesses against him, to have compulsory process for witnesses, and to have the assistance of counsel for his defense. The Sixth Amendment right to counsel attaches once formal proceedings begin, such as by indictment or arraignment.",
        "Why does the Fourteenth Amendment matter to a Virginia officer. The Fourteenth Amendment bars any state from depriving any person of life, liberty, or property without due process of law, and from denying equal protection of the laws. Through due process, the Supreme Court applied most Bill of Rights protections to the states. That is why the Fourth, Fifth, and Sixth Amendments bind state and local officers.",
        "Where are the matching protections in the Virginia Constitution. Article I, Section 10 of the Constitution of Virginia condemns general warrants that do not particularly describe the place or person. Article I, Section 8 lists rights in criminal prosecutions, including the right not to be compelled to give evidence against oneself, the right to confront accusers, and the right to a speedy and public trial.",
      ],
      citations: [
        cite("U.S. Const. amend. VI", "https://www.law.cornell.edu/constitution/sixth_amendment",),
        cite("U.S. Const. amend. XIV; Mapp v. Ohio, 367 U.S. 643 (1961)", "https://www.law.cornell.edu/supremecourt/text/367/643", [{"label":"Read Amendment XIV","href":"https://www.law.cornell.edu/constitution/fourteenth_amendment"}]),
        cite("Va. Const. art. I, §§ 8 and 10", "https://law.lis.virginia.gov/constitution/article1/section8/", [{"label":"Open Va. Const. art. I, § 10","href":"https://law.lis.virginia.gov/constitution/article1/section10/"}]),
      ],
    },
  ],
  "ethics-professionalism": [
    {
      id: "ethics-professionalism-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What principles define a profession, according to the public training standards. The Virginia law-enforcement training standards list four: the work is highly visible; it carries an ethical standard of conduct; it rests on a codified body of knowledge; and it requires continuous training.",
        "What on-duty conduct does the Law Enforcement Code of Ethics call for. Among the points in the standards: reverence for the law, crime prevention, respect for the public, impartial enforcement, using only the reasonable force necessary to make an arrest, reporting only the facts, testifying only to the facts, never using public office for private gain, and never misusing law-enforcement resources or confidential information.",
        "Does ethics stop when the shift ends. No. The standards describe off-duty expectations too: practice good citizenship, and keep self-control and fair play, such as avoiding disputes, excessive drinking, and prejudicial conduct. Ethics covers how you act in the community, not only on calls.",
      ],
      citations: [
        cite("DCJS law-enforcement professionalism outcomes (1.4)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/professionalism", [{"label":"DCJS law-enforcement legal outcomes","href":"https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"}]),
      ],
    },
    {
      id: "ethics-professionalism-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "Why is biased-based policing a training topic. The standards require recruits to identify and understand the consequences of biased-based policing and profiling. Decisions based on race, ethnicity, or other personal traits instead of facts and behavior undermine impartial enforcement, public trust, and the legality of the stop or arrest itself.",
        "What is the duty to intervene. Section 19.2-83.6 requires a law-enforcement officer who sees another officer using excessive force to intervene, when feasible, to end it, and to render aid. The training standards also cover intervening when an officer subjects a person to unethical or unlawful conduct, and they note that one officer may start an incident before others know the circumstances.",
        "What can happen if an officer fails to intervene. The standards list possible consequences: departmental discipline, loss of career, media scrutiny, criminal investigation and prosecution, and civil judgments. Intervention is both an ethical duty and a legal one.",
      ],
      citations: [
        cite("DCJS law-enforcement professionalism outcomes (biased-based policing)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/professionalism", [{"label":"DCJS law-enforcement legal outcomes","href":"https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"}]),
        cite("Va. Code § 19.2-83.6", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-83.6/"),
        cite("DCJS law-enforcement professionalism outcomes (duty to intervene); Va. Code § 19.2-83.6", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-83.6/", [{"label":"DCJS law-enforcement legal outcomes","href":"https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"}]),
      ],
    },
  ],
  "report-writing": [
    {
      id: "report-writing-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What information belongs in an incident or offense report. The training standards list: the offense or charge; date and location; a description of the details; the victim’s full name, address, phone, and date of birth; the suspect’s full name, address, phone, date of birth, identification number if available, and injuries during arrest if any; complainant information; witness information; and statements from all parties involved.",
        "What is proper narrative style. Proper grammar and spelling; accurate statements of facts; a complete and detailed account; impartial, clear, and concise language; chronological order; past tense; and active voice. Write what you saw, heard, and did, in the order it happened.",
        "Why does every element of the crime need to be in the report. The report has to let a reader match the facts to the elements of the charge. If the report never says how the property was taken, or what the intent was, the prosecutor and the court cannot see that element. Write the facts that prove each element, not just the name of the crime.",
      ],
      citations: [
        cite("DCJS law-enforcement communication outcomes (3.4)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/communication", [{"label":"DCJS law-enforcement legal outcomes","href":"https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"}]),
      ],
    },
    {
      id: "report-writing-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What goes with the report in the case file for the Commonwealth’s Attorney. Suspect, victim, and witness statements if any; lab reports and analysis if available; investigative or follow-up reports, typed or neatly printed; photos and other evidence kept in the case file; and audio or video recordings if available.",
        "How do field notes support the report and later testimony. Notes taken at the scene capture names, times, exact quotes, and observations before memory fades. Write the report from the notes, and keep the notes, because you may review them later to refresh your memory before testifying. Notes that are read in court can be reviewed by the defense, so keep them accurate and professional.",
        "Why does report accuracy matter in court. On cross-examination, a defense attorney may try to show that the officer recorded information inaccurately or left it out of the report. Reports can also be part of discovery: § 19.2-265.4 refers to relevant police reports and body-worn camera footage among discovery materials. A clear, complete, truthful report holds up.",
      ],
      citations: [
        cite("DCJS law-enforcement communication outcomes (3.4)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/communication", [{"label":"DCJS law-enforcement legal outcomes","href":"https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"}]),
        cite("DCJS law-enforcement communication outcomes (3.4 and 3.5)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/communication", [{"label":"DCJS law-enforcement legal outcomes","href":"https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"}]),
        cite("Va. Code § 19.2-265.4", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-265.4/"),
      ],
    },
  ],
  "liability-civil-rights": [
    {
      id: "liability-civil-rights-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What is false arrest. False arrest is an arrest made without legal authority, such as an arrest without probable cause or without a valid warrant where one was required. It can lead to civil liability and, if the person is held, a false imprisonment claim. If you learn the wrong person was arrested, release the person promptly and document what happened.",
        "What does Virginia law say about searching without a warrant. Section 19.2-59 says no officer shall search any place, thing, or person except under a warrant issued by a proper officer, and an officer who searches otherwise is guilty of malfeasance in office and liable to the person harmed for compensatory and punitive damages. A second offense means forfeiting the office. Recognized exceptions to the warrant requirement come from the courts, so know which exception you are relying on.",
        "What is 42 U.S.C. § 1983. It is the federal civil statute that lets a person sue someone who, acting under color of state law, deprives him of a federal constitutional or legal right. Officers can be sued under it for unlawful searches, arrests, or excessive force.",
      ],
      citations: [
        cite("DCJS law-enforcement legal outcomes (liability: false arrest)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"),
        cite("Va. Code § 19.2-59", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-59/"),
        cite("42 U.S.C. § 1983; DCJS law-enforcement legal outcomes (liability)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"),
      ],
    },
    {
      id: "liability-civil-rights-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What are 18 U.S.C. §§ 241 and 242. They are federal criminal civil-rights laws. Section 242 punishes a person who, acting under color of law, willfully deprives someone of constitutional rights. Section 241 punishes conspiracies to injure or intimidate a person in exercising federal rights. The training standards list all three federal cites: 18 U.S.C. §§ 241 and 242, and 42 U.S.C. § 1983.",
        "What is the basic statute of limitations for a misdemeanor in Virginia. Section 19.2-8 says a prosecution for a misdemeanor generally must be commenced within one year after there was cause for it. There are exceptions, such as petit larceny, which may be commenced within five years. Felonies generally have no statute of limitations in Virginia. Check the section for the specific offense.",
        "How do you reduce liability risk on a call. Know the elements and the legal basis before you act, follow the Constitution and the Code, use only reasonable force, give required warnings, treat people with respect, intervene when required, and document the facts, including injuries and the reasons for your actions. Good records protect both the case and the officer.",
      ],
      citations: [
        cite("18 U.S.C. §§ 241 and 242; DCJS law-enforcement legal outcomes (liability)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"),
        cite("Va. Code § 19.2-8", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-8/"),
        cite("DCJS law-enforcement legal outcomes (liability)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"),
      ],
    },
  ],
  "crisis-intervention": [
    {
      id: "crisis-intervention-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "What should you look for when you meet a person who may be in crisis. The training standards point to: disorders commonly behind abnormal behavior; abnormal behavior and physical signs; the risk of harm to the officer or others; useful sources of information, such as family and witnesses; and the importance of getting help for a person in emotional crisis. The standards also note that substance abuse is treated as a mental illness by statute, and that dementia or Alzheimer’s can affect behavior without necessarily calling for emergency custody.",
        "What communication helps de-escalate a tense encounter. Show professional respect, identify yourself, and explain why you are there. Use empathy to understand the conflict. Ask for compliance with a lawful order, explain the reason, and tell the person the options: the positive outcome of complying or the consequences of refusing. Non-verbal cues matter too: stance, facial expression, eye contact, personal space, and movement. Keep officer safety through time, distance, and cover.",
        "What are the basic criteria for an adult emergency custody order. Under § 37.2-808, as summarized in the standards: the person has a mental illness; there is a substantial likelihood that, because of it, the person will in the near future cause serious physical harm to himself or others, or suffer serious harm from being unable to protect himself or meet basic needs; the person needs hospitalization or treatment; and the person is unwilling or unable to volunteer for it. Always open the current LIS text, because these sections have had more than one version.",
      ],
      citations: [
        cite("DCJS law-enforcement patrol outcomes (4.49)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/patrol", [{"label":"DCJS law-enforcement legal outcomes","href":"https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"}]),
        cite("DCJS law-enforcement communication outcomes (de-escalation)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/communication", [{"label":"DCJS law-enforcement legal outcomes","href":"https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"}]),
        cite("Va. Code § 37.2-808", "https://law.lis.virginia.gov/vacode/title37.2/section37.2-808/"),
      ],
    },
    {
      id: "crisis-intervention-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What if the legal requirements for emergency custody are not met. The standards say to advise family and friends how to seek an emergency custody order themselves. If the person is arrested on a criminal charge but does not meet the mental-health criteria, pass on any statements or behavior you observed to the booking or intake officer.",
        "Are juvenile emergency custody rules the same as adult rules. No. Juvenile emergency custody and temporary detention are governed by § 16.1-340 and § 16.1-340.1, and the standards list different criteria for minors. The local community services board evaluates the person, and an evaluation must be completed before a temporary detention order is sought. An ECO is not a prerequisite for a TDO.",
        "What is the MARCUS Alert system. MARCUS stands for Mental Health Awareness Response and Community Understanding Services. The standards describe it as a framework for a statewide crisis response. It is not an alert like an Amber Alert; it requires law enforcement to adopt added resources for mental-health calls, including joint protocols with community services boards, fire and EMS, and other partners, such as a crisis clinician meeting officers on scene.",
      ],
      citations: [
        cite("DCJS law-enforcement patrol outcomes (4.49)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/patrol", [{"label":"DCJS law-enforcement legal outcomes","href":"https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"}]),
        cite("Va. Code §§ 16.1-340 and 16.1-340.1", "https://law.lis.virginia.gov/vacode/title16.1/section16.1-340/", [{"label":"Also open § 16.1-340.1","href":"https://law.lis.virginia.gov/vacode/title16.1/section16.1-340.1/"}]),
        cite("DCJS law-enforcement patrol outcomes (4.49, MARCUS Alert)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/patrol", [{"label":"DCJS law-enforcement legal outcomes","href":"https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"}]),
      ],
    },
  ],
  "records-privacy": [
    {
      id: "records-privacy-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "Does the Virginia Freedom of Information Act make every police record public. No. FOIA gives the public access to many public records, but it also contains exclusions for certain law-enforcement and criminal records. Section 2.2-3706 addresses criminal records and emergency communications records. When someone asks for records, follow your agency’s FOIA process instead of handing over files yourself.",
        "What does § 19.2-11.2 protect for victims and witnesses. On request of a crime victim, or certain witnesses, a law-enforcement agency and other listed offices may not disclose the residential address, telephone number, email address, or place of employment of the victim or witness or a family member, except in listed situations such as when required by law or necessary for law-enforcement purposes. Be careful with contact details in reports that others may see.",
        "Are juvenile records treated like adult records. No. Juvenile court records have their own confidentiality rules. Section 16.1-301 governs confidentiality of law-enforcement records about juveniles and limits who may see them and when. Do not discuss juvenile cases with people who have no right to the information.",
      ],
      citations: [
        cite("Va. Code § 2.2-3706", "https://law.lis.virginia.gov/vacode/title2.2/section2.2-3706/"),
        cite("Va. Code § 19.2-11.2", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-11.2/"),
        cite("Va. Code § 16.1-301", "https://law.lis.virginia.gov/vacode/title16.1/section16.1-301/"),
      ],
    },
    {
      id: "records-privacy-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "What is the “need to know” rule for law-enforcement information. Criminal history, investigative details, and database results are for official use. Share them only with people who need them for a legitimate law-enforcement or legal purpose. Gossip about a case, or running a database check for personal curiosity, misuses confidential information, which the ethics standards prohibit.",
        "Why do camera footage and reports need careful handling. Body-worn camera footage and police reports can become discovery material in a criminal case, as § 19.2-265.4 shows. They may also contain victim information protected by law. Store, label, and release them through agency procedure.",
      ],
      citations: [
        cite("DCJS law-enforcement legal outcomes (2.5, privacy and records)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"),
        cite("Va. Code §§ 19.2-265.4 and 19.2-11.2", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-265.4/", [{"label":"Also open § 19.2-11.2","href":"https://law.lis.virginia.gov/vacode/title19.2/section19.2-11.2/"}]),
      ],
    },
  ],
  "exam-prep-strategy": [
    {
      id: "exam-prep-strategy-n1",
      heading: "Key rules, from the unit flashcards",
      points: [
        "Where can you see what the academy is required to teach. The Virginia compulsory minimum training standards list performance outcomes for law-enforcement officers by category, including professionalism, legal issues, communication, patrol, investigations, defensive tactics, weapons, driving, and physical training. Use them as a checklist of topics, and follow your academy’s own syllabus and instructors for what is tested.",
        "How should you read a scenario question. Find the facts that matter: where you are, whether the person is in custody, whether you saw the crime, what the person said, and what you are asked to decide. Match those facts to the elements or the legal rule. Watch for words like “always,” “never,” and “only,” which often make an answer wrong.",
        "How do you study elements of crimes. Break each crime into its elements and practice stating them in order. For common-law crimes such as robbery and larceny, learn the common-law elements and then the statute that sets the punishment. Use the Code section next to each flashcard to check the current wording.",
      ],
      citations: [
        cite("DCJS law-enforcement performance outcomes", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers", [{"label":"DCJS law-enforcement legal outcomes","href":"https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"}]),
        cite("Va. Code Title 18.2", "https://law.lis.virginia.gov/vacode/title18.2/"),
      ],
    },
    {
      id: "exam-prep-strategy-n2",
      heading: "More rules and limits, from the unit flashcards",
      points: [
        "How should you prepare for practical exercises. Practice the steps out loud: officer safety, contact and communication, investigation, legal basis for any stop or arrest, and documentation. For interview practicals, know Miranda and invocation. For courtroom testimony, review your notes and the case file and practice answering only what is asked.",
        "What does spaced review mean. Review a unit shortly after learning it, then again a few days later, and again before the test. Mix older units with new ones. Cards you mark “still learning” are the ones to repeat first.",
        "Where do physical training standards come from. The public DCJS performance outcomes include a physical training category, marked optional, that covers exercise and work-performance tasks. Your academy sets its own physical testing schedule and standards, so use the academy’s guidance for what you must pass.",
      ],
      citations: [
        cite("DCJS law-enforcement communication outcomes (3.5)", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/communication", [{"label":"DCJS law-enforcement legal outcomes","href":"https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"}]),
        cite("Study method (no legal source)"),
        cite("DCJS law-enforcement physical training outcomes", "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/physical-training", [{"label":"DCJS law-enforcement legal outcomes","href":"https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues"}]),
      ],
    },
  ],
};
