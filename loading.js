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
