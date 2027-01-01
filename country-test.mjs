import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "reduce",
});
p.setDefaultTimeout(7500);
const errors = [];
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e.message);
});
const btn = (name) =>
  p.getByRole("button", { name, exact: true }).first().click();
const country = async (name) => {
  await p.locator("header .syncLabel.ok").waitFor();
  await p.keyboard.press("Control+k");
  await p.fill(".query", name);
  await p.keyboard.press("Enter");
  await p.locator("aside h1", { hasText: name }).waitFor();
};
let rev = "v",
  fail = false;
const files = {
  "pays/FR.json": JSON.stringify("Résumé initial"),
  "medias/test.jpg": readFileSync("assets/F.jpg", "base64"),
  "fiches/essai.md":
    "---\nid: essai\ntitle: Une fiche de France\ncountries: [FR]\ncover: ../medias/test.jpg\n---\n## Contexte\n\nUne fiche",
};
await p.route("**/*", (r) => {
  const u = new URL(r.request().url());
  if (u.pathname === "/api/mapbox") return r.fulfill({ json: { token: "" } });
  if (u.pathname === "/api") {
    if (r.request().method() === "POST") {
      const data = r.request().postDataJSON();
      if (fail) return r.fulfill({ status: 502 });
      assert.equal(data.rev, rev);
      Object.assign(files, data.changes);
      rev += "1";
      return r.fulfill({ json: { rev } });
    }
    return r.fulfill({
      json: rev === u.searchParams.get("rev") ? { rev } : { rev, files },
    });
  }
  return r.fulfill({
    contentType: "text/html",
    body: readFileSync("dist/index.html"),
  });
});
try {
  await p.goto("https://orbis.test/");
  await country("France");
  await btn("Modifier le pays");
  assert.equal(
    await p.getByLabel("Résumé historique").inputValue(),
    "Résumé initial",
  );
  await p.getByLabel("Capitale").fill("Paris");
  await p.getByLabel("Langues officielles").fill("Français");
  await p.getByLabel("Superficie (km²)").fill("551 695");
  await p.getByLabel("Sources").fill("https://example.com/");
  await p.getByLabel("Population", { exact: true }).fill("68 000 000");
  await p.getByLabel("Année de référence").fill("2025");
  await p.getByLabel("Résumé historique").fill("Résumé modifié");
  await btn("Couverture");
  await btn("Une fiche de France");
  await p.getByRole("slider").fill("75");
  await btn("Enregistrer");
  await p.locator(".countryEditor").waitFor({ state: "detached" });
  assert.equal(JSON.parse(files["pays/FR.json"]).cover, "medias/test.jpg");
  await p.reload();
  await country("France");
  const banner = p.locator("aside .countryBanner");
  assert.equal(
    await banner.locator("img").evaluate((i) => i.style.objectPosition),
    "50% 75%",
  );
  for (const [width, height] of [
    [1920, 1200],
    [1280, 720],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height });
    const box = await banner.boundingBox();
    const cardHeight = Math.min(355, Math.max(180, height * 0.3));
    assert.ok(box.height >= cardHeight * 0.92 && box.height <= cardHeight);
    console.log(width, height, box.width, box.height);
    if (process.env.SNAP)
      await banner.screenshot({ path: "/tmp/cover" + height + ".png" });
  }
  await p.getByText("Repères du pays", { exact: true }).click();
  assert.match(await p.locator("aside").innerText(), /Résumé modifié/);
  await banner.hover();
  await btn("Modifier la couverture");
  await p.locator("dialog input[type=file]").setInputFiles("assets/N.jpg");
  await p.locator("dialog .countryBanner img").waitFor();
  await p.waitForFunction(
    () => !document.querySelector("dialog fieldset").disabled,
  );
  const displayed = await banner.boundingBox();
  const preview = await p.locator("dialog .countryBanner img").boundingBox();
  assert.ok(
    Math.abs(
      displayed.width / displayed.height - preview.width / preview.height,
    ) < 0.01,
  );
  await p.getByRole("slider").fill("34");
  fail = true;
  await btn("Enregistrer");
  await p.locator("dialog [role=alert]").waitFor();
  fail = false;
  await btn("Enregistrer");
  await p.locator(".countryEditor").waitFor({ state: "detached" });
  assert.equal(
    files[JSON.parse(files["pays/FR.json"]).cover],
    readFileSync("assets/N.jpg", "base64"),
  );
  await banner.hover();
  await btn("Modifier la couverture");
  await btn("Retirer la couverture");
  await btn("Enregistrer");
  await banner.locator(".coverMap").waitFor();
  assert.equal(JSON.parse(files["pays/FR.json"]).cover, "");
  assert.ok(files["medias/test.jpg"]);
  assert.equal(errors.length, 0);
  console.log(
    "Présentation, galerie, sauvegarde, cadrage, échec et suppression OK",
  );
} finally {
  await b.close();
}
