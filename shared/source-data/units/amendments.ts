import { card, cite, question } from "../cite.ts";
import type { Unit } from "../types.ts";

const constHref = (section: string) => `https://law.lis.virginia.gov/constitution/article1/section${section}/`;

export const amendmentsUnit: Unit = {
  id: "constitutional-amendments",
  number: 29,
  title: "Constitutional amendments map: 4th, 5th, 6th, and 14th",
  summary: "Which amendment controls stops and searches, questioning, counsel, and state officers, plus the matching Virginia Bill of Rights sections.",
  topic: "Constitutional law",
  free: false,
  cards: [
    card(
      "constitutional-amendments-c1",
      "What does the Fourth Amendment protect?",
      "The right of the people to be secure in their persons, houses, papers, and effects against unreasonable searches and seizures, and it requires warrants to be supported by probable cause and to particularly describe the place to be searched and the persons or things to be seized. Stops, frisks, arrests, search warrants, and use of force as a seizure are all Fourth Amendment questions.",
      cite("U.S. Const. amend. IV"),
    ),
    card(
      "constitutional-amendments-c2",
      "What did Katz v. United States add to Fourth Amendment analysis?",
      "Katz held that the Fourth Amendment protects people, not places. A conversation in a closed phone booth was protected because the caller relied on privacy there. The later shorthand is a two-part test: the person had an actual expectation of privacy, and society is prepared to recognize that expectation as reasonable.",
      cite("Katz v. United States, 389 U.S. 347 (1967)"),
    ),
    card(
      "constitutional-amendments-c3",
      "What does the Fifth Amendment cover for officers on the street?",
      "Among other things, it says no person shall be compelled in any criminal case to be a witness against himself. Miranda warnings protect that privilege during custodial interrogation. A statement must also be voluntary under due process, which is a separate question from whether warnings were given.",
      cite("U.S. Const. amend. V; Miranda v. Arizona, 384 U.S. 436 (1966)"),
    ),
    card(
      "constitutional-amendments-c4",
      "What does the Sixth Amendment give the accused?",
      "In criminal prosecutions, the accused has the right to a speedy and public trial by an impartial jury, to be informed of the accusation, to be confronted with the witnesses against him, to have compulsory process for witnesses, and to have the assistance of counsel for his defense. The Sixth Amendment right to counsel attaches once formal proceedings begin, such as by indictment or arraignment.",
      cite("U.S. Const. amend. VI"),
    ),
    card(
      "constitutional-amendments-c5",
      "Why does the Fourteenth Amendment matter to a Virginia officer?",
      "The Fourteenth Amendment bars any state from depriving any person of life, liberty, or property without due process of law, and from denying equal protection of the laws. Through due process, the Supreme Court applied most Bill of Rights protections to the states. That is why the Fourth, Fifth, and Sixth Amendments bind state and local officers.",
      cite("U.S. Const. amend. XIV; Mapp v. Ohio, 367 U.S. 643 (1961)"),
    ),
    card(
      "constitutional-amendments-c6",
      "Where are the matching protections in the Virginia Constitution?",
      "Article I, Section 10 of the Constitution of Virginia condemns general warrants that do not particularly describe the place or person. Article I, Section 8 lists rights in criminal prosecutions, including the right not to be compelled to give evidence against oneself, the right to confront accusers, and the right to a speedy and public trial.",
      cite(
        "Va. Const. art. I, §§ 8 and 10",
        constHref("8"),
        [{ label: "Open Va. Const. art. I, § 10", href: constHref("10") }],
      ),
    ),
  ],
  questions: [
    question(
      "constitutional-amendments-q1",
      "A quiz asks which amendment governs whether a traffic stop and frisk were lawful. Which one?",
      [
        "Fifth Amendment.",
        "Fourth Amendment.",
        "Sixth Amendment.",
        "Eighth Amendment.",
      ],
      1,
      "Stops, frisks, arrests, and searches are seizures and searches under the Fourth Amendment.",
      cite("U.S. Const. amend. IV; Terry v. Ohio, 392 U.S. 1 (1968)"),
    ),
    question(
      "constitutional-amendments-q2",
      "Miranda warnings mainly protect which right?",
      [
        "The Sixth Amendment right to a jury trial.",
        "The Fifth Amendment privilege against compelled self-incrimination.",
        "The Fourth Amendment warrant requirement.",
        "The First Amendment right to petition.",
      ],
      1,
      "Miranda is built on the privilege against self-incrimination during custodial interrogation.",
      cite("Miranda v. Arizona, 384 U.S. 436 (1966)"),
    ),
    question(
      "constitutional-amendments-q3",
      "Which case is known for holding that the Fourth Amendment protects people, not places?",
      [
        "Katz v. United States.",
        "Terry v. Ohio.",
        "Miranda v. Arizona.",
        "Brady v. Maryland.",
      ],
      0,
      "Katz protected a phone conversation because of the caller’s reliance on privacy, and shifted the focus from physical trespass to privacy.",
      cite("Katz v. United States, 389 U.S. 347 (1967)"),
    ),
    question(
      "constitutional-amendments-q4",
      "The right to confront witnesses and the right to counsel for the defense after formal charges are found in which amendment?",
      [
        "Fourth Amendment.",
        "Fifth Amendment.",
        "Sixth Amendment.",
        "Tenth Amendment.",
      ],
      2,
      "Confrontation, notice of the accusation, compulsory process, jury trial, and counsel for the defense are Sixth Amendment rights.",
      cite("U.S. Const. amend. VI"),
    ),
    question(
      "constitutional-amendments-q5",
      "Why can a defense lawyer challenge a local officer’s search under the U.S. Constitution?",
      [
        "Because the Bill of Rights applies only to local police.",
        "Because the Fourteenth Amendment’s due process clause applies federal constitutional protections to the states.",
        "Because Virginia has no constitution.",
        "Because only federal agents conduct searches.",
      ],
      1,
      "Incorporation through the Fourteenth Amendment makes these protections binding on state and local officers.",
      cite("U.S. Const. amend. XIV; Mapp v. Ohio, 367 U.S. 643 (1961)"),
    ),
  ],
};
