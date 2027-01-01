import { valid } from "./core.ts";
export const normalize = (s) =>
  s
    .toLowerCase()
    .replaceAll("œ", "oe")
    .replaceAll("æ", "ae")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
export function slug(title, taken) {
  const base =
    normalize(title)
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 88)
      .replace(/^-|-$/g, "") || "fiche";
  let id = base;
  for (let i = 2; taken.has(id); i++) id = `${base}-${i}`;
  return id;
}
export function block(kind, data = {}) {
  return { key: crypto.randomUUID(), kind, text: "", ...data };
}
function parseBlock(s) {
  let m = s.match(/^## ([^\n]*)$/);
  if (m) return block("heading", { text: m[1] });
  m = s.match(/^> \[!(question\]-|tip\]) ([^\n]*)\n((?:> [^\n]*\n?)+)$/);
  if (m)
    return block(m[1] === "tip]" ? "tip" : "question", {
      title: m[2],
      text: m[3].replace(/^> /gm, ""),
    });
  m = s.match(/^!\[([^\]\n]*)\]\((\.\.\/medias\/[^)\n]+)\)$/);
  if (m) return block("image", { title: m[1], src: m[2] });
  if (/^> (?!\[!)[^\n]*(\n> [^\n]*)*$/.test(s))
    return block("quote", { text: s.replace(/^> /gm, "") });
  return block("text", { text: s });
}
export function splitBlocks(body) {
  if (!body) return [block("text")];
  // Preserve fenced code, whitespace and unsupported Markdown as written.
  if (/^\s*(```|~~~)/m.test(body)) return [block("text", { text: body })];
  const parts = body.split(/(\n{2,})/);
  const blocks = [];
  for (let i = 0; i < parts.length; i += 2)
    blocks.push({ ...parseBlock(parts[i]), before: i ? parts[i - 1] : "" });
  return blocks;
}
export function markdown(blocks) {
  return blocks
    .map((b, i) => {
      let s = b.text;
      const quote = () =>
        b.text
          .split("\n")
          .map((line) => `> ${line}`)
          .join("\n");
      if (b.kind === "heading") s = `## ${b.text}`;
      if (b.kind === "quote") s = quote();
      if (b.kind === "question" || b.kind === "tip")
        s =
          (b.kind === "question" ? "> [!question]- " : "> [!tip] ") +
          (b.title || "") +
          "\n" +
          quote();
      if (b.kind === "image")
        s = `![${(b.title || "").replaceAll("]", "）")}](${b.src})`;
      return (i ? b.before || "\n\n" : "") + s;
    })
    .join("");
}
export function dateIssue(start = "", end = "") {
  if (!valid(start) || !valid(end))
    return "Vérifie les dates. L’année zéro et les jours inexistants sont exclus.";
  if (!end) return "";
  if (!start) return "Renseigne la date de début.";
  function value(s, limit) {
    const [y, m = limit ? 12 : 1, d = limit ? 31 : 1] = s
      .replace(/^-/, "")
      .split("-")
      .map(Number);
    return (s.startsWith("-") ? -y : y) * 10000 + m * 100 + d;
  }
  return value(start, false) > value(end, true)
    ? "La fin précède le début."
    : "";
}
