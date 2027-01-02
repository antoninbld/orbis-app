import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
p.setDefaultTimeout(7500);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
let rev = "first",
  files = {},
  reject = true;
let configured = true;
await p.route("**/*", async (r) => {
  const u = new URL(r.request().url());
  if (u.pathname.includes("/styles/v1/"))
    return r.fulfill({
      json: {
        version: 8,
        glyphs: "https://tiles.test/{fontstack}/{range}.pbf",
        sources: {},
        layers: [{ id: "background", type: "background" }],
      },
    });
  if (u.pathname.includes("country-boundaries-v1.json"))
    return r.fulfill({
      json: {
        tilejson: "2.2.0",
        tiles: ["https://tiles.test/{z}/{x}/{y}.pbf"],
      },
    });
  if (u.host !== "orbis.test") return r.fulfill({ status: 204 });
  if (u.pathname === "/api/mapbox")
    return r.fulfill({ json: { token: configured ? "pk.cloud.test" : "" } });
  if (u.pathname === "/api") {
    if (r.request().method() === "POST") {
      const data = r.request().postDataJSON();
      assert.equal(data.rev, rev);
      await new Promise((resolve) => setTimeout(resolve, 450));
      if (reject) return r.fulfill({ status: 502 });
      Object.assign(files, data.changes);
      rev = "next";
      return r.fulfill({ json: { rev } });
    }
    return r.fulfill({
      json: u.searchParams.get("rev") === rev ? { rev } : { rev, files },
    });
  }
  return r.fulfill({
    contentType: "text/html",
    body: readFileSync("dist/index.html"),
  });
});
const wait = (s) => p.locator("header .syncLabel." + s).waitFor();
const btn = (name) =>
  p.getByRole("button", { name, exact: true }).first().click();
try {
  await p.goto("https://orbis.test/");
  await wait("ok");
  await p.locator("#vector-map").waitFor();
  assert.equal(
    await p.evaluate(() => localStorage.getItem("orbis.mapbox.public")),
    null,
  );
  configured = false;
  await p.reload();
  await wait("ok");
  await p.locator("#earth").waitFor();
  await btn("Synchronisation GitHub");
  assert.match(await p.locator(".syncDetails").innerText(), /réussie le/);
  await btn("Fermer la fenêtre");
  await p.context().setOffline(true);
  await wait("offline");
  await p.context().setOffline(false);
  await wait("ok");
  await btn("Bibliothèque");
  await btn("Créer");
  await p.getByLabel("Titre de la fiche").fill("Essai");
  await btn("Repères");
  await p.getByLabel("Pays", { exact: true }).fill("France");
  await p.getByLabel("Pays", { exact: true }).press("Enter");
  await btn("Enregistrer");
  await wait("writing");
  await wait("error");
  assert.ok(await p.locator(".studio").isVisible());
  reject = false;
  await btn("Enregistrer");
  await wait("ok");
  assert.ok(files["fiches/essai.md"]);
  await p.reload();
  await wait("ok");
  await p.locator(".discovery b").waitFor();
  assert.equal(await p.locator(".discovery b").innerText(), "Essai");
  assert.deepEqual(errors, []);
  console.log("Mapbox, lecture, déconnexion, échec, réessai, rechargement OK");
} finally {
  await browser.close();
}
