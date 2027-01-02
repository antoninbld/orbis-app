import { chromium } from "playwright-core";
import { resolve } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "reduce",
});
p.setDefaultTimeout(5000);
const errors = [];
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e.message.slice(0, 200));
});
const btn = (name) =>
    p.getByRole("button", { name, exact: true }).first().click(),
  field = (name) =>
    p
      .locator("input,textarea,select")
      .and(p.getByLabel(name, { exact: true }))
      .first(),
  set = async (name, value) => field(name).fill(value),
  shot = async (name) =>
    p.screenshot({ path: resolve(tmpdir(), name + ".png") });
async function pick(name, term) {
  await set(name, term);
  await field(name).press("Enter");
}
try {
  await p.goto(
    pathToFileURL(resolve(process.env.HTML || "dist/index.html")).href,
  );
  await p.locator(".discovery b").waitFor();
  await btn("Bibliothèque");
  await btn("Créer");
  await set("Titre de la fiche", "L’annexion du Texas");
  await set(
    "Description",
    "De la république indépendante au 28e État de l’Union.",
  );
  await btn("Repères");
  const picker = p.locator(".picker").filter({ has: field("Pays") });
  for (const term of ["AU", "Australie"]) {
    await set("Pays", term);
    const results = picker.locator(".results button");
    assert.match(await results.first().innerText(), /Australie$/);
    assert.doesNotMatch(await picker.innerText(), /Ashmore/);
    await field("Pays").press("Enter");
    const chip = picker.locator(".chips button").filter({ hasText: "Australie" });
    await chip.click();
  }
  await pick("Pays", "Mexique");
  await pick("Pays", "US");
  await set("Début année", "1845");
  await field("Début mois").selectOption("12");
  await field("Début jour").selectOption("29");
  await pick("Entités historiques", "République du Texas");
  await pick("Périodes", "XIXe");
  await pick("Fiches liées", "révolution texane");
  await shot("metadata");
  await btn("Rédaction");
  await field("Couverture").setInputFiles("assets/M.jpg");
  await p.locator(".coverPick img").waitFor();
  await set(
    "Texte",
    "Le **29 décembre 1845**, le Texas rejoint les États-Unis.",
  );
  await btn("Titre");
  await set("Titre de section", "Une frontière contestée");
  await btn("Question");
  await set("Question", "En quelle année ?");
  await set("Réponse", "1845");
  await shot("write");
  await btn("Lieux");
  await btn("Placer un lieu");
  await p.waitForTimeout(650);
  await p.mouse.click(720, 450);
  await set("Nom du lieu", "Repère de test");
  await shot("places");
  await btn("Enregistrer");
  await p.locator("aside h1").waitFor();
  await btn("République du Texas");
  assert.equal(await field("Filtrer par entité historique").inputValue(),"republique-texas");
  await p.keyboard.press("Escape");
  await btn("Modifier");
  await btn("Markdown");
  assert.match(
    await field("Markdown").inputValue(),
    /\[!question\]- En quelle année/,
  );
  await btn("Repères");
  assert.match(
    await p.locator(".writeArea").innerText(),
    /l-annexion-du-texas/,
  );
  await set("Titre de la fiche", "Autre titre");
  await btn("Enregistrer");
  await p.locator("aside h1", { hasText: "Autre titre" }).waitFor();
  await p.reload();
  await p.locator(".discovery b").waitFor();
  await btn("Bibliothèque");
  await p.getByText("Autre titre", { exact: true }).click();
  await p.getByRole("button", { name: "République du Texas", exact: true }).waitFor();
  await p.getByText("Voir les lieux").click();
  await btn("lieu");
  await p
    .getByText(/Repère de test/)
    .first()
    .waitFor();
  await btn("Modifier");
  await btn("Repères");
  assert.match(
    await p.locator(".writeArea").innerText(),
    /l-annexion-du-texas/,
  );
  assert.equal(errors.length, 0);
  console.log("Édition OK");
} finally {
  await shot("last-editor");
  await b.close();
}
