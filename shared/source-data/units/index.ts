import { crimeUnits } from "./crimes.ts";
import { foundations } from "./foundations.ts";
import { procedureUnits } from "./procedure.ts";
import { searchUnits } from "./search.ts";
import { homicideUnit } from "./homicide.ts";
import { firearmsUnit } from "./firearms.ts";
import { substancesUnit } from "./substances.ts";
import { abductionUnit } from "./abduction.ts";
import { fraudUnit } from "./fraud.ts";
import { streetUnit } from "./street.ts";
import { trafficUnit } from "./traffic.ts";
import { custodyUnit } from "./custody.ts";
import { edwardsUnit } from "./edwards.ts";
import { domesticProcedureUnit } from "./domestic-procedure.ts";
import { searchOfPersonsUnit } from "./search-persons.ts";
import { amendmentsUnit } from "./amendments.ts";
import { ethicsUnit } from "./ethics.ts";
import { reportWritingUnit } from "./report-writing.ts";
import { liabilityUnit } from "./liability.ts";
import { crisisUnit } from "./crisis.ts";
import { recordsPrivacyUnit } from "./records.ts";
import { examPrepUnit } from "./exam-prep.ts";
import { withSourceLinks } from "../sources.ts";
import { notesByUnit } from "../notes/index.ts";
import type { Citation, Unit } from "../types.ts";

const baseUnits: Unit[] = [
  ...foundations,
  ...searchUnits,
  ...crimeUnits,
  ...procedureUnits,
  homicideUnit,
  firearmsUnit,
  substancesUnit,
  abductionUnit,
  fraudUnit,
  streetUnit,
  trafficUnit,
  custodyUnit,
  edwardsUnit,
  domesticProcedureUnit,
  searchOfPersonsUnit,
  amendmentsUnit,
  ethicsUnit,
  reportWritingUnit,
  liabilityUnit,
  crisisUnit,
  recordsPrivacyUnit,
  examPrepUnit,
];


const link = (citation: Citation): Citation => withSourceLinks(citation);

/** All units, with study notes attached and official links filled in for every citation. */
export const units: Unit[] = baseUnits.map((unit) => ({
  ...unit,
  cards: unit.cards.map((item) => ({ ...item, citation: link(item.citation) })),
  questions: unit.questions.map((item) => ({ ...item, citation: link(item.citation) })),
  notes: (notesByUnit[unit.id] ?? []).map((note) => ({
    ...note,
    citations: note.citations.map(link),
  })),
}));

export function noteCount(list: Unit[] = units): number {
  return list.reduce((sum, unit) => sum + (unit.notes?.length ?? 0), 0);
}

/** Every distinct official or full-text source link used anywhere in the course. */
export function sourceLinkCount(list: Unit[] = units): number {
  const hrefs = new Set<string>();
  const add = (citation: Citation) => {
    if (citation.href) hrefs.add(citation.href);
    for (const extra of citation.also ?? []) hrefs.add(extra.href);
  };
  for (const unit of list) {
    unit.cards.forEach((item) => add(item.citation));
    unit.questions.forEach((item) => add(item.citation));
    (unit.notes ?? []).forEach((note) => note.citations.forEach(add));
  }
  return hrefs.size;
}

export function getUnit(id: string): Unit | undefined {
  return units.find((unit) => unit.id === id);
}

export const freeUnit = units.find((unit) => unit.free);

export function cardCount(list: Unit[] = units): number {
  return list.reduce((sum, unit) => sum + unit.cards.length, 0);
}

export function questionCount(list: Unit[] = units): number {
  return list.reduce((sum, unit) => sum + unit.questions.length, 0);
}
