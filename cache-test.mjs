import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { extract } from "./core.ts";
import { api } from "./worker.ts";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const app = readFileSync("dist/index.html");
const cover = readFileSync("assets/F.jpg", "base64");
let rev = "a".repeat(40),
  fail = false;
const tree = [
  "fiches/essai.md",
  "medias/image.jpg",
  "medias/carte.jpg",
  "etat/favoris.json",
].map((path, i) => ({ path, sha: String(i + 1).repeat(40), type: "blob" }));
const calls = [],
  errors = [];
globalThis.fetch = async (url) => {
  if (url.endsWith("ref/heads/main"))
    return Response.json({ object: { sha: rev } });
  if (url.includes("/trees/")) return Response.json({ tree });
  const file = tree.find((x) => url.endsWith(x.sha));
  calls.push(file.path);
  const content = file.path.endsWith("jpg")
    ? cover
    : Buffer.from(
        file.path.endsWith("json")
          ? "[]"
          : "---\nid: essai\ntitle: Essai " +
              rev[0] +
              "\ncountries: [FR]\ncover: ../medias/image.jpg\n---\n## Contexte\n\n![Carte](../medias/carte.jpg)",
      ).toString("base64");
  return Response.json({ content });
};
async function open() {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(15000);
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route("**/*", async (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === "/api/mapbox")
      return r.fulfill({
        headers: { "X-Orbis-Scope": "owner" },
        json: { token: "" },
      });
    if (u.pathname === "/api") {
      if (fail) return r.fulfill({ status: 502 });
      const result = await api(new Request(u), {});
      return r.fulfill({ status: result.status, json: await result.json() });
    }
    return r.fulfill({ contentType: "text/html", body: app });
  });
  await p.goto("https://orbis.test/");
  return p;
}
async function ready(p) {
  await p.locator("header .syncLabel.ok").waitFor();
  await p.waitForFunction(
    () => document.querySelector(".discovery img")?.naturalWidth > 0,
  );
  await p.waitForFunction(async () => {
    const db = await new Promise((r) => {
      const o = indexedDB.open("orbis-cloud-v1");
      o.onsuccess = () => r(o.result);
    });
    if (!db.objectStoreNames.length) return false;
    const keys = await new Promise((r) => {
      const q = db.transaction("cache").objectStore("cache").getAllKeys();
      q.onsuccess = () => r(q.result);
    });
    db.close();
    return keys.length >= 3;
  });
}
try {
  const p = await open();
  await ready(p);
  assert.deepEqual(calls.splice(0).sort(), [
    "etat/favoris.json",
    "fiches/essai.md",
    "medias/image.jpg",
  ]);
  await p.reload();
  await ready(p);
  assert.deepEqual(calls, []);
  rev = "b".repeat(40);
  tree[0].sha = "5".repeat(40);
  await p.reload();
  await ready(p);
  assert.deepEqual(calls.splice(0), ["fiches/essai.md"]);
  assert.equal(await p.locator(".discovery b").innerText(), "Essai b");
  fail = true;
  await p.reload();
  await p.locator("header .syncLabel.error").waitFor();
  assert.equal(await p.locator(".discovery b").innerText(), "Essai b");
  fail = false;
  await p.reload();
  await ready(p);
  await p.locator(".discovery b").click();
  await p.waitForFunction(
    () => document.querySelector("article img")?.naturalWidth > 0,
  );
  assert.deepEqual(calls.splice(0), ["medias/carte.jpg"]);
  await p.reload();
  await ready(p);
  await p.locator("header .syncButton").click();
  await p.getByText("Reconstruire le cache").click();
  await p.locator("header .syncLabel.ok").waitFor();
  assert.ok(calls.includes("fiches/essai.md"));
  p.on("dialog", (d) => d.accept());
  await p.getByText("Effacer la copie locale").click();
  await p.getByText(/Copie désactivée/).waitFor();
  await p.waitForFunction(async () => {
    const db = await new Promise((r) => {
      const q = indexedDB.open("orbis-cloud-v1");
      q.onsuccess = () => r(q.result);
    });
    const n = await new Promise((r) => {
      const q = db.transaction("cache").objectStore("cache").count();
      q.onsuccess = () => r(q.result);
    });
    db.close();
    return n === 0;
  });
  await p.close();
  calls.length = 0;
  const second = await open();
  await ready(second);
  assert.equal(await second.locator(".discovery b").innerText(), "Essai b");
  assert.ok(calls.includes("fiches/essai.md"));
  await second.getByTitle("Menu", { exact: true }).click();
  const event = second.waitForEvent("download");
  await second.getByText("Exporter la bibliothèque").click();
  const zip = extract(readFileSync(await (await event).path()));
  assert.equal(zip["medias/carte.jpg"], cover);
  assert.equal(zip["medias/image.jpg"], cover);
  assert.match(zip["fiches/essai.md"], /Essai b/);
  assert.deepEqual(errors, []);
  console.log(
    "Cache, delta, image, panne, reconstruction, effacement et second navigateur OK",
  );
} finally {
  console.log(calls, errors);
  await browser.close();
}
