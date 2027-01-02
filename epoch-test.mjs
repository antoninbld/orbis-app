import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.setDefaultTimeout(18000);
// Local MVT test tile. One rectangular polygon with MX, worldview all, disputed false.
const fixture = Buffer.from(
  "Gm54AgoSY291bnRyeV9ib3VuZGFyaWVzEhwIARIGAAABAQICGAMiDgkAABqAQAAAgED/PwAPGgppc29fMzE2Nl8xGgl3b3JsZHZpZXcaCGRpc3B1dGVkIgQKAk1YIgUKA2FsbCIHCgVmYWxzZSiAIA==",
  "base64",
);
let fail = false;
const calls = [];
const testStyle = {
  version: 8,
  imports: [
    {
      id: "basemap",
      url: "",
      data: {
        version: 8,
        sources: {},
        layers: [],
        schema: {
          showAdminBoundaries: { type: "boolean", default: true },
          showPlaceLabels: { type: "boolean", default: true },
        },
      },
    },
  ],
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
  if (e.type() === "error" && !fail) errors.push(e.text().slice(0, 300));
});
await p.route("**/*", async (r) => {
  const u = new URL(r.request().url());
  if (u.pathname === "/api/mapbox")
    return r.fulfill({ json: { token: "pk.test.test" } });
  if (u.pathname === "/api")
    return r.fulfill({
      json: {
        rev: "test",
        files: {
          "fiches/test.md":
            "---\nid: test\ntitle: Test Atlas\nstart: 1812-09-07\ncountries: [FR, US]\nhistorical_entities: [premier-empire-francais, empire-russe]\n---\n## Texte\nTest",
        },
      },
    });
  if (u.pathname.startsWith("/epochs/")) {
    calls.push(u.pathname);
    if (fail) return r.fulfill({ status: 503 });
    if (u.pathname.endsWith(".js"))
      return r.fulfill({
        contentType: "text/javascript",
        body: readFileSync("dist" + u.pathname, "utf8").replace(
          "const { areas, labels }",
          "window.testMap=map;const { areas, labels }",
        ),
      });
    return r.fulfill({
      body: readFileSync("dist" + u.pathname),
      contentType: "application/octet-stream",
    });
  }
  if (u.hostname === "orbis.test")
    return r.fulfill({
      contentType: "text/html",
      body: readFileSync("dist/index.html"),
    });
  if (u.pathname.includes("/styles/v1/"))
    return r.fulfill({
      status: 200,
      json: testStyle,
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
  await p.goto("https://orbis.test/");
  await p.locator("header .syncLabel.ok").waitFor();
  const canvas = await p.locator("#vector-map canvas").elementHandle();
  const button = (name) => p.getByRole("button", { name, exact: true }).click();
  await button("Toutes les périodes");
  await p.locator(".years").first().waitFor();
  assert.deepEqual(calls, []);
  const camera = () =>
    p.evaluate(() => [
      window.testMap.getZoom(),
      window.testMap.getCenter().toArray(),
      window.testMap.getBearing(),
    ]);
  await button("XXᵉ siècle");
  assert.equal(await p.locator(".years button").count(), 30);
  await button("1000–1800");
  assert.deepEqual(calls, []);
  let first;
  for (const year of [
    1000, 1200, 1400, 1492, 1530, 1600, 1650, 1700, 1715, 1783, 1800, 1815,
    1878, 1880, 1886, 1890, 1895, 1898, 1899, 1900, 1905, 1910, 1914, 1918,
    1919, 1920, 1925, 1930, 1933, 1938, 1939, 1940, 1942, 1945, 1947, 1950,
    1955, 1960, 1962, 1965, 1970, 1975, 1980, 1985, 1989, 1991, 1992, 1994,
    1995, 2000,
  ]) {
    await button(year === 1000 ? "1000" : "Carte suivante");
    await p.getByText("Monde en " + year, { exact: true }).waitFor();
    await p.waitForFunction(
      () =>
        window.testMap?.getLayer("epoch-border") &&
        window.testMap.isSourceLoaded("epoch-land") &&
        testMap.querySourceFeatures("epoch-land").length > 0,
    );
    assert.equal(
      await p.evaluate(() =>
        testMap.getConfigProperty("basemap", "showAdminBoundaries"),
      ),
      false,
    );
    first ??= await camera();
    assert.deepEqual(await camera(), first);
    console.log(
      year,
      await p.evaluate(() => testMap.querySourceFeatures("epoch-land").length),
    );
  }
  for (const name of ["Progression", "Connaissances", "Exploration"])
    await button(name);
  await button("Monde actuel");
  assert.ok(await canvas.evaluate((el) => el.isConnected));
  assert.deepEqual(await camera(), first);
  assert.equal(
    await p.evaluate(() => !!testMap.getSource("epoch-land")),
    false,
  );
  assert.equal(
    await p.evaluate(() =>
      testMap.getLayoutProperty("atlas-progress", "visibility"),
    ),
    "visible",
  );
  assert.equal(calls.filter((s) => s.endsWith("shared.bin")).length, 1);
  for (const pack of ["world", "early", "late"])
    assert.equal(
      calls.filter((s) => s.endsWith("/" + pack + ".bin")).length,
      1,
    );
  assert.equal(
    await p.evaluate(() =>
      testMap.getConfigProperty("basemap", "showPlaceLabels"),
    ),
    true,
  );
  await button("Toutes les périodes");
  await button("XIXᵉ siècle");
  await p.locator(".europeMaps summary").click();
  await button("1848");
  await p.getByText("Europe en 1848", { exact: true }).waitFor();
  await button("Carte suivante");
  await p.getByText("Europe en 1850", { exact: true }).waitFor();
  assert.equal(calls.filter((s) => s.endsWith("europe.bin")).length, 1);
  assert.deepEqual(await camera(), first);
  await button("Monde actuel");
  await button("Toutes les périodes");
  await button("Progression");
  await button("XXᵉ siècle");
  await button("1914");
  await p.getByText("Monde en 1914", { exact: true }).waitFor();
  assert.ok(!calls.includes("/epochs/relations.js"));
  await button("Monde en 1914");
  await button("Puissances et occupations · 1914");
  await p.locator(".tiesPanel").waitFor();
  const idle = () =>
    p.waitForFunction(
      () =>
        testMap.isSourceLoaded("epoch-land") &&
        testMap.isSourceLoaded("ties-sites") &&
        !testMap.isMoving(),
    );
  await idle();
  const startView = await camera();
  const panel = p.locator(".tiesPanel");
  const point = async (lngLat) =>
    p.evaluate((pos) => {
      const { x, y } = testMap.project(pos);
      return [x, y];
    }, lngLat);
  const move = async (pos) => {
    await p.mouse.move(...(await point(pos)));
    await p.locator("#tip").waitFor();
    return p.locator("#tip").innerText();
  };
  const click = async (pos) => p.mouse.click(...(await point(pos)));
  const lit = () =>
    p.evaluate(() =>
      testMap
        .getSource("epoch-land")
        .serialize()
        .data.features.filter(
          (f) =>
            testMap.getFeatureState({ id: f.id, source: "epoch-land" }).lit,
        )
        .map((f) => f.properties.name),
    );
  await p.evaluate(() => testMap.jumpTo({ center: [2, 38], zoom: 3 }));
  await idle();
  assert.match(await move([2, 47]), /France/);
  assert.ok((await lit()).includes("Tunisie"));
  await click([2, 47]);
  await panel.getByText("France", { exact: true }).first().waitFor();
  const related=panel.getByLabel("Fiches de la puissance");
  await related.getByText("Premier Empire français").waitFor();
  await related.locator("select").selectOption("0");
  await related.getByText("Aucune fiche liée sur cette période.").waitFor();
  await related.locator("select").selectOption("");
  await related.getByText("Premier Empire français").waitFor();
  await move([14, 51]);
  assert.ok((await lit()).includes("Tunisie"));
  await p.keyboard.press("Escape");
  assert.deepEqual(await lit(), []);
  await button("Empire du Japon");
  assert.ok((await lit()).includes("Corée"));
  await panel.getByRole("button", { name: /^Corée/ }).click();
  await idle();
  assert.match(await move([127.6, 37.8]), /Annexée en 1910/);
  await p.keyboard.press("Escape");
  await p.evaluate(() =>
    testMap.jumpTo({ center: [-96.134, 19.193], zoom: 4 }),
  );
  await idle();
  assert.match(await move([-96.134, 19.193]), /Veracruz/);
  assert.ok(!(await lit()).includes("Mexique"));
  await click([-96.134, 19.193]);
  assert.ok((await lit()).includes("Philippines"));
  await p.keyboard.press("Escape");
  await panel.getByText("Occupations militaires").click();
  await panel.getByRole("button", { name: /^Rhodes/ }).click();
  await idle();
  assert.ok((await lit()).includes("Royaume d’Italie"));
  assert.match(await move([28.224, 36.443]), /Occupation militaire/);
  const v = await camera();
  await button("Revenir aux frontières de 1914");
  await panel.waitFor({ state: "detached" });
  assert.deepEqual(await camera(), v);
  assert.equal(
    await p.evaluate(() => !!testMap.getSource("ties-sites")),
    false,
  );
  assert.equal(
    await p
      .getByRole("button", { name: "Progression" })
      .getAttribute("aria-pressed"),
    "true",
  );
  await button("Monde en 1914");
  await button("Puissances et occupations · 1914");
  await panel.waitFor();
  assert.equal(calls.filter((s) => s.endsWith("/1914.bin")).length, 2);
  await button("Carte suivante");
  await p.getByText("Monde en 1918", { exact: true }).waitFor();
  assert.equal(await panel.count(), 0);
  await button("Monde actuel");
  assert.equal(
    await p.evaluate(() => !!testMap.getSource("epoch-land")),
    false,
  );
  assert.deepEqual(errors, []);
  console.log("OK relations", startView);
  await p.locator(".discovery b").click();
  await p
    .locator(".noteMap")
    .getByText("Carte de 1815 · 3 ans après")
    .waitFor();
  await p.locator(".noteMap").click();
  await p.getByText("Monde en 1815", { exact: true }).waitFor();
  await p.locator(".noteMap").click();
  await p.locator("aside").getByTitle("Fermer", { exact: true }).click();
  await button("Toutes les périodes");
  fail = true;
  await button("1815");
  await p.getByText(/Carte historique indisponible/).waitFor();
  await p.getByTitle("Cartographie Mapbox").click();
  await p.getByText(/Masquer l’essai/).click();
  const n = calls.length;
  await p.reload();
  await button("Toutes les périodes");
  assert.equal(await p.locator(".years").count(), 0);
  assert.equal(calls.length, n);
  assert.deepEqual(errors, []);
  console.log("OK", calls);
} finally {
  console.log(errors);
  await b.close();
}
