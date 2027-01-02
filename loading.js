// One complete record per line. A truncated transfer must never replace a library.
export async function readLibrary(response, update) {
  if (!response.headers.get("content-type")?.includes("application/x-ndjson"))
    return response.json();
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  const files = Object.create(null);
  let buffer = "",
    total,
    count = 0,
    rev;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += value;
      while (true) {
        const end = buffer.indexOf("\n");
        if (end === -1) break;
        const entry = JSON.parse(buffer.slice(0, end));
        buffer = buffer.slice(end + 1);
        if (entry.error) throw Error(entry.error);
        if (rev) throw Error("Réponse inattendue");
        if (total === undefined) {
          total = entry.total;
          if (!Number.isSafeInteger(total) || total < 0)
            throw Error("Inventaire invalide");
          update(0, total);
        } else if (entry.rev && count === total) rev = entry.rev;
        else {
          if (
            count >= total ||
            typeof entry.path !== "string" ||
            typeof entry.value !== "string" ||
            Object.hasOwn(files, entry.path)
          )
            throw Error("Fichier invalide");
          files[entry.path] = entry.value;
          update(++count, total);
        }
      }
    }
    if (!rev || buffer) throw Error("Bibliothèque incomplète");
    return { rev, files };
  } finally {
    await reader.cancel().catch(() => {});
  }
}

// Assemble one revision in memory. Only the complete library reaches install().
export async function readBatches(send, known, update = () => {}) {
  const files = Object.create(null);
  let offset = 0,
    rev,
    total;
  do {
    const params = new URLSearchParams({ offset: String(offset) });
    if (offset) params.set("snapshot", rev);
    else if (known) params.set("rev", known);
    const res = await send("/api?" + params);
    // Unchanged revision or a server running the previous protocol.
    if (!offset && !res.headers.has("X-Orbis-Total"))
      return readLibrary(res, update);
    const size = res.headers.get("X-Orbis-Total");
    total ??= Number(size);
    if (
      size !== String(total) ||
      !Number.isSafeInteger(total) ||
      total < 0 ||
      res.headers.get("X-Orbis-Offset") !== String(offset)
    )
      throw Error("Inventaire incohérent");
    const page = await readLibrary(res, (n, length) => {
      if (offset + length > total) throw Error("Inventaire incohérent");
      if (n || !offset) update(offset + n, total);
    });
    rev ??= page.rev;
    if (!rev || page.rev !== rev || !page.files)
      throw Error("Révision incohérente");
    const paths = Object.keys(page.files);
    if ((!paths.length && offset < total) || offset + paths.length > total)
      throw Error("Bibliothèque incomplète");
    for (const path of paths) {
      if (Object.hasOwn(files, path)) throw Error("Fichier en double");
      files[path] = page.files[path];
    }
    offset += paths.length;
  } while (offset < total);
  return { rev, files };
}
