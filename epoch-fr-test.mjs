import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { prepare } from "./public/epochs/atlas.js";

test("Libellés français des cartes mondiales et européennes", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async (url) => new Response(readFileSync(url)),
  );
  const source = readFileSync(new URL("./app.jsx", import.meta.url), "utf8");
  const years = ["epochs", "europeDates"].flatMap((id) =>
    JSON.parse(source.split(`const ${id} = `)[1].split(";")[0]),
  );
  assert.equal(new Set(years).size, 65);
  const expected = {
    1848: ["Prusse"],
    1886: ["État indépendant du Congo"],
    1914: ["Empire russe"],
    1920: ["Russie soviétique"],
    1930: ["URSS"],
    1965: ["Congo-Léopoldville"],
    1975: ["Zaïre", "Timor oriental"],
    1991: ["Russie"],
  };
  const english =
    /\b(Kingdom|Khanate|Islands|Sultanate|Republic|Duchy|States|Emirate|Hunters|British|French|United|Korea|Russia|Soviet|Germany|Protectorate|Dutch|Eastern|Western|and|of|dynasty|Confederation)\b/;
  let cache;
  for (const year of years) {
    const data = await prepare(year, undefined, cache);
    cache = data.common;
    const names = new Set(data.areas.map((f) => f.properties.name));
    for (const name of names) {
      assert.ok(name.trim(), String(year));
      assert.doesNotMatch(name, english, `${year} ${name}`);
    }
    for (const label of data.labels)
      assert.ok(
        names.has(label.properties.name),
        `${year} ${label.properties.name}`,
      );
    for (const name of expected[year] || [])
      assert.ok(names.has(name), `${year} ${name}`);
  }
});
