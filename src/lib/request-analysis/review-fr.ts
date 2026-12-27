// FR orientation only. A buyer's message is never an input to the carbon engine,
// checkout or a sales decision. Only short matched spans leave this function.
export const REQUEST_LIMIT = 12_000;

export const topics = {
  scope3: {
    prompt: "Le client demande-t-il le scope 3, même en complément ?",
    label: "Scope 3",
    reason: "La simulation couvre les scopes 1 et 2. Elle ne chiffre pas les autres émissions indirectes, par exemple celles des achats.",
    question: "Acceptez-vous les scopes 1 et 2 seuls, sans le scope 3 ?",
  },
  site: {
    prompt: "Les consommations incluent-elles un site à l’étranger, en Corse ou en outre-mer ?",
    label: "Site hors de France continentale",
    reason: "Le lieu de consommation détermine les facteurs à utiliser. Le rapport français ne couvre que la France continentale.",
    question: "Pouvons-nous isoler les consommations des seuls sites de France continentale ?",
  },
  product: {
    prompt: "Faut-il un résultat par produit, par article ou par unité livrée ?",
    label: "Empreinte par produit",
    reason: "Le rapport présente des émissions annuelles pour une entreprise ou un site. Il ne mesure pas le cycle de vie d’un produit.",
    question: "Un rapport annuel d’entreprise peut-il remplacer l’empreinte par produit ?",
  },
  assurance: {
    prompt: "Faut-il un audit, une certification officielle ou un bilan réglementaire ?",
    label: "Contrôle ou document officiel",
    reason: "Le rapport est une estimation indicative sans vérification indépendante ni certification réglementaire.",
    question: "Une estimation déclarative non auditée suffit-elle ou exigez-vous une vérification indépendante ou un document réglementaire ?",
  },
} as const;

export type Topic = keyof typeof topics;
export const topicIds = Object.keys(topics) as Topic[];
export type Answers = Partial<Record<Topic, "yes" | "no" | "unknown">>;
type Finding = { topic: Topic; quote?: string };
type Hint = { label: string; quotes: string[] };
export type Review = {
  status: "outside" | "clarify" | "manual-check";
  findings: Finding[];
  hints: Hint[];
  question: string;
};

// As in the original FR prototype, normalize for matching, but show the words
// actually supplied. Retain the UTF-16 offsets, including after emoji and CO₂e.
function normalize(raw: string) {
  let text = "";
  const offsets: number[] = [];
  let pos = 0;
  for (const char of raw) {
    const part = char.normalize("NFKD").toLowerCase()
      .replace(/\p{M}/gu, "").replace(/[’‘]/g, "'").replace(/[–—‑‐]/g, "-")
      .replace(/\s/g, " ");
    if (part !== " " || !text.endsWith(" ")) {
      text += part;
      for (let i = 0; i < part.length; i++) offsets.push(pos);
    }
    pos += char.length;
  }
  offsets.push(pos);
  return {
    text,
    quote(match: RegExpMatchArray) {
      const start = match.index!;
      return raw.slice(offsets[start], offsets[start + match[0].length]);
    },
  };
}

// Lists and ranges include “scopes 1, 2 et 3”, “S1 + S2 + S3” and “scopes 1 à 3”.
const scopePrefix = /(?:scopes? *|s)/;
const separator = / *(?:,? *et(?:\/ou)?|a|[,/+&-]) */;
const scopeList = new RegExp(
  "\\b" + scopePrefix.source + "[123](?:" + separator.source + scopePrefix.source + "?[123]){0,2}\\b",
  "g",
);

// The consumption site matters, not the buyer’s address. This is intentionally
// not an exhaustive gazetteer. An unrecognized location cannot signal approval.
const place = /(?:berlin|allemagne|belgique|bruxelles|luxembourg|espagne|italie|portugal|suisse|pays-bas|autriche|royaume-uni|corse|ajaccio|bastia|outre[- ]mer|guadeloupe|martinique|guyane|(?:la )?reunion|mayotte|a l'etranger|hors (?:de )?(?:la )?france(?: continentale)?)/;
const activity = /\b(?:sites?(?: de consommation)?|usines?|ateliers?|etablissements?|bureaux?|entrepots?|locaux|consommations?|activites?|installations?)\b/;
const location = / *(?:(?:situe|implante|base|etabli)e?s? )?(?:(?:a|au|aux|en|de|du|des|dans|d') *)?/;
const rules: Record<Topic, RegExp> = {
  scope3: scopeList,
  site: new RegExp(activity.source + location.source + place.source + "\\b", "g"),
  product: /\b(?:(?:(?:empreinte|emissions?) (?:carbone )?)?par (?:unite|produits?|articles?|pieces?|reference produit)|empreinte (?:carbone )?(?:du |de |des |de chaque )?produits?|analyse (?:du |de )?cycle de vie|acv|pcf|product carbon footprint|(?:(?:kg|g|t) *)?co2e? *\/ *(?:produit|unite|article|piece))\b/g,
  assurance: /\b(?:audits?|audite[es]?s?|verification (?:externe|independante|par (?:un )?tiers)|certification (?:officielle|carbone)|organisme accredite|assurance (?:limitee|raisonnable)|beges|bilan (?:ges |carbone )?reglementaire|reporting (?:csrd|esrs))\b/g,
};

// Only qualify the current occurrence. A later requirement still counts.
// Statements such as “le scope 3 n’est pas facultatif” are not exclusions.
function uncertain(text: string, match: RegExpMatchArray) {
  const pos = match.index!;
  const before = text.slice(Math.max(0, pos - 62), pos);
  const after = text.slice(pos + match[0].length, pos + match[0].length + 64)
    .replace(/^ *(?:[:,(-] *)?/, "");
  const denied = /\b(?:sans|hors|aucune?|non|ni|sauf|hormis|exclure|excluant|pas(?: besoin)?|facultatif|optionnel)(?: (?:de|du|des|le|la|les|un|une|d'|l'|calcul|inclure)){0,3} *$/;
  const optional = /^(?:(?:est|sont) )?(?:facultati(?:f|ve)s?|optionnel(?:le)?s?|exclu[es]?s?|hors perimetre|si (?:possible|disponible))\b/;
  const notRequired = /^(?:(?:n'est|ne sont|est|sont) )?(?:pas |plus |non )(?:necessaire|attendu|demande|requis|exige|obligatoire|impose|inclus|souhaite)[es]*\b/;
  return denied.test(before) || optional.test(after) || notRequired.test(after)
    || /^(?:est-il|est-elle|sont-ils|sont-elles|\?)/.test(after);
}

const mentions: [string, RegExp][] = [
  ["Entité ou site", /\b(?:entreprise|etablissement|groupe|societe|site|usine|atelier)s?\b/g],
  ["Zone", /\bfrance (?:continentale|metropolitaine)\b/g],
  ["Année", /\b20\d{2}\b/g],
  ["Périmètre", scopeList],
  ["Unités", /\b(?:[km]?wh|litres?|(?:kg|g|t) *co2e?)\b/g],
  ["Méthode ou référentiel", /\b(?:ghg protocol|iso *1406[47](?:-\d)?|ademe|vsme|esrs|csrd|b3)\b/g],
];

const clarify = "Pour quelle entité, quels sites de consommation et quel exercice souhaitez-vous les chiffres ? Une estimation annuelle des scopes 1 et 2 pour la France continentale suffit-elle ? Quelles unités, quelle méthode et quels justificatifs exigez-vous ?";

function result(findings: Finding[], hints: Hint[], checked = false): Review {
  return {
    status: findings.length ? "outside" : checked ? "manual-check" : "clarify",
    findings, hints,
    question: findings.length ? findings.map(({ topic }) => topics[topic].question).join(" ") : clarify,
  };
}

export function reviewAnswers(answers: Answers): Review {
  return result(
    topicIds.filter(id => answers[id] === "yes").map(topic => ({ topic })),
    [],
    topicIds.every(id => answers[id] === "no"),
  );
}

export function reviewRequest(raw: string): Review {
  if (raw.length > REQUEST_LIMIT || !raw.trim()) throw new RangeError("INVALID_REQUEST_LENGTH");
  const { text, quote } = normalize(raw);
  const findings: Finding[] = [];
  const hints: Hint[] = [];
  for (const topic of topicIds) {
    let optional: string | undefined;
    for (const match of text.matchAll(rules[topic])) {
      if (topic === "scope3" && !match[0].includes("3")) continue;
      if (uncertain(text, match)) {
        optional = quote(match);
        continue;
      }
      findings.push({ topic, quote: quote(match) });
      optional = undefined;
      break;
    }
    if (optional) hints.push({ label: "Exigence à confirmer", quotes: [optional] });
  }
  for (const [label, pattern] of mentions) {
    const values = new Set<string>();
    for (const match of text.matchAll(pattern)) {
      values.add(quote(match));
      if (values.size === 4) break;
    }
    if (values.size) hints.push({ label, quotes: [...values] });
  }
  return result(findings, hints);
}
