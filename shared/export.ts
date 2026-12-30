import { units } from "./source-data/units/index.ts";
import { library } from "./source-data/library.ts";
import { writeFileSync } from "node:fs";
const clean = units.map((u) => ({ ...u, free: true })).sort((a, b) => a.number - b.number);
writeFileSync("units.json", JSON.stringify(clean, null, 1));
writeFileSync("library.json", JSON.stringify(library, null, 1));
console.log("units", clean.length, "cards", clean.reduce((s,u)=>s+u.cards.length,0), "questions", clean.reduce((s,u)=>s+u.questions.length,0), "notes", clean.reduce((s,u)=>s+(u.notes?.length??0),0));
