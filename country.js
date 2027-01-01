import { allowed } from "./core.ts";

const originals = {
  MX: {
    cover: "medias/N.jpg",
    area: "1964375",
    languages: "Espagnol et langues autochtones",
    summary:
      "Indépendant depuis 1821, le Mexique perd une grande partie de ses territoires du Nord en 1848.",
  },
  US: {
    cover: "medias/F.jpg",
    area: "9830000",
    languages: "Anglais",
    summary:
      "Après l’annexion du Texas en 1845, l’expansion vers le Pacifique accentue les divisions sur l’esclavage.",
  },
};
export function imagePath(src) {
  if (typeof src !== "string" || !src) return "";
  const name = src.replaceAll("%20", " ").replace(/^(\.\.\/|\.\/)/, "");
  const path = name.startsWith("medias/") ? name : `medias/${name}`;
  return allowed(path) && !path.endsWith(".pdf") ? path : "";
}
export function readCountry(raw) {
  if (raw === undefined) return {};
  const data = JSON.parse(raw);
  if (typeof data === "string") return { summary: data };
  if (
    !data ||
    Array.isArray(data) ||
    data.schema !== 1 ||
    [
      "summary",
      "capital",
      "languages",
      "sources",
      "cover",
      "population",
      "year",
      "area",
    ].some((k) => typeof data[k] !== "string") ||
    (data.cover && imagePath(data.cover) !== data.cover) ||
    !Number.isFinite(data.position) ||
    data.position < 0 ||
    data.position > 100
  )
    throw Error("Présentation du pays invalide");
  return data;
}
export function profileFor(c, capital, raw) {
  return {
    schema: 1,
    capital: capital || "",
    population: String(c.p ?? ""),
    year: String(c.year ?? ""),
    area: "",
    languages: "",
    sources: "",
    summary: "",
    cover: "",
    position: 50,
    ...originals[c.id],
    ...readCountry(raw),
  };
}
export function gallery(notes, id, files) {
  const found = new Map();
  for (const n of notes) {
    if (!n.countries.includes(id)) continue;
    const add = (src, label) => {
      const path = imagePath(src);
      if (path && files[path] && !found.has(path))
        found.set(path, label || n.title);
    };
    add(n.cover, n.title);
    for (const m of n.body.matchAll(
      /!\[([^\]]*)\]\(([^)\n]+)\)|!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g,
    ))
      add(m[2] || m[3], m[1]);
  }
  return [...found];
}
