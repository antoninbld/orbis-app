import { overlaps, year } from "./core.ts";

// Les familles servent à parcourir des régimes successifs. Les années
// guident uniquement les suggestions, jamais les liens enregistrés.
const entries = [
  ["premier-empire-francais", "Premier Empire français", "FR", 1804, 1815],
  ["consulat-francais", "Consulat français", "FR", 1799, 1804],
  [
    "premiere-republique-francaise",
    "Première République française",
    "FR",
    1792,
    1804,
  ],
  ["royaume-france", "Royaume de France", "FR", 843, 1848],
  ["republique-francaise", "République française", "FR", 1792],
  ["empire-colonial-francais", "Empire colonial français", "FR", 1534],
  [
    "saint-domingue",
    "Saint-Domingue (colonie française)",
    "FR",
    1697,
    1804,
    "HT",
  ],
  ["haiti", "Haïti indépendant", "HT", 1804],
  ["empire-russe", "Empire russe", "RU", 1721, 1917],
  ["urss", "URSS", "", 1922, 1991],
  ["empire-britannique", "Empire britannique", "GB", 1600, 1997],
  ["royaume-uni", "Royaume-Uni", "GB", 1801],
  ["empire-espagnol", "Empire espagnol", "ES", 1492, 1976],
  ["nouvelle-espagne", "Nouvelle-Espagne", "ES", 1535, 1821, "MX"],
  ["cuba-espagnole", "Cuba espagnole", "ES", 1511, 1898, "CU"],
  ["philippines-espagnoles", "Philippines espagnoles", "ES", 1565, 1898, "PH"],
  ["floride-espagnole", "Floride espagnole", "ES", 1513, 1821, "US"],
  ["etats-unis", "États-Unis", "US", 1776],
  ["republique-texas", "République du Texas", "", 1836, 1845, "US"],
  ["mexique", "Mexique indépendant", "MX", 1821],
  ["cuba", "République de Cuba", "CU", 1902],
  ["grenade", "Grenade indépendante", "GD", 1974],
  [
    "gouvernement-revolutionnaire-grenade",
    "Gouvernement révolutionnaire populaire de la Grenade",
    "GD",
    1979,
    1983,
  ],
  ["biafra", "République du Biafra", "", 1967, 1970, "NG"],
  ["nigeria", "Nigeria indépendant", "NG", 1960],
  ["timor-portugais", "Timor portugais", "PT", 1702, 1975, "TL"],
  ["timor-oriental", "République démocratique du Timor oriental", "TL", 1975],
  ["indonesie", "République d’Indonésie", "ID", 1945],
  ["australie", "Commonwealth d’Australie", "AU", 1901],
  ["empire-portugais", "Empire portugais", "PT", 1415, 1999],
  ["empire-ottoman", "Empire ottoman", "TR", 1299, 1922],
  ["empire-allemand", "Empire allemand", "DE", 1871, 1918],
  ["autriche-hongrie", "Autriche-Hongrie", "AT", 1867, 1918],
  ["empire-japon", "Empire du Japon", "JP", 1868, 1947],
  ["republique-chine", "République de Chine", "CN", 1912],
  ["royaume-italie", "Royaume d’Italie", "IT", 1861, 1946],
  ["royaume-belgique", "Royaume de Belgique", "BE", 1830],
  ["pays-bas", "Royaume des Pays-Bas", "NL", 1815],
  ["danemark", "Royaume de Danemark", "DK"],
  ["chili", "République du Chili", "CL", 1818],
];
const catalog = new Map(entries.map((row) => [row[0], row]));
export const entityName = (id) => catalog.get(id)?.[1] || id;
export const entities = (note) => note.historical_entities ?? [];
export function choices(note, notes) {
  const ranked = entries.map(([id, label, key, from, to, place]) => {
    const country = note.countries?.some((c) => c === key || c === place);
    const period = note.start && overlaps(note, from ?? -99999, to ?? 99999);
    return [
      id,
      label,
      Number(!!country) * 2 + Number(!!period) * (country ? 2 : 1),
    ];
  });
  for (const id of new Set(notes.flatMap(entities)))
    if (!catalog.has(id)) ranked.push([id, id, 0]);
  return ranked.sort((a, b) => b[2] - a[2] || a[1].localeCompare(b[1], "fr"));
}
export function linkedNotes(notes, key, date, radius) {
  const out = [];
  for (const note of notes) {
    if (
      radius !== "" &&
      !overlaps(note, date - Number(radius), date + Number(radius))
    )
      continue;
    const links = entities(note).filter((id) => catalog.get(id)?.[2] === key);
    const suggested =
      note.historical_entities == null && note.countries.includes(key);
    if (links.length || suggested)
      out.push({
        note,
        reason: suggested
          ? "À vérifier · pays associé"
          : links.map(entityName).join(" · "),
      });
  }
  return out.sort(
    (a, b) =>
      (year(a.note.start) || Infinity) - (year(b.note.start) || Infinity),
  );
}
