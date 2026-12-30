import { card, code, codes, question } from "../cite.ts";
import type { Unit } from "../types.ts";

export const homicideUnit: Unit = {
  id: "homicide",
  number: 18,
  title: "Homicide ladder",
  summary: "Aggravated murder, first- and second-degree murder, felony homicide, and manslaughter, from the current Code.",
  topic: "Homicide",
  free: false,
  cards: [
    card(
      "homicide-c1",
      "What is aggravated murder under current Virginia law?",
      "Section 18.2-31 is titled aggravated murder, not capital murder. It is a Class 1 felony: a willful, deliberate, and premeditated killing in one of the listed circumstances, such as murder for hire, murder in the commission of robbery or attempted robbery, or the killing of a law-enforcement officer. Open the section and use the current list. Do not write “capital murder” on a charge sheet.",
      code("18.2-31"),
    ),
    card(
      "homicide-c2",
      "What is a Class 1 felony punishment?",
      "Section 18.2-10(a) sets imprisonment for life, and a fine of not more than $100,000, for a Class 1 felony. A person who was 18 or older at the time of the offense and is sentenced to life is not eligible for parole, good-conduct or earned sentence credits, or the listed conditional-release statutes. Confirm the current subsection before you explain a sentence.",
      code("18.2-10"),
    ),
    card(
      "homicide-c3",
      "How does § 18.2-32 split first- and second-degree murder?",
      "Murder other than aggravated murder, by poison, lying in wait, imprisonment, starving, or by any willful, deliberate, and premeditated killing, or in the commission or attempt of listed felonies (arson, rape, robbery, burglary, abduction, and the sex offenses named in the section), except as provided in § 18.2-31, is first-degree murder, a Class 2 felony. All murder other than aggravated murder and first-degree murder is second-degree murder, punishable by five to 40 years.",
      codes("Va. Code §§ 18.2-32 and 18.2-31", "18.2-32", ["18.2-31"]),
    ),
    card(
      "homicide-c4",
      "What is felony homicide?",
      "Section 18.2-33 is the accidental killing, contrary to the intention of the parties, while in the prosecution of a felonious act other than the felonies specified in §§ 18.2-31 and 18.2-32. It is murder of the second degree, punishable by five to 40 years. If the underlying felony is already in the first-degree or aggravated-murder lists, do not force the case into § 18.2-33.",
      codes("Va. Code §§ 18.2-33, 18.2-31, and 18.2-32", "18.2-33", ["18.2-31", "18.2-32"]),
    ),
    card(
      "homicide-c5",
      "How are voluntary and involuntary manslaughter punished?",
      "Section 18.2-35 makes voluntary manslaughter a Class 5 felony. Section 18.2-36 makes involuntary manslaughter a Class 5 felony. A Class 5 felony under § 18.2-10(e) is one to 10 years, or, in the court’s or jury’s discretion, up to 12 months in jail and a fine of up to $2,500, either or both. The mental-state difference is still a common-law question you study with the cases; the grades are in these sections.",
      codes("Va. Code §§ 18.2-35 and 18.2-36", "18.2-35", ["18.2-36"]),
    ),
    card(
      "homicide-c6",
      "When is a DUI death involuntary manslaughter?",
      "Section 18.2-36.1(A) makes it involuntary manslaughter to unintentionally cause another person’s death as a result of driving under the influence in violation of clause (ii), (iii), or (iv) of § 18.2-266, or a substantially similar local ordinance. If the conduct was also so gross, wanton, and culpable as to show a reckless disregard for human life, subsection B is aggravated involuntary manslaughter: one to 20 years, with a one-year mandatory minimum.",
      codes("Va. Code §§ 18.2-36.1 and 18.2-266", "18.2-36.1", ["18.2-266"]),
    ),
  ],
  questions: [
    question(
      "homicide-q1",
      "A classmate still calls § 18.2-31 “capital murder” and says the only sentence is death. What is accurate under the current Code?",
      [
        "The official title is aggravated murder, a Class 1 felony. Section 18.2-10(a) provides life imprisonment, not a death sentence.",
        "Capital murder remains the official title, and death is still the mandatory sentence.",
        "Aggravated murder is a Class 2 felony, like first-degree murder.",
        "Section 18.2-31 was repealed, so every killing is manslaughter.",
      ],
      0,
      "LIS titles § 18.2-31 “Aggravated murder defined; punishment.” It is a Class 1 felony. Section 18.2-10(a) is life, plus the parole bar for an adult sentenced to life. Do not recite an abolished death-penalty scheme.",
      codes("Va. Code §§ 18.2-31 and 18.2-10", "18.2-31", ["18.2-10"]),
    ),
    question(
      "homicide-q2",
      "A killing is willful, deliberate, and premeditated, but it does not match any circumstance listed in § 18.2-31. What does § 18.2-32 do with that killing?",
      [
        "It is only second-degree murder, because premeditation no longer matters.",
        "It is first-degree murder, a Class 2 felony, unless some other statute controls.",
        "It must be charged as aggravated murder anyway.",
        "It is a Class 1 misdemeanor.",
      ],
      1,
      "Section 18.2-32 includes any willful, deliberate, and premeditated killing other than aggravated murder as first-degree murder, a Class 2 felony. The listed-felony path is a separate first-degree route. Aggravated murder needs both premeditation and a listed circumstance.",
      code("18.2-32"),
    ),
    question(
      "homicide-q3",
      "During a felony that is not one of the felonies named in §§ 18.2-31 and 18.2-32, someone is killed by accident, contrary to what the parties intended. Which statute is written for that?",
      [
        "Section 18.2-35, voluntary manslaughter.",
        "Section 18.2-31, because every death in a felony is aggravated murder.",
        "Section 18.2-33, felony homicide, which is murder of the second degree.",
        "No homicide statute applies if the death was accidental.",
      ],
      2,
      "Felony homicide is the accidental, unintended killing while prosecuting a felonious act other than those specified in §§ 18.2-31 and 18.2-32. It is second-degree murder, five to 40 years. Do not use it as a catch-all for robberies already covered by the murder statutes.",
      code("18.2-33"),
    ),
    question(
      "homicide-q4",
      "A driver violates clause (ii) of § 18.2-266 and unintentionally kills a passenger. There is no additional proof that the driving was gross, wanton, and culpable. What does § 18.2-36.1 provide?",
      [
        "No homicide, because a DUI death is only a traffic infraction.",
        "Aggravated involuntary manslaughter, with a one-year mandatory minimum, even without that extra proof.",
        "Involuntary manslaughter under subsection A. The aggravated version in subsection B needs the extra gross, wanton, and culpable showing.",
        "First-degree murder automatically.",
      ],
      2,
      "Subsection A is involuntary manslaughter when the death results from a listed 18.2-266 clause, without a separate “gross and wanton” finding. Subsection B is the aggravated form, and it needs that extra mental-state showing. Open both subsections before you pick a charge.",
      code("18.2-36.1"),
    ),
    question(
      "homicide-q5",
      "Voluntary manslaughter and involuntary manslaughter are both charged. What is the grade of each under §§ 18.2-35 and 18.2-36?",
      [
        "Both are Class 5 felonies.",
        "Voluntary is a Class 2 felony; involuntary is a Class 1 misdemeanor.",
        "Both are Class 1 misdemeanors.",
        "There is no grade; the jury invents a sentence with no statutory cap.",
      ],
      0,
      "Both sections say Class 5 felony. The difference is the common-law mental state, not the statutory class. A Class 5 felony still has the § 18.2-10(e) option of a jail-and-fine sentence in the court’s or jury’s discretion.",
      codes("Va. Code §§ 18.2-35 and 18.2-36", "18.2-35", ["18.2-36"]),
    ),
  ],
};
