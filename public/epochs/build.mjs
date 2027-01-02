// Adapted from A. Ourednik et al., Historical Basemaps. GPL-3.0.
// Run in a temporary directory with npm install polylabel@2.1.0
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import polylabel from "polylabel";
const revision = "2bc211ee968eef5706857a171e68c199ae47c80f";
const years = [1000, 1200, 1400, 1492, 1530, 1600, 1650, 1700, 1715, 1783, 1800, 1815, 1878, 1880, 1900, 1914, 1920, 1930, 1938, 1945, 1960, 1994, 2000];
const grouped = [1800, 1815, 1914, 1945, 1960];
const names = new Map();
const en = new Intl.DisplayNames("en", { type: "region", fallback: "none" });
const fr = new Intl.DisplayNames("fr", { type: "region", fallback: "none" });
for (let i = 0; i < 676; i++) {
  const code = String.fromCharCode(65 + Math.floor(i / 26), 65 + (i % 26));
  if (en.of(code) && fr.of(code)) names.set(en.of(code), fr.of(code));
}
for (const [a, b] of Object.entries({
  "Russian Empire": "Empire russe",
  "Ottoman Empire": "Empire ottoman",
  "German Empire": "Empire allemand",
  "Austro-Hungarian Empire": "Autriche-Hongrie",
  "Austrian Empire": "Empire d’Autriche",
  USSR: "URSS",
  "United States of America": "États-Unis",
  "Qing Empire": "Empire Qing",
  "Manchu Empire": "Empire Qing",
  "United Kingdom of Great Britain and Ireland": "Royaume-Uni",
  "Kingdom of Italy": "Royaume d’Italie",
  "Empire of Japan": "Empire du Japon",
  Prussia: "Prusse",
  Persia: "Perse",
  Siam: "Siam",
  "Denmark-Norway": "Danemark-Norvège",
  "Sweden–Norway": "Suède-Norvège",
  "German South-West Africa": "Sud-Ouest africain allemand",
  "French West Africa": "Afrique-Occidentale française",
  "French Equatorial Africa": "Afrique-Équatoriale française",
  "French Indochina": "Indochine française",
  "East Germany": "RDA",
  "West Germany": "RFA",
  "British Raj": "Indes britanniques",
  "British East India Company": "Compagnie britannique des Indes",
  "Netherlands Indies": "Indes néerlandaises",
  "Dutch East Indies": "Indes néerlandaises",
  "Viceroyalty of Brazil": "Brésil portugais",
  "Viceroyalty of New Spain": "Nouvelle-Espagne",
  "Viceroyalty of New Granada": "Nouvelle-Grenade",
  "Viceroyalty of Peru": "Vice-royauté du Pérou",
  "Viceroyalty of the Río de la Plata": "Vice-royauté du Río de la Plata",
  Australia: "Australie",
  "Australian aboriginal hunter-gatherers": "Peuples aborigènes",
  "Japan (USA)": "Japon occupé",
  "British Guiana": "Guyane britannique",
  "Belgian Congo": "Congo belge",
  "Florida (Spain)": "Floride espagnole",
  "Germany (UK)": "Zone britannique",
  "Germany (France)": "Zone française",
  "Germany (USA)": "Zone américaine",
  "Germany (Soviet)": "Zone soviétique",
  "Korea (USSR)": "Corée · zone soviétique",
  "Korea (USA)": "Corée · zone américaine",
  Korea: "Corée",
  Bavaria: "Bavière",
  Abyssinia: "Éthiopie",
  "Maratha Confederacy": "Confédération marathe",
  "Rupert's Land": "Terre de Rupert",
  "Patagonian shellfish and marine mammal hunters": "Peuples de Patagonie",
  Ceylon: "Ceylan",
  Quebec: "Québec",
  "New Zealand": "Nouvelle-Zélande",
  Burma: "Birmanie",
  Yugoslavia: "Yougoslavie",
  Czechoslovakia: "Tchécoslovaquie",
  Tibet: "Tibet",
  Zaire: "Congo",
  Malaya: "Malaisie",
  "United Provinces of the Río de la Plata":
    "Provinces-Unies du Río de la Plata",
}))
  names.set(a, b);
// Only compress consecutive observations with identical geometry and name.
// Validity is evaluated at surveyed years, never interpolated.
const runs = [],
  last = new Map();
for (const year of years) {
  const file = year + ".json";
  const source = existsSync(file)
    ? JSON.parse(readFileSync(file))
    : await (
        await fetch(
          `https://raw.githubusercontent.com/aourednik/historical-basemaps/${revision}/geojson/world_${year}.geojson`,
        )
      ).json();
  for (const {
    properties: { NAME },
    geometry,
  } of source.features) {
    if (!NAME) continue;
    let title = names.get(NAME) || NAME;
    if (year === 1800 && NAME === "Austrian Empire")
      title = "Monarchie des Habsbourg";
    if (year === 1800 && NAME === "United Kingdom") title = "Grande-Bretagne";
    if (year === 1914 && NAME === "Manchu Empire") title = "Chine";
    if (year === 1945 && NAME === "Pakistan") title = "Indes britanniques";
    const rings = geometry.coordinates.map((p) =>
      p.map((r) => {
        let x = 0,
          y = 0;
        return r.flatMap(([lon, lat]) => {
          const a = Math.round(lon * 10000),
            b = Math.round(lat * 10000),
            d = [a - x, b - y];
          x = a;
          y = b;
          return d;
        });
      }),
    );
    const key = grouped.includes(year) ? JSON.stringify([title, rings]) : null;
    const prev = key && last.get(key);
    if (grouped.includes(year) && prev && prev[1] === grouped[grouped.indexOf(year) - 1]) {
      prev[1] = year;
      continue;
    }
    if (prev && prev[1] === year) continue;
    const pt = geometry.coordinates
      .map((p) => polylabel(p, 0.06))
      .sort((a, b) => b.distance - a.distance)[0];
    const row = [
      year,
      year,
      title,
      rings,
      [+pt[0].toFixed(3), +pt[1].toFixed(3), +pt.distance.toFixed(2)],
    ];
    if (key) last.set(key, row);
    runs.push(row);
  }
}
for (const year of [0, ...years]) {
  const rows = runs.filter(([from, to]) =>
    year ? from === year && to === year : from !== to,
  );
  const data = gzipSync(JSON.stringify(rows), { level: 9 });
  writeFileSync((year || "shared") + ".bin", data);
  console.log(year, rows.length, data.length);
}
