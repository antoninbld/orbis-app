import { createStore, clear, promisifyRequest } from "idb-keyval";
import { checkSnapshot } from "./delta.js";
import { binary, encode } from "./core.ts";

const db = createStore("orbis-cloud-v1", "cache");
const setting = "orbis.cloud.cache";
const limit = 128 * 1024 * 1024;
let scope = "",
  epoch = 0;
let state = {
  enabled: localStorage[setting] !== "off",
  bytes: 0,
  count: 0,
  stamp: null,
};
const listeners = new Set();
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function status() {
  return state;
}
function publish(change) {
  if (Object.keys(change).every((k) => state[k] === change[k])) return;
  state = { ...state, ...change };
  for (const fn of listeners) fn();
}
function empty() {
  publish({ stamp: null, bytes: 0, count: 0 });
}
function warning() {
  publish({
    warning:
      "Stockage local indisponible ou plein. La synchronisation GitHub reste indépendante.",
  });
}
export function identify(value) {
  scope = value || "";
  if (scope && state.enabled && navigator.storage?.persisted) {
    navigator.storage
      .persisted()
      .then((persistent) => publish({ persistent }))
      .catch(() => {});
  }
}
window.addEventListener("storage", (e) => {
  if (e.key !== setting) return;
  epoch++;
  publish({ enabled: e.newValue !== "off" });
  if (!state.enabled) empty();
});
export async function preference(enabled) {
  epoch++;
  localStorage[setting] = enabled ? "on" : "off";
  publish({ enabled, warning: "" });
  if (!enabled) {
    try {
      await clear(db);
      empty();
    } catch {
      publish({
        warning:
          "Suppression impossible. Efface les données du site dans ton navigateur.",
      });
    }
  } else if (navigator.storage?.persist) {
    navigator.storage
      .persist()
      .then((persistent) => publish({ persistent }))
      .catch(() => {});
  }
}
function stats(meta) {
  const list = Object.values(meta.media);
  publish({
    bytes: meta.bytes + list.reduce((v, m) => v + m.size, 0),
    count: list.length,
    stamp: meta.stamp,
    warning: "",
  });
}
export async function restore() {
  if (!scope || !state.enabled) return;
  const version = epoch;
  try {
    const [data, meta] = await db("readonly", (s) =>
      Promise.all(["library", "meta"].map((k) => promisifyRequest(s.get(k)))),
    );
    if (version !== epoch || meta?.scope !== scope || !data) return;
    checkSnapshot(data);
    stats(meta);
    return data;
  } catch {
    warning();
  }
}
export async function remember(data, rebuild = false) {
  if (!scope || !state.enabled || !data.hashes) return;
  const version = epoch;
  const bytes = new Blob([JSON.stringify(data)]).size;
  const valid = new Set(
    Object.keys(data.hashes)
      .filter(binary)
      .map((p) => data.hashes[p]),
  );
  try {
    const meta = await db("readwrite", async (s) => {
      const prev = await promisifyRequest(s.get("meta"));
      if (version !== epoch) return;
      const media = prev?.scope === scope && !rebuild ? prev.media : {};
      if (rebuild || prev?.scope !== scope) s.clear();
      for (const sha of Object.keys(media))
        if (!valid.has(sha)) {
          s.delete(sha);
          delete media[sha];
        }
      const next = {
        scope,
        media,
        bytes,
        stamp: Date.now(),
        available: [...valid],
      };
      s.put(data, "library");
      s.put(next, "meta");
      await promisifyRequest(s.transaction);
      return next;
    });
    if (meta && version === epoch) stats(meta);
  } catch {
    warning();
  }
}
async function retain(sha, blob, version) {
  if (!state.enabled || !scope || version !== epoch) return;
  try {
    const meta = await db("readwrite", async (s) => {
      const m = await promisifyRequest(s.get("meta"));
      if (
        version !== epoch ||
        m?.scope !== scope ||
        !m.available?.includes(sha)
      )
        return;
      if (blob) {
        s.put(blob, sha);
        m.media[sha] = { size: blob.size, time: Date.now() };
      } else if (m.media[sha]) m.media[sha].time = Date.now();
      let size = Object.values(m.media).reduce((n, x) => n + x.size, 0);
      if (size > limit)
        for (const [id, x] of Object.entries(m.media).sort(
          (a, b) => a[1].time - b[1].time,
        )) {
          s.delete(id);
          delete m.media[id];
          size -= x.size;
          if (size <= limit) break;
        }
      s.put(m, "meta");
      await promisifyRequest(s.transaction);
      return m;
    });
    if (meta && version === epoch) stats(meta);
  } catch {
    warning();
  }
}
const inFlight = new Map();
async function load(src) {
  const q = new URL(src, location.origin).searchParams;
  const sha = q.get("sha"),
    version = epoch;
  if (scope && state.enabled) {
    try {
      const cached = await db("readonly", async (s) => {
        const m = await promisifyRequest(s.get("meta"));
        if (m?.scope === scope && m.media[sha])
          return promisifyRequest(s.get(sha));
      });
      if (cached instanceof Blob && version === epoch) {
        void retain(sha, null, version);
        return cached;
      }
    } catch {
      warning();
    }
  }
  const r = await fetch(src, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(60000),
  });
  if (!r.ok) throw Error("Média inaccessible");
  const { value } = await r.json();
  if (typeof value !== "string") throw Error("Média incomplet");
  const ext = q.get("media").split(".").pop();
  const type =
    ext === "pdf" ? "application/pdf" : `image/${ext.replace("jpg", "jpeg")}`;
  const raw = atob(value),
    bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const blob = new Blob([bytes], { type });
  void retain(sha, blob, version);
  return blob;
}
export function media(src) {
  if (!inFlight.has(src))
    inFlight.set(
      src,
      load(src).finally(() => inFlight.delete(src)),
    );
  return inFlight.get(src);
}
export const remote = (v) =>
  typeof v === "string" && v.startsWith("/api?media=");
export async function materialize(files) {
  const copy = { ...files };
  for (const [p, v] of Object.entries(files))
    if (binary(p) && remote(v)) {
      const blob = await media(v);
      copy[p] = encode(new Uint8Array(await blob.arrayBuffer()));
    }
  return copy;
}
