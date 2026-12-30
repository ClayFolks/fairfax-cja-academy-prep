import { card, cite, code, question } from "../cite.ts";
import type { Unit } from "../types.ts";

const DCJS_PRO =
  "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/professionalism";

export const ethicsUnit: Unit = {
  id: "ethics-professionalism",
  number: 30,
  title: "Ethics, professionalism, bias, and the duty to intervene",
  summary: "What makes law enforcement a profession, the ethics expected on and off duty, biased policing, and the duty to step in.",
  topic: "Professionalism and ethics",
  free: false,
  cards: [
    card(
      "ethics-professionalism-c1",
      "What principles define a profession, according to the public training standards?",
      "The Virginia law-enforcement training standards list four: the work is highly visible; it carries an ethical standard of conduct; it rests on a codified body of knowledge; and it requires continuous training.",
      cite("DCJS law-enforcement professionalism outcomes (1.4)", DCJS_PRO),
    ),
    card(
      "ethics-professionalism-c2",
      "What on-duty conduct does the Law Enforcement Code of Ethics call for?",
      "Among the points in the standards: reverence for the law, crime prevention, respect for the public, impartial enforcement, using only the reasonable force necessary to make an arrest, reporting only the facts, testifying only to the facts, never using public office for private gain, and never misusing law-enforcement resources or confidential information.",
      cite("DCJS law-enforcement professionalism outcomes (1.4)", DCJS_PRO),
    ),
    card(
      "ethics-professionalism-c3",
      "Does ethics stop when the shift ends?",
      "No. The standards describe off-duty expectations too: practice good citizenship, and keep self-control and fair play, such as avoiding disputes, excessive drinking, and prejudicial conduct. Ethics covers how you act in the community, not only on calls.",
      cite("DCJS law-enforcement professionalism outcomes (1.4)", DCJS_PRO),
    ),
    card(
      "ethics-professionalism-c4",
      "Why is biased-based policing a training topic?",
      "The standards require recruits to identify and understand the consequences of biased-based policing and profiling. Decisions based on race, ethnicity, or other personal traits instead of facts and behavior undermine impartial enforcement, public trust, and the legality of the stop or arrest itself.",
      cite("DCJS law-enforcement professionalism outcomes (biased-based policing)", DCJS_PRO),
    ),
    card(
      "ethics-professionalism-c5",
      "What is the duty to intervene?",
      "Section 19.2-83.6 requires a law-enforcement officer who sees another officer using excessive force to intervene, when feasible, to end it, and to render aid. The training standards also cover intervening when an officer subjects a person to unethical or unlawful conduct, and they note that one officer may start an incident before others know the circumstances.",
      code("19.2-83.6"),
    ),
    card(
      "ethics-professionalism-c6",
      "What can happen if an officer fails to intervene?",
      "The standards list possible consequences: departmental discipline, loss of career, media scrutiny, criminal investigation and prosecution, and civil judgments. Intervention is both an ethical duty and a legal one.",
      cite("DCJS law-enforcement professionalism outcomes (duty to intervene); Va. Code § 19.2-83.6", "https://law.lis.virginia.gov/vacode/title19.2/section19.2-83.6/"),
    ),
  ],
  questions: [
    question(
      "ethics-professionalism-q1",
      "Which is NOT one of the principles the training standards list as defining a profession?",
      [
        "Highly visible.",
        "Ethical standard of conduct.",
        "Freedom from public criticism.",
        "Continuous training.",
      ],
      2,
      "The four listed principles are highly visible, ethical standard of conduct, codified body of knowledge, and continuous training.",
      cite("DCJS law-enforcement professionalism outcomes (1.4)", DCJS_PRO),
    ),
    question(
      "ethics-professionalism-q2",
      "A store owner offers you free meals in exchange for extra patrols past his shop. Which ethics point applies most directly?",
      [
        "Never use public office for private gain.",
        "Continuous training.",
        "Highly visible.",
        "Career development.",
      ],
      0,
      "Accepting personal benefits tied to your official position is using public office for private gain.",
      cite("DCJS law-enforcement professionalism outcomes (1.4)", DCJS_PRO),
    ),
    question(
      "ethics-professionalism-q3",
      "You stop drivers mainly because of their race or ethnicity, not because of driving behavior or facts. What is that?",
      [
        "Good proactive patrol.",
        "Biased-based policing, which the standards require recruits to understand and avoid.",
        "Required by the Fourth Amendment.",
        "A civil matter only.",
      ],
      1,
      "Stops must rest on facts and behavior. Bias-based decisions damage trust and can make the stop unlawful.",
      cite("DCJS law-enforcement professionalism outcomes (biased-based policing)", DCJS_PRO),
    ),
    question(
      "ethics-professionalism-q4",
      "You see another officer using excessive force on a handcuffed person, and you can safely step in. What does § 19.2-83.6 require?",
      [
        "Nothing, because it is not your arrest.",
        "Intervene when intervention is feasible, to end the excessive force, and render aid.",
        "Wait for a supervisor before doing anything, even if it is safe to act.",
        "Leave the scene and write nothing.",
      ],
      1,
      "The duty to intervene applies when intervention is feasible. Report what you saw.",
      code("19.2-83.6"),
    ),
    question(
      "ethics-professionalism-q5",
      "Which of these is an off-duty expectation described in the ethics standards?",
      [
        "Practice good citizenship and keep self-control and fair play.",
        "Ignore community disputes because you are off duty.",
        "Use confidential case information freely with friends.",
        "Ethics applies only in uniform.",
      ],
      0,
      "The standards describe off-duty behavior, including good citizenship and avoiding disputes, excessive alcohol, and prejudicial conduct.",
      cite("DCJS law-enforcement professionalism outcomes (1.4)", DCJS_PRO),
    ),
  ],
};
