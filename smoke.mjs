import { chromium } from "playwright-core";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(7500);
  const errors = [];
  p.on("pageerror", (err) => errors.push(err.message));
  await p.goto(pathToFileURL(resolve("dist/index.html")).href);
  await p.waitForTimeout(1500);
  const surface = await p.locator("#earth").elementHandle();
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
    if (process.env.SNAP)
      await p.screenshot({ path: "/tmp/" + process.env.SNAP + name + ".png" });
  }
  await p.mouse.move(440, 385);
  await p.mouse.down();
  await p.mouse.move(530, 420, { steps: 5 });
  await p.mouse.up();
  assert.equal(await p.locator("aside").count(), 0);
  for (const name of ["Fidji", "Monaco", "Islande", "Mexique"]) {
    await p.keyboard.press("Control+k");
    await p.fill(".query", name);
    await p.keyboard.press("Enter");
    await p.locator("aside h1").waitFor();
    assert.equal(await p.locator("aside h1").innerText(), name);
  }
  await p.locator(".card").nth(1).locator("button").first().click();
  await p.getByText("Voir les lieux").click();
  for (const x of ["Camps", "bataille", "mouvement", "relation"])
    await p.getByText(x, { exact: true }).first().click();
  await p.waitForTimeout(500);
  await p.getByText("Palo Alto · 8 mai 1846").click();
  await p.getByTitle("Fermer", { exact: true }).click();
  await p.getByTitle("Menu", { exact: true }).click();
  const zip = p.waitForEvent("download");
  await p.getByText("Exporter la bibliothèque").click();
  const file = await zip;
  assert.equal(file.suggestedFilename(), "Orbis.zip");
  await p.locator("input[multiple]").setInputFiles({
    name: "Atlas.zip",
    mimeType: "application/zip",
    buffer: (await import("node:fs")).readFileSync(await file.path()),
  });
  await p.getByText("Confirmer l’import").waitFor();
  assert.equal(await p.locator("select").count(), 7);
  assert.equal(await p.locator("select").first().inputValue(), "Ignorer");
  assert.deepEqual(errors, []);
  console.log("Rotation, petits pays, lieux, ZIP et doublons OK");
} finally {
  await browser.close();
}
