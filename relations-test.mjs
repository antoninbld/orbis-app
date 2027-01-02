import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { prepare } from "./public/epochs/atlas.js";
import { politicalData } from "./public/epochs/relations.js";

test("1914 • rattachements, occupations et géométries partagées", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async (url) => new Response(readFileSync(url)),
  );
  const base = await prepare(1914);
  const { areas, points, groups } = politicalData(base);
  const before = base.areas.flatMap((a) => a.geometry.coordinates);
  const after = areas.flatMap((a) => a.geometry.coordinates);
  assert.equal(after.length, before.length);
  assert.deepEqual(new Set(after), new Set(before));
  assert.equal(Object.keys(groups).length, 16);
  for (const [i, f] of areas.entries()) {
    assert.equal(f.id, i);
    assert.ok(f.properties.name);
    if (f.properties.key) assert.ok(groups[f.properties.key]);
  }
  for (const [name, key, role] of [
    ["Égypte", "GB", "occ"],
    ["Veracruz", "US", "occ"],
    ["Rhodes", "IT", "occ"],
    ["Mexique", "", "local"],
    ["Port-Arthur", "JP", "admin"],
    ["Canada", "GB", "dom"],
    ["Tunisie", "FR", "pro"],
    ["Timor", "", "mix"],
    ["Dili", "PT", "col"],
    ["Kupang", "NL", "col"],
    ["Antilles danoises", "DK", "col"],
    ["Samoa allemandes", "DE", "pro"],
  ]) {
    const f = [...areas, ...points].find((f) => f.properties.name === name);
    assert.deepEqual(
      [f?.properties.key, f?.properties.role],
      [key, role],
      name,
    );
  }
  // Vérifier l’emplacement réel des polygones après séparation du fond.
  for (const [point, name] of [
    [[127, 37], "Corée"],
    [[121, 24], "Taïwan"],
    [[142, 47], "Karafuto"],
    [[138, 36.1], "Empire du Japon"],
    [[33, 35], "Chypre"],
    [[9.1, 42.15], "Corse"],
    [[-155.5, 19.65], "Hawaï"],
    [[-42, 73], "Groenland"],
    [[125.5, -9], "Timor"],
    [[-99.15, 19.43], "Mexique"],
  ]) {
    const index = base.tests.findIndex((group) =>
      group.some((inside) => inside(point)),
    );
    const j = base.tests[index].findIndex((inside) => inside(point));
    const polygon = base.areas[index].geometry.coordinates[j];
    assert.equal(
      areas.find((f) => f.geometry.coordinates.includes(polygon))?.properties
        .name,
      name,
    );
  }
});
