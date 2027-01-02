import { createRemoteJWKSet, jwtVerify } from "jose";
import { validToken } from "./map-config.js";
import { allowed, binary } from "./core.ts";
interface Env {
  ISSUER: string;
  AUD: string;
  EMAIL: string;
  REPO: string;
  TOKEN: string;
  MAPBOX_TOKEN?: string;
  ASSETS: { fetch: (r: Request) => Promise<Response> };
}
let keys: ReturnType<typeof createRemoteJWKSet> | undefined;
export async function identity(req: Request, e: Env) {
  const token = req.headers.get("Cf-Access-Jwt-Assertion");
  if (!token || !e.ISSUER || !e.AUD || !e.EMAIL || !e.REPO || !e.TOKEN)
    return false;
  keys ??= createRemoteJWKSet(new URL(`${e.ISSUER}/cdn-cgi/access/certs`));
  const { payload } = await jwtVerify(token, keys, {
    issuer: e.ISSUER,
    audience: e.AUD,
    algorithms: ["RS256"],
    requiredClaims: ["exp", "email"],
  });
  return payload.email === e.EMAIL;
}
const reply = (x: unknown, status = 200) =>
  Response.json(x, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function api(req: Request, e: Env) {
  const git = async (p: string, data?: unknown, method = "POST") => {
    const r = await fetch(`https://api.github.com/repos/${e.REPO}/git/${p}`, {
      method: data ? method : "GET",
      headers: {
        Authorization: `Bearer ${e.TOKEN}`,
        "User-Agent": "Orbis",
        "Content-Type": "application/json",
      },
      body: data ? JSON.stringify(data) : undefined,
    });
    if (!r.ok) throw Error(String(r.status));
    return r.json();
  };
  const params = new URL(req.url).searchParams;
  // Resolve old media against the exact revision the reader is viewing.
  const snapshot = params.get("snapshot");
  const media = req.method === "GET" && params.has("media");
  if (media && !/^[a-f0-9]{40}$/.test(snapshot || "")) return reply({}, 400);
  const rev = media ? snapshot : (await git("ref/heads/main")).object.sha;
  if (req.method === "GET") {
    if (media && (params.has("items") || params.has("index")))
      return reply({}, 400);
    if (params.has("items") && snapshot !== rev) return reply({}, 409);
    const offset = Number(params.get("offset") ?? 0);
    if (!Number.isSafeInteger(offset) || offset < 0) return reply({}, 400);
    if (offset && params.get("snapshot") !== rev) return reply({}, 409);
    if (!media && !params.has("items") && !offset && params.get("rev") === rev)
      return reply({ rev });
    const { tree, truncated } = await git(`trees/${rev}?recursive=1`);
    if (truncated) return reply({}, 413);
    const inventory = tree.filter(
      (f: { type: string; path: string }) =>
        f.type === "blob" && allowed(f.path),
    );
    if (params.has("index")) {
      return reply({
        rev,
        hashes: Object.fromEntries(
          inventory.map((f: { path: string; sha: string }) => [f.path, f.sha]),
        ),
      });
    }
    if (media) {
      const file = inventory.find(
        (f: { path: string }) => f.path === params.get("media"),
      );
      if (!file || !binary(file.path) || file.sha !== params.get("sha"))
        return reply({}, 404);
      return reply({ value: await read(file) });
    }
    if (params.has("items")) {
      const ids = (params.get("items") ?? "").split(",");
      if (
        ids.length > 16 ||
        ids.some(
          (id) =>
            !/^\d+$/.test(id) || !inventory[+id] || binary(inventory[+id].path),
        )
      )
        return reply({}, 400);
      const files: Record<string, string> = {};
      for (let i = 0; i < ids.length; i += 4) {
        await Promise.all(
          ids.slice(i, i + 4).map(async (id) => {
            const f = inventory[+id];
            files[f.path] = await read(f);
          }),
        );
      }
      return reply({ rev, files });
    }
    // Leave room for Access and Git metadata under the free Worker limit.
    // Never return a partial library to an older client.
    const paged =
      params.has("offset") &&
      req.headers.get("accept") === "application/x-ndjson";
    if (offset > inventory.length) return reply({}, 400);
    if (!paged && inventory.length > 40) return reply({}, 413);
    const entries = paged ? inventory.slice(offset, offset + 16) : inventory;
    async function read(f: { sha: string; path: string }) {
      const blob = await git(`blobs/${f.sha}`);
      const s = blob.content.replace(/\s/g, "");
      return binary(f.path)
        ? s
        : new TextDecoder().decode(
            Uint8Array.from(atob(s), (c) => c.charCodeAt(0)),
          );
    }
    if (req.headers.get("accept") === "application/x-ndjson") {
      const encoder = new TextEncoder();
      const line = (data: unknown) =>
        encoder.encode(`${JSON.stringify(data)}\n`);
      let index = 0;
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(line({ total: entries.length }));
        },
        async pull(controller) {
          const f = entries[index++];
          if (!f) {
            controller.enqueue(line({ rev }));
            controller.close();
            return;
          }
          try {
            const value = await read(f);
            controller.enqueue(line({ path: f.path, value }));
          } catch {
            if (controller.desiredSize !== null) {
              controller.enqueue(line({ error: "Lecture GitHub interrompue" }));
              controller.close();
            }
          }
        },
      });
      return new Response(stream, {
        headers: {
          "Content-Type": "application/x-ndjson",
          "Cache-Control": "private, no-store, no-transform",
          Vary: "Accept",
          "X-Orbis-Total": String(inventory.length),
          "X-Orbis-Offset": String(offset),
        },
      });
    }
    const files: Record<string, string> = {};
    for (const f of entries) files[f.path] = await read(f);
    return reply({ rev, files });
  }
  const bytes = await req.arrayBuffer();
  if (bytes.byteLength > 24000000) return reply({}, 413);
  const data = JSON.parse(new TextDecoder().decode(bytes));
  if (data.rev !== rev) return reply({}, 409);
  const tree = [];
  for (const [path, v] of Object.entries(data.changes)) {
    if (
      !allowed(path) ||
      (v !== null && (typeof v !== "string" || v.length > 11000000))
    )
      return reply({}, 400);
    const sha =
      v === null
        ? null
        : (
            await git("blobs", {
              content: v,
              encoding: binary(path) ? "base64" : "utf-8",
            })
          ).sha;
    tree.push({ path, mode: "100644", type: "blob", sha });
  }
  if (!tree.length) return reply({ rev });
  const base_tree = (await git(`commits/${rev}`)).tree.sha;
  const next = (await git("trees", { base_tree, tree })).sha;
  const commit = await git("commits", {
    tree: next,
    parents: [rev],
    message: "Orbis · mise à jour des connaissances",
  });
  try {
    await git("refs/heads/main", { sha: commit.sha, force: false }, "PATCH");
  } catch (err) {
    if (String(err).includes("422")) return reply({}, 409);
    throw err;
  }
  return reply({
    rev: commit.sha,
    hashes: Object.fromEntries(tree.map((f) => [f.path, f.sha])),
  });
}
export default {
  async fetch(req: Request, e: Env) {
    const url = new URL(req.url);
    if (!(await identity(req, e).catch(() => false))) return reply({}, 403);
    if (url.pathname === "/api/mapbox") {
      if (req.method !== "GET") return reply({}, 405);
      const token = e.MAPBOX_TOKEN?.trim();
      const response = reply({ token: validToken(token) ? token : "" });
      const digest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(JSON.stringify([e.ISSUER, e.EMAIL, e.REPO])),
      );
      response.headers.set(
        "X-Orbis-Scope",
        Array.from(new Uint8Array(digest), (b) =>
          b.toString(16).padStart(2, "0"),
        ).join(""),
      );
      return response;
    }
    if (url.pathname !== "/api") return e.ASSETS.fetch(req);
    if (
      req.method !== "GET" &&
      (req.method !== "POST" ||
        req.headers.get("origin") !== url.origin ||
        req.headers.get("content-type") !== "application/json")
    )
      return reply({}, 403);
    try {
      return await api(req, e);
    } catch {
      return reply({}, 502);
    }
  },
};
