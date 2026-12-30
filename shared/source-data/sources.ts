import type { Citation, CitationLink } from "./types.ts";

/** Full-text opinions. Cornell LII hosts most; a few later volumes are linked to the Library of Congress U.S. Reports scan. */
const CASE_LINKS: Record<string, string> = {};

const cornell = (vol: string, page: string) => `https://www.law.cornell.edu/supremecourt/text/${vol}/${page}`;
const loc = (vol: string, page: string) =>
  `https://tile.loc.gov/storage-services/service/ll/usrep/usrep${vol}/usrep${vol}${page}/usrep${vol}${page}.pdf`;

for (const c of [
  "392/1", "384/436", "490/386", "471/1", "267/132", "367/643", "389/347", "395/752", "434/106",
  "451/477", "468/420", "373/83", "529/266", "564/261", "508/366", "496/128", "387/294", "414/218",
  "453/454", "541/615", "470/675", "468/796", "500/44", "412/218", "423/411", "519/33", "407/143",
  "452/692", "442/200", "469/221", "469/325", "460/491", "412/291", "486/675",
]) {
  const [vol, page] = c.split("/") as [string, string];
  CASE_LINKS[`${vol} U.S. ${page}`] = cornell(vol, page);
}
for (const c of ["556/332", "547/103", "575/348", "560/370"]) {
  const [vol, page] = c.split("/") as [string, string];
  CASE_LINKS[`${vol} U.S. ${page}`] = loc(vol, page);
}
CASE_LINKS["559 U.S. 98"] = "https://www.courtlistener.com/opinion/1734/maryland-v-shatzer/";

const CONSTITUTION: Record<string, string> = {
  IV: "https://www.law.cornell.edu/constitution/fourth_amendment",
  V: "https://www.law.cornell.edu/constitution/fifth_amendment",
  VI: "https://www.law.cornell.edu/constitution/sixth_amendment",
  XIV: "https://www.law.cornell.edu/constitution/fourteenth_amendment",
};

const RULES_URL = "https://www.vacourts.gov/courts/scv/rulesofcourt.pdf";
const DCJS_LEGAL_URL =
  "https://www.dcjs.virginia.gov/law-enforcement/manual/standards-performance-outcomes/law-enforcement-officers/legal-issues";

export function vacodeHref(section: string): string {
  const title = section.match(/^(\d+\.\d+)/)?.[1] ?? "";
  return `https://law.lis.virginia.gov/vacode/title${title}/section${section}/`;
}

/**
 * Adds official links that a citation label names but does not already link:
 * U.S. Reports case cites, the Fourth/Fifth/Sixth/Fourteenth Amendments,
 * Rules of the Supreme Court of Virginia, and Va. Code sections named after the first one.
 */
export function withSourceLinks(citation: Citation): Citation {
  const label = citation.label;
  const existing = new Set<string>([citation.href ?? "", ...(citation.also ?? []).map((l) => l.href)]);
  const extra: CitationLink[] = [];
  const add = (linkLabel: string, href: string | undefined) => {
    if (!href || existing.has(href)) return;
    existing.add(href);
    extra.push({ label: linkLabel, href });
  };

  for (const match of label.matchAll(/(\d+) U\.S\. (\d+)/g)) {
    add(`Read ${match[1]} U.S. ${match[2]}`, CASE_LINKS[`${match[1]} U.S. ${match[2]}`]);
  }
  for (const match of label.matchAll(/U\.S\. Const\. amend\. (IV|VI{0,3}|XIV|V)\b/g)) {
    add(`Read Amendment ${match[1]}`, CONSTITUTION[match[1] ?? ""]);
  }
  if (/Va\. Sup\. Ct\. R\./.test(label)) add("Rules of the Supreme Court of Virginia (PDF)", RULES_URL);
  if (/^Inventory-search doctrine/.test(label)) {
    add("Read South Dakota v. Opperman, 428 U.S. 364", cornell("428", "364"));
    add("Read Colorado v. Bertine, 479 U.S. 367", cornell("479", "367"));
  }
  if (/^Crime-scene practice/.test(label)) add("Rules of the Supreme Court of Virginia (PDF)", RULES_URL);
  if (/^DCJS/.test(label)) add("DCJS law-enforcement legal outcomes", DCJS_LEGAL_URL);

  const sections = [...label.matchAll(/\b(\d+\.\d+-\d+(?:\.\d+)?(?::\d+)?)\b/g)].map((m) => m[1] ?? "");
  for (const section of sections) add(`Open § ${section}`, vacodeHref(section));

  if (extra.length === 0) return citation;
  if (!citation.href) {
    const [first, ...rest] = extra;
    return { ...citation, href: first?.href, also: [...(citation.also ?? []), ...rest] };
  }
  return { ...citation, also: [...(citation.also ?? []), ...extra] };
}
