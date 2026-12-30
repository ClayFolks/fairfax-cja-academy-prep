
export type LibraryEntry = {
  title: string;
  detail: string;
  href: string;
};

export type LibraryGroup = {
  id: string;
  title: string;
  entries: LibraryEntry[];
};

const lis = (section: string) => {
  const title = section.match(/^(\d+\.\d+)/)?.[1] ?? "";
  return `https://law.lis.virginia.gov/vacode/title${title}/section${section}/`;
};
const cornell = (vol: string, page: string) => `https://www.law.cornell.edu/supremecourt/text/${vol}/${page}`;
const loc = (vol: string, page: string) =>
  `https://tile.loc.gov/storage-services/service/ll/usrep/usrep${vol}/usrep${vol}${page}/usrep${vol}${page}.pdf`;
const dcjs = (page: string) =>
  `https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/${page}`;

const codeEntry = (section: string, detail: string): LibraryEntry => ({
  title: `Va. Code § ${section}`,
  detail,
  href: lis(section),
});

export const library: LibraryGroup[] = [
  {
    id: "primary",
    title: "Primary official sources",
    entries: [
      { title: "Code of Virginia (LIS)", detail: "The official, current text of every Virginia statute.", href: "https://law.lis.virginia.gov/" },
      { title: "Constitution of Virginia, Article I (Bill of Rights)", detail: "Section 8 covers rights in criminal prosecutions; Section 10 covers general warrants.", href: "https://law.lis.virginia.gov/constitution/article1/section8/" },
      { title: "DCJS law-enforcement performance outcomes", detail: "The public compulsory minimum training standards, by category.", href: "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers" },
      { title: "DCJS legal issues outcomes", detail: "Legal performance outcomes: civil and criminal matters, warrants, crimes, liability.", href: dcjs("legal-issues") },
      { title: "DCJS professionalism outcomes", detail: "Ethics, biased-based policing, and the duty to intervene.", href: dcjs("professionalism") },
      { title: "DCJS communication outcomes", detail: "De-escalation, report writing, and courtroom testimony.", href: dcjs("communication") },
      { title: "DCJS patrol outcomes", detail: "Patrol calls, domestic response, and mental-health crisis custody.", href: dcjs("patrol") },
      { title: "DCJS physical training outcomes", detail: "Physical training category (marked optional).", href: dcjs("physical-training") },
      { title: "Virginia’s Judicial System", detail: "Court structure, and links to the courts.", href: "https://www.vacourts.gov/" },
      { title: "Rules of the Supreme Court of Virginia (PDF)", detail: "Includes the Rules of Evidence, such as hearsay (2:802) and authentication (2:901).", href: "https://www.vacourts.gov/courts/scv/rulesofcourt.pdf" },
    ],
  },
  {
    id: "constitution",
    title: "U.S. Constitution",
    entries: [
      { title: "Fourth Amendment", detail: "Unreasonable searches and seizures; warrants.", href: "https://www.law.cornell.edu/constitution/fourth_amendment" },
      { title: "Fifth Amendment", detail: "Self-incrimination and due process.", href: "https://www.law.cornell.edu/constitution/fifth_amendment" },
      { title: "Sixth Amendment", detail: "Counsel, confrontation, speedy and public trial.", href: "https://www.law.cornell.edu/constitution/sixth_amendment" },
      { title: "Fourteenth Amendment", detail: "Due process and equal protection; applies federal protections to the states.", href: "https://www.law.cornell.edu/constitution/fourteenth_amendment" },
    ],
  },
  {
    id: "cases",
    title: "U.S. Supreme Court landmark cases",
    entries: [
      { title: "Terry v. Ohio, 392 U.S. 1 (1968)", detail: "Investigative stops and frisks on reasonable suspicion.", href: cornell("392", "1") },
      { title: "Katz v. United States, 389 U.S. 347 (1967)", detail: "The Fourth Amendment protects people, not places.", href: cornell("389", "347") },
      { title: "Mapp v. Ohio, 367 U.S. 643 (1961)", detail: "Exclusionary rule applied to the states.", href: cornell("367", "643") },
      { title: "Chimel v. California, 395 U.S. 752 (1969)", detail: "Search incident to arrest: person and immediate control.", href: cornell("395", "752") },
      { title: "United States v. Robinson, 414 U.S. 218 (1973)", detail: "Full search of the person after a lawful custodial arrest.", href: cornell("414", "218") },
      { title: "Carroll v. United States, 267 U.S. 132 (1925)", detail: "Vehicle exception based on probable cause.", href: cornell("267", "132") },
      { title: "Arizona v. Gant, 556 U.S. 332 (2009)", detail: "Vehicle searches incident to arrest.", href: loc("556", "332") },
      { title: "Pennsylvania v. Mimms, 434 U.S. 106 (1977)", detail: "Ordering the driver out of a lawfully stopped car.", href: cornell("434", "106") },
      { title: "Rodriguez v. United States, 575 U.S. 348 (2015)", detail: "A stop may not be prolonged beyond its mission without reasonable suspicion.", href: loc("575", "348") },
      { title: "Minnesota v. Dickerson, 508 U.S. 366 (1993)", detail: "Plain feel during a lawful frisk.", href: cornell("508", "366") },
      { title: "Horton v. California, 496 U.S. 128 (1990)", detail: "Plain view.", href: cornell("496", "128") },
      { title: "Georgia v. Randolph, 547 U.S. 103 (2006)", detail: "Consent searches when one occupant objects.", href: loc("547", "103") },
      { title: "Miranda v. Arizona, 384 U.S. 436 (1966)", detail: "Warnings before custodial interrogation.", href: cornell("384", "436") },
      { title: "Berkemer v. McCarty, 468 U.S. 420 (1984)", detail: "Miranda and ordinary traffic stops.", href: cornell("468", "420") },
      { title: "Edwards v. Arizona, 451 U.S. 477 (1981)", detail: "Questioning after a request for counsel.", href: cornell("451", "477") },
      { title: "Arizona v. Roberson, 486 U.S. 675 (1988)", detail: "Edwards applies to questioning about other offenses.", href: cornell("486", "675") },
      { title: "Maryland v. Shatzer, 559 U.S. 98 (2010)", detail: "Break in custody and the Edwards rule.", href: "https://www.courtlistener.com/opinion/1734/maryland-v-shatzer/" },
      { title: "Berghuis v. Thompkins, 560 U.S. 370 (2010)", detail: "Invocation must be unambiguous; implied waiver.", href: loc("560", "370") },
      { title: "J.D.B. v. North Carolina, 564 U.S. 261 (2011)", detail: "A juvenile’s age and the custody analysis.", href: cornell("564", "261") },
      { title: "Graham v. Connor, 490 U.S. 386 (1989)", detail: "Objective reasonableness for use of force.", href: cornell("490", "386") },
      { title: "Tennessee v. Garner, 471 U.S. 1 (1985)", detail: "Deadly force against a fleeing suspect.", href: cornell("471", "1") },
      { title: "Brady v. Maryland, 373 U.S. 83 (1963)", detail: "Disclosure of material favorable evidence.", href: cornell("373", "83") },
    ],
  },
  {
    id: "procedure",
    title: "Virginia procedure sections",
    entries: [
      codeEntry("19.2-71", "Who may issue warrants."),
      codeEntry("19.2-72", "Arrest warrants."),
      codeEntry("19.2-74", "Summons instead of arrest in certain cases."),
      codeEntry("19.2-81", "Arrest without a warrant."),
      codeEntry("19.2-81.3", "Domestic assault and protective-order arrests."),
      codeEntry("19.2-82", "Procedure after a warrantless arrest."),
      codeEntry("19.2-52", "When a search warrant may issue."),
      codeEntry("19.2-56", "Search warrants."),
      codeEntry("19.2-59", "Searches without a warrant."),
      codeEntry("19.2-60", "Motion to suppress."),
      codeEntry("19.2-8", "Limitation of prosecutions."),
      codeEntry("19.2-11.2", "Victim and witness contact information."),
      codeEntry("16.1-253.4", "Family-abuse emergency protective orders."),
      codeEntry("19.2-152.8", "Emergency protective orders."),
      codeEntry("37.2-808", "Emergency custody orders."),
      codeEntry("37.2-809", "Temporary detention orders."),
    ],
  },
  {
    id: "crimes",
    title: "Virginia crime sections",
    entries: [
      codeEntry("18.2-31", "Aggravated murder."),
      codeEntry("18.2-32", "First- and second-degree murder."),
      codeEntry("18.2-51", "Malicious wounding."),
      codeEntry("18.2-57", "Assault and battery."),
      codeEntry("18.2-57.2", "Assault and battery against a family or household member."),
      codeEntry("18.2-58", "Robbery."),
      codeEntry("18.2-58.1", "Carjacking."),
      codeEntry("18.2-89", "Burglary at night."),
      codeEntry("18.2-95", "Grand larceny."),
      codeEntry("18.2-96", "Petit larceny."),
      codeEntry("18.2-266", "Driving while intoxicated."),
      codeEntry("18.2-308.2", "Possession of firearms by convicted felons."),
      codeEntry("18.2-460", "Obstruction of justice."),
      codeEntry("18.2-434", "Perjury."),
      codeEntry("16.1-228", "Definitions, including family or household member."),
    ],
  },
  {
    id: "traffic",
    title: "Traffic sections (Title 46.2)",
    entries: [
      codeEntry("46.2-104", "License and registration on request."),
      codeEntry("46.2-300", "Driving without a license."),
      codeEntry("46.2-852", "Reckless driving, general rule."),
      codeEntry("46.2-862", "Reckless driving by speed."),
    ],
  },
];

export function libraryEntryCount(): number {
  return library.reduce((sum, group) => sum + group.entries.length, 0);
}
