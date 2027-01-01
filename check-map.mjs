import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.setDefaultTimeout(7500);
// Local MVT test tile. One rectangular polygon with MX, worldview all, disputed false.
const fixture = Buffer.from(
  "Gm54AgoSY291bnRyeV9ib3VuZGFyaWVzEhwIARIGAAABAQICGAMiDgkAABqAQAAAgED/PwAPGgppc29fMzE2Nl8xGgl3b3JsZHZpZXcaCGRpc3B1dGVkIgQKAk1YIgUKA2FsbCIHCgVmYWxzZSiAIA==",
  "base64",
);
let fail = false;
const testStyle = {
  version: 8,
  sources: {},
  glyphs: "https://tests.invalid/{fontstack}/{range}.pbf",
  layers: [
    {
      id: "background",
      type: "background",
      paint: { "background-color": "#124461" },
    },
  ],
};
const errors = [];
p.on("pageerror", (err) => errors.push(err.stack.slice(0, 800)));
p.on("console", (e) => {
  if (e.type() === "error") console.log("ERROR", e.text().slice(0, 300));
});
await p.route("**/*", async (r) => {
  const u = new URL(r.request().url());
  if (u.hostname === "orbis.test")
    return r.fulfill({
      contentType: "text/html",
      body: readFileSync("docs/index.html"),
    });
  if (u.pathname.includes("/styles/v1/"))
    return r.fulfill({
      status: fail ? 403 : 200,
      json: fail ? { message: "Forbidden" } : testStyle,
    });
  if (u.host === "tests.invalid" && /^\/\d+\//.test(u.pathname))
    return r.fulfill({ body: fixture, contentType: "application/x-protobuf" });
  if (u.pathname.endsWith(".json"))
    return r.fulfill({
      json: {
        tilejson: "2.0.0",
        tiles: ["https://tests.invalid/{z}/{x}/{y}.pbf"],
        minzoom: 0,
        maxzoom: 4,
        vector_layers: [
          {
            id: "country_boundaries",
            fields: {
              iso_3166_1: "String",
              worldview: "String",
              disputed: "String",
            },
          },
        ],
      },
    });
  return r.fulfill({ status: 204 });
});
try {
  await p.goto("https://orbis.test/orbis-app/");
  const config = () => p.getByTitle("Cartographie Mapbox").click();
  const activate = async () => {
    await p.fill(".mapSettings input", "pk.test.test");
    await p.getByText("Activer Mapbox", { exact: true }).click();
  };
  await config();
  await activate();
  await p.waitForTimeout(3000);
  console.log((await p.locator("body").innerText()).slice(-450));
  console.log("canvas", await p.locator("#vector-map canvas").count());

  await p.locator("#vector-map canvas").waitFor();
  const surface = await p.locator("#vector-map canvas").elementHandle();
  assert.equal(
    await p.locator(".legend [aria-pressed=true]").getAttribute("aria-label"),
    "Exploration",
  );
  for (const name of ["Progression", "Connaissances", "Exploration"]) {
    await p.getByRole("button", { name, exact: true }).click();
    await p.waitForTimeout(600);
    assert.equal(
      await p.locator(".ramp span").count(),
      name === "Progression" ? 16 : 0,
    );
    assert.ok(await surface.evaluate((el) => el.isConnected));
    if (name === "Progression") {
      const sample = () =>
        p.screenshot({ clip: { x: 660, y: 385, width: 30, height: 30 } });
      await p.waitForTimeout(600);
      const before = await sample();
      await p.mouse.move(700, 400);
      await p.getByText("Mexique · 3 fiches").waitFor();
      await p.waitForTimeout(600);
      assert.ok(
        before.equals(await sample()),
        "Le survol a modifié la teinte du Mexique",
      );
    }
    if (process.env.SNAP)
      await p.screenshot({ path: "/tmp/" + process.env.SNAP + name + ".png" });
  }
  await p.mouse.move(700, 400);
  await p.getByText("Mexique · 3 fiches").waitFor();
  await p.mouse.click(700, 400);
  await p.getByText("Mexique", { exact: true }).first().waitFor();
  console.log("MX click OK");
  await p.locator(".card").nth(1).locator("button").first().click();
  await p.getByText("Voir les lieux").click();
  for (const x of ["Camps", "bataille", "mouvement", "relation"])
    await p.getByText(x, { exact: true }).first().click();
  await p.waitForTimeout(1100);
  await p.getByTitle("Fermer", { exact: true }).click();
  await config();
  await p.getByText("Effacer le jeton", { exact: false }).click();
  await p.locator("#earth").waitFor();
  fail = true;
  await config();
  await activate();
  await p.locator("[role=alert]").waitFor();
  console.log(await p.locator("[role=alert]").innerText());
  assert.equal(await p.locator("#earth").count(), 1);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
