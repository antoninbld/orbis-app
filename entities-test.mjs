import test from "node:test";
import assert from "node:assert/strict";
import { pack, unpack } from "./core.ts";
import { linkedNotes, choices } from "./entities.js";
test("Entités explicites, suggestions, filtre et aller-retour Markdown", () => {
  const note = {
    id: "test",
    title: "Test",
    countries: ["FR", "US"],
    body: "## Texte",
    start: "1812",
    historical_entities: ["premier-empire-francais", "empire-russe"],
  };
  assert.deepEqual(unpack(pack(note), note.countries), note);
  assert.equal(linkedNotes([note], "FR", 1914, "").length, 1);
  assert.equal(linkedNotes([note], "RU", 1914, "").length, 1);
  assert.equal(linkedNotes([note], "US", 1914, "").length, 0);
  assert.equal(linkedNotes([note], "FR", 1914, "50").length, 0);
  assert.equal(
    linkedNotes([{ ...note, end: "1920" }], "FR", 1914, "0").length,
    1,
  );
  assert.equal(
    linkedNotes([{ ...note, historical_entities: [] }], "FR", 1914, "").length,
    0,
  );
  assert.match(
    linkedNotes(
      [{ ...note, historical_entities: undefined }],
      "US",
      1914,
      "",
    )[0].reason,
    /À vérifier/,
  );
  assert.ok(choices(note, []).some(([id]) => id === "premier-empire-francais"));
  assert.throws(() =>
    unpack(pack({ ...note, historical_entities: "erreur" }), note.countries),
  );
});
