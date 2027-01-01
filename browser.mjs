import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { resolve } from "node:path";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.setDefaultTimeout(4500);
p.on("pageerror", (e) => console.log("ERR", e.message.slice(0, 200)));
p.on("console", (e) => console.log(e.text().slice(0, 300)));
const wait = async (n = 900) => p.waitForTimeout(n),
  snap = async (id) => {
    await wait();
    await p.screenshot({ path: tmpdir() + "/" + id + ".png" });
  },
  click = async (s) => p.getByText(s, { exact: true }).first().click(),
  icon = async (s) => p.getByTitle(s, { exact: true }).first().click();
await p.goto(pathToFileURL(resolve("dist/index.html")).href);
await wait(1400);
await snap("start");
console.log((await p.locator("body").innerText()).slice(0, 300));
await p.keyboard.press("Control+k");
await p.fill(".query", "Mexique");
await p.keyboard.press("Enter");
await snap("country");
await click("La guerre américano-mexicaine");
await snap("read");
const esc = () => p.keyboard.press("Escape");
await icon("Lecture");
await wait();
await icon("Lecture");
await wait();
await esc();
await esc();
await icon("Fermer");
await wait();
for (let [width, height] of [
  [1280, 720],
  [1440, 900],
  [1920, 1080],
]) {
  await p.setViewportSize({ width, height });
  await snap("dark" + width);
  await icon("Changer de thème");
  await snap("light" + width);
  await icon("Changer de thème");
}
await p.setViewportSize({ width: 1440, height: 900 });
await wait();
await p.mouse.move(440, 385);
await wait(300);
console.log("hover", await p.locator("#tip").innerText());
await p.mouse.click(440, 385);
await wait();
console.log(await p.locator("h1").innerText());
await icon("Fermer");
await wait();
await click("Toutes les périodes");
await click("1847");
await wait(300);
console.log("filtre", await p.locator(".period p").innerText());
await click("Réinitialiser");
await icon("Fermer la frise");
await click("Bibliothèque");
await click("Créer");
await p.getByLabel("Titre de la fiche").fill("Épreuve");
await click("Markdown");
await p
  .getByLabel("Markdown", { exact: true })
  .fill("## Essai\n\nUne note française");
await click("Repères");
await p.getByLabel("Pays", { exact: true }).fill("France");
await p.getByLabel("Pays", { exact: true }).press("Enter");
await click("Enregistrer");
await wait();
console.log("saved", await p.locator("h1").innerText());
await p.reload();
await wait();
await click("Bibliothèque");
await click("Épreuve");
await wait();
console.log("reload", await p.locator("article").innerText());
await icon("Fermer");
await icon("Menu");
await click("Quiz");
await click("Révéler la réponse");
await click("Acquis");
await esc();
await p.locator("input[multiple]").setInputFiles(
  ["one", "two", "bad"].map((name) => ({
    name: name + ".md",
    mimeType: "text/markdown",
    buffer: Buffer.from(
      name === "bad"
        ? "invalide"
        : "---\nid: " +
            name +
            "\ntitle: " +
            name +
            "\ncountries: [FR]\n---\nTest",
    ),
  })),
);
await wait();
console.log("import", await p.locator(".dialog").innerText());
await click("Confirmer l’import");
await wait();
await click("Bibliothèque");
console.log("total", await p.locator(".card").count());
assert.equal(await p.locator(".card").count(), 6);
await b.close();
