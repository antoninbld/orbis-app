import { parse, stringify } from "yaml";
import { unzipSync, zipSync, strFromU8, strToU8 } from "fflate";
export type Files = Record<string, string>;
export function year(s: string) {
  return Number(s?.match(/^-?\d+/)?.[0]);
}
export function valid(s: string) {
  if (!s) return true;
  if (
    typeof s !== "string" ||
    !/^-?\d{1,5}(-\d\d(-\d\d)?)?$/.test(s) ||
    !year(s)
  )
    return false;
  const [y, m = 1, d = 1] = s.replace(/^-/, "").split("-").map(Number);
  return (
    m > 0 &&
    m <= 12 &&
    d >= 1 &&
    d <=
      [
        31,
        y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : 28,
        31,
        30,
        31,
        30,
        31,
        31,
        30,
        31,
        30,
        31,
      ][m - 1]
  );
}
export function overlaps(
  a: { start: string; end: string },
  l: number,
  h: number,
) {
  return year(a.start) <= h && year(a.end || a.start) >= l;
}
export function unpack(raw: string, codes: string[]) {
  const m = raw
    .replace(/\r/g, "")
    .match(/^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)/);
  if (!m) throw Error("En-tête YAML manquant");
  const a = parse(m[1], { maxAliasCount: 0 });
  if (
    typeof a.id !== "string" ||
    !/^[a-z0-9][a-z0-9_-]{0,99}$/.test(a.id) ||
    typeof a.title !== "string" ||
    !a.title.trim()
  )
    throw Error("Titre ou identifiant invalide");
  if (
    !Array.isArray(a.countries) ||
    !a.countries.length ||
    a.countries.some((c: string) => !codes.includes(c))
  )
    throw Error("Vérifier les codes pays");
  for (const k of ["summary", "cover", "start", "end"])
    if (a[k] != null && typeof a[k] !== "string")
      throw Error(`${k} doit être une chaîne entre guillemets`);
  for (const k of ["periods", "tags", "related", "historical_entities"])
    if (
      a[k] != null &&
      (!Array.isArray(a[k]) || a[k].some((v: unknown) => typeof v !== "string"))
    )
      throw Error(`${k} doit être une liste`);
  if (
    !valid(a.start) ||
    !valid(a.end) ||
    (a.end && (!a.start || year(a.start) > year(a.end)))
  )
    throw Error("Dates invalides");
  return { ...a, body: m[2] };
}
export function pack({ body, ...a }: { body: string; [k: string]: unknown }) {
  return `---\n${stringify(a)}---\n${body}`;
}
export function questions(s: string) {
  return [
    ...s.matchAll(
      /^>\s*\[!question\][-+]?\s*([^\n]+)\n((?:>[^\n]*(?:\n|$))+)/gim,
    ),
  ].map((m) => [m[1], m[2].replace(/^> ?/gm, "").trim()]);
}
export function allowed(p: string) {
  return (
    /^(fiches\/[a-z0-9_-]+\.md|geo\/[a-z0-9_-]+\.geojson|pays\/[A-Z]{2}\.json|etat\/favoris\.json|medias\/[\p{L}\d _.-]+\.(?:png|jpg|jpeg|webp|pdf))$/u.test(
      p,
    ) && !p.includes("..")
  );
}
export const binary = (p: string) => p.startsWith("medias/");
export const encode = (a: Uint8Array) => {
  let b = "";
  for (let i = 0; i < a.length; i += 16384)
    b += String.fromCharCode(...a.subarray(i, i + 16384));
  return btoa(b);
};
export function archive(files: Files) {
  return zipSync(
    Object.fromEntries(
      Object.entries(files).map(([p, v]) => [
        p,
        binary(p)
          ? Uint8Array.from(atob(v), (c) => c.charCodeAt(0))
          : strToU8(v),
      ]),
    ),
  );
}
export function extract(bytes: Uint8Array) {
  let total = 0;
  const data = unzipSync(bytes, {
    filter: (f) => {
      if (f.name.endsWith("/")) return false;
      total += f.originalSize;
      if (!allowed(f.name) || total > 24000000 || f.originalSize > 8000000)
        throw Error(`Chemin ou taille refusé : ${f.name}`);
      return true;
    },
  });
  return Object.fromEntries(
    Object.entries(data).map(([p, v]) => [
      p,
      binary(p) ? encode(v) : strFromU8(v),
    ]),
  );
}
