import test from "node:test";
import assert from "node:assert/strict";
import {
  valid,
  overlaps,
  extract,
  pack,
  unpack,
  archive,
  allowed,
  questions,
} from "./core.ts";
import worker, { api } from "./worker.ts";
import { readFileSync } from "node:fs";
test("Frise, dates partielles, avant notre ère", () => {
  for (const s of ["-44", "1848-02", "2000-02-29"]) assert.ok(valid(s));
  for (const s of ["0", "1900-02-29", "1810-13"]) assert.ok(!valid(s));
  const a = { start: "1846", end: "1848" };
  for (let y of [1846, 1847, 1848]) assert.ok(overlaps(a, y, y));
  assert.ok(!overlaps(a, 1850, 1850));
});
test("Import et export sans perte", () => {
  let a = unpack(readFileSync("templates/Orbis-Modele.md", "utf8"), [
    "MX",
    "US",
  ]);
  a.extra = "éà";
  assert.deepEqual(unpack(pack(a), ["MX", "US"]), a);
  const f = {
    "fiches/test.md": pack(a),
    "medias/photo.png": "AQID",
    "medias/scan.pdf": "BAUD",
    "etat/favoris.json": "[]",
  };
  assert.deepEqual(extract(archive(f)), f);
  assert.throws(() => extract(archive({ "../fiches/a.md": "texte" })));
  assert.ok(!allowed("medias/../../etc.pdf"));
  assert.equal(
    questions("> [!question]- Pourquoi ?\n> Exemple")[0][1],
    "Exemple",
  );
});
test("Accès privé par défaut", async () => {
  for (let p of ["/", "/api", "/medias/test.pdf"])
    assert.equal(
      (await worker.fetch(new Request("https://orbis.local" + p), {})).status,
      403,
    );
});
test("Révision obsolète, aucune écriture", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ object: { sha: "remote" } }),
  );
  const r = await api(
    new Request("https://orbis.local/api", {
      method: "POST",
      body: JSON.stringify({
        rev: "local",
        changes: { "fiches/test.md": "édition" },
      }),
    }),
    {},
  );
  assert.equal(r.status, 409);
  assert.equal(mock.mock.callCount(), 1);
});
test("Identité signée mais non autorisée", async (t) => {
  const { generateKeyPair, exportJWK, SignJWT } = await import("jose");
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const config = {
    ISSUER: "https://test.invalid",
    EMAIL: "owner@example.com",
    REPO: "test",
    TOKEN: "test",
    AUD: "atlas",
  };
  const token = await new SignJWT({ email: "other@example.com" })
    .setProtectedHeader({ alg: "RS256" })
    .setIssuer(config.ISSUER)
    .setAudience("atlas")
    .setExpirationTime("1m")
    .sign(privateKey);
  const publicJwk = await exportJWK(publicKey);
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ keys: [publicJwk] }),
  );
  const req = new Request("https://orbis.local/api", {
    headers: { "Cf-Access-Jwt-Assertion": token },
  });
  assert.equal((await worker.fetch(req, config)).status, 403);
  const own = await new SignJWT({ email: config.EMAIL })
    .setProtectedHeader({ alg: "RS256" })
    .setIssuer(config.ISSUER)
    .setAudience(config.AUD)
    .setExpirationTime("1m")
    .sign(privateKey);
  const mapRequest = (jwt) =>
    new Request("https://orbis.local/api/mapbox", {
      headers: { "Cf-Access-Jwt-Assertion": jwt },
    });
  assert.equal((await worker.fetch(mapRequest(token), config)).status, 403);
  for (const value of [undefined, "sk.fake.key", "pk.test.test"]) {
    const res = await worker.fetch(mapRequest(own), {
      ...config,
      MAPBOX_TOKEN: value,
    });
    assert.match(res.headers.get("cache-control"), /no-store/);
    assert.deepEqual(await res.json(), {
      token: value === "pk.test.test" ? value : "",
    });
  }
});

test("Couleurs de progression et seuils de la légende", async () => {
  const { progression, steps, marker } = await import("./palette.js");
  assert.equal(progression(0)[3], 0);
  assert.equal(steps.length, 16);
  assert.equal(marker(0), undefined);
  assert.ok(marker(4).radius > marker(2).radius);
  assert.equal(marker(200).radius, 17);
  assert.deepEqual(
    [1, 2, 5, 10, 25].map((n) => marker(n).color),
    ["#F5DEB3", "#EBC07D", "#E69B45", "#CF6A32", "#A63D28"],
  );
  for (const [i, step] of steps.entries()) {
    const counts = [step.min, (steps[i + 1]?.min ?? 1001) - 1];
    for (const n of counts) {
      const [r, g, b] = progression(n);
      assert.ok(r > g && r > b);
      assert.equal(
        Number.parseInt(steps[i].color.slice(1), 16),
        (r << 16) + (g << 8) + b,
      );
    }
  }
});

test("Mapbox · filtrage des jetons et couleurs de sélection", async () => {
  const { mapColor, validToken } = await import("./map-config.js");
  const { steps } = await import("./palette.js");
  for (const t of ["sk.fake.value", "pk.incomplet", "", undefined])
    assert.equal(validToken(t), false);
  assert.ok(validToken("pk.exemple.signature"));
  const p = { counts: { MX: 3, FR: 0 } };
  assert.equal(mapColor("MX", p, steps), steps[2].color);
  assert.equal(mapColor("FR", p, steps), null);

  assert.equal(mapColor("MX", { ...p, selected: ["MX"] }, steps), "#ff9d30");
});
import { splitBlocks, markdown, slug, dateIssue } from "./composition.js";
test("Blocs et Markdown sans perte", () => {
  for (const md of [
    readFileSync("templates/Orbis-Modele.md", "utf8"),
    "## Début\n\n\n> [!tip] Détail\n> Une ligne\n> et une autre\n\n> [!question]- Quand ?\n> En 1845\n\n![Texas](../medias/texas.jpg)\n\n> Citation\n\n[[fiche|titre]]\n",
    "~~~\n\n## code\n~~~",
  ])
    assert.equal(markdown(splitBlocks(md)), md);
});
test("Identifiants et ordre des dates historiques", () => {
  assert.equal(slug("L’été", new Set(["l-ete"])), "l-ete-2");
  assert.equal(dateIssue("-44", "-43"), "");
  assert.ok(dateIssue("-43", "-44"));
  assert.ok(dateIssue("1900-02-29"));
  assert.equal(dateIssue("1845-12-29", "1845"), "");
});
test("Configuration Mapbox réservée au propriétaire et sans secret GitHub", async () => {
  const req = new Request("https://orbis.local/api/mapbox");
  assert.equal(
    (await worker.fetch(req, { MAPBOX_TOKEN: "pk.exemple.public" })).status,
    403,
  );
});
import { readLibrary, readBatches } from "./loading.js";
test("Chargement progressif, fichiers binaires et réponse tronquée", async (t) => {
  const tree = [
    { path: "medias/a.jpg", sha: "a", type: "blob" },
    { path: "fiches/b.md", sha: "b", type: "blob" },
    { path: "README.md", type: "blob" },
  ];
  const payloads = [
    { object: { sha: "rev" } },
    { tree },
    { content: "YWJj" },
    { content: Buffer.from("Été").toString("base64") },
  ];
  t.mock.method(globalThis, "fetch", async () =>
    Response.json(payloads.shift()),
  );
  const response = await api(
    new Request("https://orbis.local/api", {
      headers: { accept: "application/x-ndjson" },
    }),
    {},
  );
  const points = [];
  const data = await readLibrary(response, (n, total) =>
    points.push([n, total]),
  );
  assert.deepEqual(points, [
    [0, 2],
    [1, 2],
    [2, 2],
  ]);
  assert.equal(data.rev, "rev");
  assert.equal(data.files["medias/a.jpg"], "YWJj");
  assert.equal(data.files["fiches/b.md"], "Été");
  const truncated = new Response('{"total":1}\n', {
    headers: { "content-type": "application/x-ndjson" },
  });
  await assert.rejects(
    readLibrary(truncated, () => {}),
    /incomplète/,
  );
});
import { profileFor, readCountry, gallery } from "./country.js";
test("Pays · anciennes présentations et choix explicite de la carte", () => {
  const c = { id: "MX", p: 100, year: 2020 };
  const v = profileFor(c, "Mexico", JSON.stringify("Résumé personnel"));
  assert.equal(v.summary, "Résumé personnel");
  assert.equal(v.cover, "medias/N.jpg");
  assert.equal(profileFor({ id: "US" }, "").cover, "medias/F.jpg");
  const raw = JSON.stringify({ ...v, cover: "", position: 87 });
  assert.equal(profileFor(c, "Mexico", raw).cover, "");
  assert.equal(readCountry(raw).position, 87);
  for (const cover of [
    "https://exemple.net/photo.jpg",
    "medias/../secret.png",
    "medias/doc.pdf",
  ])
    assert.throws(() => readCountry(JSON.stringify({ ...v, cover })));
});
test("Pays · galerie limitée aux images disponibles dans les fiches associées", () => {
  const files = {
    "medias/a.jpg": "image",
    "medias/b.webp": "image",
    "medias/c.png": "image",
    "medias/doc.pdf": "pdf",
  };
  const notes = [
    {
      countries: ["FR"],
      title: "Paris",
      cover: "../medias/a.jpg",
      body: "![Lyon](../medias/b.webp) ![[a.jpg]] ![[doc.pdf]] ![[missing.jpg]]",
    },
    { countries: ["MX"], title: "Mexico", cover: "c.png", body: "" },
  ];
  assert.deepEqual(gallery(notes, "FR", files), [
    ["medias/a.jpg", "Paris"],
    ["medias/b.webp", "Lyon"],
  ]);
});

test("Survol du globe selon les fiches de la période active", async () => {
  const { hoverStyle, steps } = await import("./palette.js");
  for (const { min } of steps)
    assert.equal(hoverStyle("Progression", min), "outline");
  assert.equal(hoverStyle("Progression", 0), "turquoise");
  assert.equal(hoverStyle("Progression"), "turquoise");
  assert.equal(hoverStyle("Exploration", 2), "none");
  assert.equal(hoverStyle("Connaissances", 3), "turquoise");
});

test("Lecture par lots au-delà de 50 appels, puis contrôle de révision", async (t) => {
  const tree = Array.from({ length: 113 }, (_, i) => ({
    type: "blob",
    path: "fiches/test-" + i + ".md",
    sha: String(i),
  }));
  let calls = 0,
    rev = "first";
  t.mock.method(globalThis, "fetch", async (url) => {
    if (++calls > 50) throw Error("Limite dépassée");
    if (url.endsWith("/ref/heads/main"))
      return Response.json({ object: { sha: rev } });
    if (url.includes("/trees/")) return Response.json({ tree });
    return Response.json({
      content: Buffer.from("été " + url.split("/").pop()).toString("base64"),
    });
  });
  const send = async (path) => {
    calls = 0;
    const r = await api(
      new Request("https://orbis.local" + path, {
        headers: { accept: "application/x-ndjson" },
      }),
      {},
    );
    if (!r.ok) throw Error(String(r.status));
    return r;
  };
  const points = [];
  const data = await readBatches(send, "old", (n, total) => {
    assert.equal(total, tree.length);
    points.push(n);
  });
  assert.equal(data.rev, rev);
  assert.equal(Object.keys(data.files).length, tree.length);
  assert.equal(data.files["fiches/test-112.md"], "été 112");
  assert.deepEqual(
    points,
    Array.from({ length: 114 }, (_, i) => i),
  );
  assert.deepEqual(await readBatches(send, rev), { rev });
  assert.equal(calls, 1);
  await assert.rejects(
    readBatches(send, undefined, (n) => {
      if (n === 16) rev = "next";
    }),
    /409/,
  );
  await assert.rejects(
    readBatches(async (path) => {
      const res = await send(path);
      if (path.includes("snapshot"))
        return new Response('{"total":16}\n', { headers: res.headers });
      return res;
    }),
    /incomplète/,
  );
});

import { changesSince, savedSnapshot, reference } from "./delta.js";
test("Delta · ajouts, suppression, écriture confirmée et changement de révision", async () => {
  const rev = "a".repeat(40),
    next = "b".repeat(40),
    sha = "1".repeat(40),
    sha2 = "2".repeat(40);
  const old = {
    rev,
    hashes: { "fiches/a.md": sha, "fiches/b.md": sha },
    files: { "fiches/a.md": "A", "fiches/b.md": "B" },
  };
  const hashes = {
    "fiches/a.md": sha,
    "fiches/c.md": sha2,
    "medias/a.jpg": sha2,
  };
  const send = async (path) => {
    const params = new URL(path, "https://orbis.local").searchParams;
    if (params.has("index")) return Response.json({ rev: next, hashes });
    assert.equal(params.get("items"), "1");
    return Response.json({ rev: next, files: { "fiches/c.md": "C" } });
  };
  const full = await changesSince(send, old);
  assert.deepEqual(full.files, {
    "fiches/a.md": "A",
    "fiches/c.md": "C",
    "medias/a.jpg": reference("medias/a.jpg", sha2, next),
  });
  const saved = savedSnapshot(
    full,
    { ...full.files, "fiches/c.md": "D" },
    { rev, hashes: { "fiches/c.md": sha } },
  );
  assert.equal(saved.hashes["fiches/c.md"], sha);
  assert.equal(
    saved.files["medias/a.jpg"],
    reference("medias/a.jpg", sha2, rev),
  );
  for (const page of [
    { rev, files: { "fiches/c.md": "D" } },
    { rev: next, files: {} },
  ]) {
    await assert.rejects(
      changesSince(
        (url) => (url.includes("items") ? Response.json(page) : send(url)),
        old,
      ),
    );
  }
  assert.equal(old.files["fiches/b.md"], "B");
});
test("Delta · le Worker refuse les lots hors limites et les médias incohérents", async (t) => {
  const rev = "a".repeat(40),
    sha = "1".repeat(40);
  const tree = [
    { path: "medias/a.jpg", type: "blob", sha },
    { path: "fiches/b.md", type: "blob", sha },
  ];
  t.mock.method(globalThis, "fetch", async (url) =>
    Response.json(url.endsWith("/main") ? { object: { sha: rev } } : { tree }),
  );
  const read = (q) => api(new Request("https://orbis.local/api?" + q), {});
  assert.equal((await read("items=0&snapshot=" + rev)).status, 400);
  assert.equal((await read("items=1&snapshot=old")).status, 409);
  assert.equal(
    (await read("items=" + Array(17).fill(1).join(",") + "&snapshot=" + rev))
      .status,
    400,
  );
  assert.equal(
    (await read("media=fiches/b.md&sha=" + sha + "&snapshot=" + rev)).status,
    404,
  );
  assert.equal(
    (await read("media=medias/a.jpg&sha=bad&snapshot=" + rev)).status,
    404,
  );
});
