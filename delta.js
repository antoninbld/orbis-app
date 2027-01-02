import { allowed, binary } from "./core.ts";

// Text is kept in the snapshot. Media are immutable references, never base64
// placeholders that could accidentally reach an export or a write.
export function reference(path, sha, rev) {
  return `/api?${new URLSearchParams({ media: path, sha, snapshot: rev })}`;
}
export function checkSnapshot(data) {
  if (
    !data ||
    !/^[a-f0-9]{40}$/.test(data.rev) ||
    !data.hashes ||
    !data.files ||
    Object.keys(data.hashes).length !== Object.keys(data.files).length
  )
    throw Error("Copie incomplète");
  for (const [path, sha] of Object.entries(data.hashes)) {
    if (
      !allowed(path) ||
      !/^[a-f0-9]{40}$/.test(sha) ||
      typeof data.files[path] !== "string" ||
      (binary(path) && data.files[path] !== reference(path, sha, data.rev))
    )
      throw Error("Copie invalide");
  }
  return data;
}
export function savedSnapshot(previous, next, receipt) {
  if (!previous?.hashes || !receipt.hashes)
    return { rev: receipt.rev, files: next };
  const hashes = { ...previous.hashes };
  for (const [p, sha] of Object.entries(receipt.hashes)) {
    if (sha === null) delete hashes[p];
    else hashes[p] = sha;
  }
  const files = { ...next };
  for (const p of Object.keys(files))
    if (binary(p)) files[p] = reference(p, hashes[p], receipt.rev);
  return checkSnapshot({ rev: receipt.rev, hashes, files });
}
export async function changesSince(send, old, progress = () => {}) {
  const params = new URLSearchParams({ index: "1" });
  if (old) params.set("rev", old.rev);
  const data = await (await send(`/api?${params}`)).json();
  const { rev, hashes } = data;
  if (!rev) throw Error("Réponse GitHub incomplète");
  if (!hashes) {
    if (data.files || old?.rev === rev) return data;
    throw Error("Inventaire manquant");
  }
  const files = {},
    missing = [],
    paths = Object.keys(hashes);
  paths.forEach((p, i) => {
    if (!allowed(p)) throw Error("Fichier inattendu");
    if (binary(p)) files[p] = reference(p, hashes[p], rev);
    else if (old?.hashes?.[p] === hashes[p] && typeof old.files[p] === "string")
      files[p] = old.files[p];
    else missing.push(i);
  });
  progress(0, missing.length);
  for (let i = 0; i < missing.length; i += 16) {
    const ids = missing.slice(i, i + 16);
    const query = new URLSearchParams({ items: ids.join(","), snapshot: rev });
    const page = await (await send(`/api?${query}`)).json();
    if (page.rev !== rev || !page.files) throw Error("Révision incohérente");
    for (const id of ids) {
      const p = paths[id];
      if (typeof page.files[p] !== "string") throw Error("Lot incomplet");
      files[p] = page.files[p];
    }
    progress(i + ids.length, missing.length);
  }
  return checkSnapshot({ rev, hashes, files });
}
