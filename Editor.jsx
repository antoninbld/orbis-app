import { choices, entities } from "./entities.js";
import Media from "./Media.jsx";
import { useState, useRef, useEffect } from "react";
import {
  X,
  ArrowUp,
  ArrowDown,
  ImagePlus,
  MapPin,
  Plus,
  Check,
  Trash2,
  Heading2,
  Type,
  Quote,
  Lightbulb,
  HelpCircle,
  CalendarDays,
  BookOpen,
  Link2,
  Paperclip,
  FileText,
  Eye,
  Save,
  Globe2,
  ChevronLeft,
  Code2,
  Bold,
  Italic,
  Link,
} from "lucide-react";
import {
  block,
  splitBlocks,
  markdown,
  normalize,
  dateIssue,
} from "./composition.js";
import { encode } from "./core.ts";
import "./editor.css";

const periods = [
  "Antiquité",
  "Moyen Âge",
  "Renaissance",
  "Époque moderne",
  "XVIIe siècle",
  "XVIIIe siècle",
  "XIXe siècle",
  "XXe siècle",
  "XXIe siècle",
  "Guerre froide",
];
const types = {
  heading: ["Titre", Heading2],
  text: ["Texte", Type],
  tip: ["Anecdote", Lightbulb],
  question: ["Question", HelpCircle],
  quote: ["Citation", Quote],
  image: ["Média", ImagePlus],
};
function Btn({ icon: Icon, label, action, disabled }) {
  return (
    <button
      type="button"
      className="ebtn"
      title={label}
      aria-label={label}
      onClick={action}
      disabled={disabled}
    >
      <Icon />
    </button>
  );
}
function Picker({ name, options, values = [], change, custom, placeholder }) {
  const [query, q] = useState(""),
    [focus, set] = useState(false);
  const search = normalize(query.trim());
  const pool = options
    .filter(
      ([id, label]) =>
        !values.includes(id) && normalize(`${label} ${id}`).includes(search),
    )
    .sort(
      ([a], [b]) =>
        Number(normalize(b) === search) - Number(normalize(a) === search),
    );
  if (
    custom &&
    search &&
    !options.some(([id]) => normalize(id) === search) &&
    !values.includes(query.trim())
  )
    pool.push([query.trim(), `+ ${query.trim()}`]);
  function add(id) {
    change([...new Set([...values, id])]);
    q("");
    set(false);
  }
  return (
    <fieldset
      className="picker"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
    >
      <div className="chips">
        {values.map((id) => (
          <button
            type="button"
            key={id}
            onClick={() => change(values.filter((x) => x !== id))}
            title="Retirer"
          >
            {options.find((o) => o[0] === id)?.[1] || id}
            <X />
          </button>
        ))}
      </div>
      <input
        aria-label={name}
        onFocus={() => set(true)}
        onClick={() => set(true)}
        value={query}
        placeholder={placeholder}
        onChange={(e) => {
          q(e.target.value);
          set(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && focus) {
            e.stopPropagation();
            set(false);
          }
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            if (pool.length && (search || !custom)) add(pool[0][0]);
          }
        }}
      />
      {focus && (
        <div className="results">
          {pool.slice(0, 50).map(([id, l]) => (
            <button
              type="button"
              key={id}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => add(id)}
            >
              {l}
            </button>
          ))}
          {!pool.length && (
            <p>{custom ? "Saisis un terme puis Entrée" : "Aucun résultat"}</p>
          )}
        </div>
      )}
    </fieldset>
  );
}
function HistoricalDate({ label, value = "", onChange }) {
  const [y = "", m = "", d = ""] = value.replace(/^-/, "").split("-");
  const [bc, setBC] = useState(value.startsWith("-"));
  function write(a, b, c, ancient = bc) {
    onChange(
      a ? (ancient ? "-" : "") + a + (b ? `-${b}${c ? `-${c}` : ""}` : "") : "",
    );
  }
  const pad = (n) => String(n + 1).padStart(2, "0");
  return (
    <div>
      <span className="elabel">{label}</span>
      <div className="histdate">
        <input
          aria-label={`${label} année`}
          inputMode="numeric"
          placeholder="Année"
          value={y}
          onChange={(e) =>
            write(e.target.value.replace(/\D/g, "").slice(0, 5), m, d)
          }
        />
        <select
          aria-label={`${label} mois`}
          disabled={!y}
          value={m}
          onChange={(e) => write(y, e.target.value, d)}
        >
          <option value="">Mois</option>
          {Array.from({ length: 12 }, (_, i) => (
            <option key={pad(i)} value={pad(i)}>
              {new Date(2020, i, 1).toLocaleString("fr", { month: "short" })}
            </option>
          ))}
        </select>
        <select
          aria-label={`${label} jour`}
          disabled={!m}
          value={d}
          onChange={(e) => write(y, m, e.target.value)}
        >
          <option value="">Jour</option>
          {Array.from({ length: 31 }, (_, i) => (
            <option key={pad(i)}>{pad(i)}</option>
          ))}
        </select>
        <button
          type="button"
          title="Changer d’ère"
          onClick={() => {
            setBC(!bc);
            write(y, m, d, !bc);
          }}
        >
          {bc ? "av." : "ap."} J.-C.
        </button>
      </div>
    </div>
  );
}
function Writing({ title, value, change, hint }) {
  const t = useRef();
  useEffect(() => {
    const node = t.current;
    const grow = () => {
      node.style.height = "auto";
      node.style.height = `${node.scrollHeight + 3}px`;
    };
    grow();
    const ob = new ResizeObserver(() => {
      if (node.clientWidth !== Number(node.dataset.width)) {
        node.dataset.width = node.clientWidth;
        grow();
      }
    });
    ob.observe(node);
    return () => ob.disconnect();
  }, []);
  function format(before, after = before) {
    const el = t.current,
      start = el.selectionStart,
      end = el.selectionEnd;
    change(
      value.slice(0, start) +
        before +
        value.slice(start, end) +
        after +
        value.slice(end),
    );
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, end + before.length);
    });
  }
  return (
    <div className="writing">
      {title === "Texte" && (
        <div className="format">
          <Btn icon={Bold} label="Gras" action={() => format("**")} />
          <Btn icon={Italic} label="Italique" action={() => format("*")} />
          <Btn
            icon={Link}
            label="Lien"
            action={() => format("[", "](https://)")}
          />
        </div>
      )}
      <textarea
        aria-label={title}
        ref={t}
        rows={2}
        placeholder={hint}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    </div>
  );
}
function Piece({ b, change, move, remove, url, first, last }) {
  const [label, Icon] = types[b.kind];
  return (
    <div className={`piece ${b.kind}`}>
      <div className="bar">
        <span>
          <Icon />
          {label}
        </span>
        <Btn
          label="Monter"
          icon={ArrowUp}
          disabled={first}
          action={() => move(-1)}
        />
        <Btn
          label="Descendre"
          icon={ArrowDown}
          disabled={last}
          action={() => move(1)}
        />
        <Btn label="Supprimer le bloc" icon={Trash2} action={remove} />
      </div>
      {b.kind === "image" &&
        (b.src.endsWith(".pdf") ? (
          <p>
            <Paperclip />
            {b.src.split("/").pop()}
          </p>
        ) : (
          <Media src={url(b.src)} alt={b.title || "Illustration"} />
        ))}
      {["tip", "question", "image"].includes(b.kind) && (
        <input
          aria-label={
            b.kind === "question"
              ? "Question"
              : b.kind === "tip"
                ? "Titre de l’anecdote"
                : "Légende"
          }
          placeholder={
            b.kind === "question"
              ? "Quelle question veux-tu retenir ?"
              : b.kind === "tip"
                ? "Titre de l’anecdote"
                : "Légende et crédit"
          }
          value={b.title || ""}
          onChange={(e) => change({ title: e.target.value })}
        />
      )}
      {b.kind === "heading" ? (
        <input
          aria-label="Titre de section"
          value={b.text}
          placeholder="Titre de la section"
          onChange={(e) => change({ text: e.target.value })}
        />
      ) : (
        b.kind !== "image" && (
          <Writing
            title={b.kind === "question" ? "Réponse" : label}
            value={b.text}
            hint={
              b.kind === "question"
                ? "Réponse du quiz…"
                : b.kind === "tip"
                  ? "Raconte l’anecdote…"
                  : b.kind === "quote"
                    ? "Citation et auteur…"
                    : "Écris ton texte ici…"
            }
            change={(text) => change({ text })}
          />
        )
      )}
    </div>
  );
}
export function Editor({
  draft,
  setDraft,
  notes,
  countries,
  flag,
  commit,
  close,
  body,
  url,
  dates,
  startPick,
  notify,
  local,
  syncLabel,
  sync,
}) {
  const { values: v, blocks, geography: g } = draft;
  const [tab, go] = useState("Rédaction"),
    [raw, source] = useState(false),
    [preview, toggle] = useState(true),
    [loading, wait] = useState(false),
    [removed, undo] = useState(null);
  const mediaInput = useRef(),
    area = useRef();
  // Comme la recherche et l’aperçu, garder le premier territoire de chaque code.
  const byCode = new Map();
  for (const c of countries) {
    if (!byCode.has(c.id)) byCode.set(c.id, c.n);
  }
  const names = [...byCode]
    .sort((a, b) => a[1].localeCompare(b[1], "fr"))
    .map(([id, name]) => [id, `${flag(id)} ${name}`]);
  function patch(k, x) {
    setDraft((d) => ({ ...d, values: { ...d.values, [k]: x } }));
  }
  function write(next) {
    setDraft((d) => ({
      ...d,
      blocks: next,
      values: { ...d.values, body: markdown(next) },
    }));
  }
  function append(piece) {
    write([...blocks, piece]);
    source(false);
    requestAnimationFrame(() => {
      const el = area.current?.querySelector(
        ".piece:last-child input,.piece:last-child textarea",
      );
      el?.focus();
      el?.scrollIntoView({ block: "center" });
    });
  }
  function clearBlock(i) {
    undo({ piece: blocks[i], i });
    write(blocks.filter((_, j) => j !== i));
  }
  function move(i, n) {
    const next = [...blocks];
    [next[i], next[i + n]] = [next[i + n], next[i]];
    write(next);
  }
  async function upload(e, cover) {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (
      f.size > 8000000 ||
      !f.name.match(cover ? /\.(png|jpe?g|webp)$/i : /\.(png|jpe?g|webp|pdf)$/i)
    )
      return notify("Format invalide ou fichier supérieur à 8 Mo");
    wait(true);
    try {
      const p =
        "medias/" +
        crypto.randomUUID() +
        "." +
        f.name.split(".").pop().toLowerCase();
      const data = encode(new Uint8Array(await f.arrayBuffer()));
      const src = `../${p}`;
      setDraft((d) => {
        if (!d) return d;
        const next = cover
          ? d.blocks
          : [...d.blocks, block("image", { src, title: "" })];
        return {
          ...d,
          media: { ...d.media, [p]: data },
          blocks: next,
          values: {
            ...d.values,
            ...(cover ? { cover: src } : { body: markdown(next) }),
          },
        };
      });
      if (!cover) {
        source(false);
        requestAnimationFrame(() =>
          area.current?.lastElementChild?.scrollIntoView({ block: "end" }),
        );
      }
    } catch {
      notify("Lecture du fichier impossible");
    } finally {
      wait(false);
    }
  }
  const issue = dateIssue(v.start, v.end);
  const changePoints = (features) =>
    setDraft((d) => ({
      ...d,
      geography: { ...d.geography, features },
      geoChanged: true,
    }));
  const opts = (arr) => [...new Set(arr)].filter(Boolean).map((s) => [s, s]);
  const save = async () => {
    if (loading) return;
    if (issue || !v.countries.length || !v.title.trim()) {
      go("Repères");
      notify(issue || "Ajoute un titre et au moins un pays.");
      return;
    }
    if (
      g.features.some((f) => !v.countries.includes(f.properties.id)) &&
      draft.geoChanged
    ) {
      go("Lieux");
      notify("Associe les pays des lieux à ta fiche.");
      return;
    }
    wait(true);
    try {
      await commit();
    } finally {
      wait(false);
    }
  };
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Éditeur de fiche"
      className={`studio ${preview ? "split" : ""}`}
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "s") {
          e.preventDefault();
          save();
        }
      }}
    >
      <div className="editorHead">
        <Btn
          icon={ChevronLeft}
          label="Fermer l’éditeur"
          action={close}
          disabled={loading}
        />
        <div>
          <small>
            Orbis / {draft.isNew ? "Nouvelle fiche" : "Modifier la fiche"}
          </small>
          <strong>{v.title || "Sans titre"}</strong>
        </div>
        <button
          type="button"
          aria-pressed={preview}
          onClick={() => toggle(!preview)}
        >
          <Eye />
          Aperçu
        </button>
        <button
          type="button"
          className="saveNote"
          disabled={loading}
          onClick={save}
        >
          <Save />
          {loading ? "En cours…" : "Enregistrer"}
        </button>
      </div>
      <div className="workbench">
        <div className="writer">
          <div className="tabs">
            {[
              ["Repères", Globe2],
              ["Rédaction", FileText],
              ["Lieux", MapPin],
            ].map(([l, I]) => (
              <button
                type="button"
                key={l}
                aria-pressed={tab === l}
                onClick={() => go(l)}
              >
                <I />
                {l}
                {l === "Lieux" && g.features.length > 0
                  ? ` · ${g.features.length}`
                  : ""}
              </button>
            ))}
          </div>
          <div className="writeArea" key={tab} ref={area}>
            {tab !== "Lieux" && (
              <input
                className="titleField"
                value={v.title}
                placeholder="Titre de la fiche"
                aria-label="Titre de la fiche"
                onChange={(e) => patch("title", e.target.value)}
              />
            )}
            {tab === "Repères" && (
              <>
                <span className="elabel">Pays concernés</span>
                <Picker
                  name="Pays"
                  placeholder="Rechercher un pays…"
                  options={names}
                  values={v.countries}
                  change={(x) => patch("countries", x)}
                />
                <HistoricalDate
                  label="Début"
                  value={v.start || ""}
                  onChange={(x) => patch("start", x)}
                />
                <HistoricalDate
                  label="Fin"
                  value={v.end || ""}
                  onChange={(x) => patch("end", x)}
                />
                {issue && <p role="alert">{issue}</p>}
                <span className="elabel">Entités historiques</span>
                <Picker
                  name="Entités historiques"
                  placeholder="Rechercher une entité ou en ajouter une…"
                  options={choices(v, notes)}
                  values={entities(v)}
                  change={(ids) => patch("historical_entities", ids)}
                  custom
                />
                <p className="subtle">Suggestions par pays et par période. Seuls les choix validés sont enregistrés.</p>
                <span className="elabel">Périodes</span>
                <Picker
                  name="Périodes"
                  placeholder="Choisir ou ajouter une période…"
                  options={opts([
                    ...periods,
                    ...notes.flatMap((x) => x.periods || []),
                  ])}
                  values={v.periods}
                  change={(x) => patch("periods", x)}
                  custom
                />
                <span className="elabel">Mots-clés</span>
                <Picker
                  name="Mots-clés"
                  placeholder="Ajouter avec Entrée…"
                  options={opts(notes.flatMap((x) => x.tags || []))}
                  values={v.tags}
                  change={(x) => patch("tags", x)}
                  custom
                />
                <span className="elabel">Fiches liées</span>
                <Picker
                  name="Fiches liées"
                  placeholder="Rechercher par titre…"
                  options={notes
                    .filter((x) => x.id !== v.id)
                    .map((x) => [x.id, x.title])}
                  values={v.related}
                  change={(x) => patch("related", x)}
                />
                <p className="subtle">Identifiant · {v.id}</p>
              </>
            )}
            {tab === "Rédaction" && (
              <>
                <textarea
                  className="leadField"
                  rows={2}
                  aria-label="Description"
                  value={v.summary || ""}
                  placeholder="Description courte pour la bibliothèque…"
                  onChange={(e) => patch("summary", e.target.value)}
                />
                <div className="coverPick">
                  {url(v.cover) && (
                    <Media src={url(v.cover)} alt="Couverture" />
                  )}
                  <label>
                    <ImagePlus />
                    {v.cover ? "Remplacer" : "Ajouter une couverture"}
                    <input
                      aria-label="Couverture"
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      disabled={loading}
                      onChange={(e) => upload(e, true)}
                    />
                  </label>
                  {v.cover && (
                    <Btn
                      label="Retirer la couverture"
                      icon={X}
                      action={() => patch("cover", "")}
                    />
                  )}
                </div>
                {!raw && !v.body && blocks.every((b) => b.kind === "text") && (
                  <button
                    type="button"
                    className="plan"
                    onClick={() =>
                      write(
                        [
                          "Contexte historique",
                          "Déroulement",
                          "Conséquences",
                          "Sources",
                        ].flatMap((text) => [
                          block("heading", { text }),
                          block("text"),
                        ]),
                      )
                    }
                  >
                    <BookOpen /> Insérer un plan historique
                  </button>
                )}
                <div className="insertBar">
                  {!raw &&
                    Object.entries(types).map(([k, [label, I]]) => (
                      <button
                        type="button"
                        key={k}
                        disabled={loading}
                        onClick={() =>
                          k === "image"
                            ? mediaInput.current.click()
                            : append(block(k))
                        }
                      >
                        <I />
                        {label}
                      </button>
                    ))}
                  <input
                    hidden
                    ref={mediaInput}
                    aria-label="Média"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    onChange={(e) => upload(e, false)}
                  />
                  <button type="button" onClick={() => source(!raw)}>
                    <Code2 />
                    {raw ? "Blocs" : "Markdown"}
                  </button>
                </div>
                {raw ? (
                  <textarea
                    className="rawArea"
                    aria-label="Markdown"
                    value={v.body}
                    onChange={(e) => {
                      const s = e.target.value;
                      setDraft((d) => ({
                        ...d,
                        blocks: splitBlocks(s),
                        values: { ...d.values, body: s },
                      }));
                    }}
                  />
                ) : (
                  <>
                    {removed && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...blocks];
                          next.splice(removed.i, 0, removed.piece);
                          write(next);
                          undo(null);
                        }}
                      >
                        Annuler la suppression
                      </button>
                    )}
                    <div className="pieces">
                      {blocks.map((b, i) => (
                        <Piece
                          b={b}
                          key={b.key}
                          url={url}
                          change={(delta) =>
                            write(
                              blocks.map((o) =>
                                o === b ? { ...o, ...delta } : o,
                              ),
                            )
                          }
                          remove={() => clearBlock(i)}
                          move={(n) => move(i, n)}
                          first={!i}
                          last={i === blocks.length - 1}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
            {tab === "Lieux" && (
              <>
                <h2>Sur le globe</h2>
                <p>
                  Clique sur le globe pour ajouter un repère. Choisis ensuite
                  son nom et son type. Le pays sélectionné sera associé à la
                  fiche.
                </p>
                <button
                  type="button"
                  className="saveNote"
                  onClick={() => startPick()}
                >
                  <Plus />
                  Placer un lieu
                </button>
                {g.features.map((f, i) => {
                  const p = f.properties;
                  const set = (delta) =>
                    changePoints(
                      g.features.map((o) =>
                        o === f ? { ...o, properties: { ...p, ...delta } } : o,
                      ),
                    );
                  return (
                    <div
                      className="piece"
                      key={f.id || JSON.stringify(f.geometry)}
                    >
                      <div className="bar">
                        <span>
                          <MapPin />
                          {flag(p.id)} {p.id} ·{" "}
                          {f.geometry.type === "Point"
                            ? f.geometry.coordinates
                                .map((c) => c.toFixed(3))
                                .join(", ")
                            : p.type}
                        </span>
                        <Btn
                          label="Supprimer le lieu"
                          icon={Trash2}
                          action={() =>
                            changePoints(g.features.filter((o) => o !== f))
                          }
                        />
                      </div>
                      <input
                        aria-label="Nom du lieu"
                        value={p.label}
                        onChange={(e) => set({ label: e.target.value })}
                      />
                      {f.geometry.type === "Point" && (
                        <div className="wrap">
                          <select
                            aria-label="Type de lieu"
                            value={p.type}
                            onChange={(e) => set({ type: e.target.value })}
                          >
                            {[
                              ...new Set([
                                "lieu",
                                "bataille",
                                "ville",
                                "monument",
                                p.type,
                              ]),
                            ].map((t) => (
                              <option key={t}>{t}</option>
                            ))}
                          </select>
                          <button type="button" onClick={() => startPick(i)}>
                            Déplacer
                          </button>
                        </div>
                      )}
                      <input
                        aria-label="Date du lieu"
                        placeholder="Date du repère"
                        value={p.date || ""}
                        onChange={(e) => set({ date: e.target.value })}
                      />
                      <input
                        aria-label="Source du lieu"
                        placeholder="Source https://…"
                        value={p.source || ""}
                        onChange={(e) => set({ source: e.target.value })}
                      />
                    </div>
                  );
                })}
              </>
            )}
          </div>
          <div className="edFoot">
            <span>
              {local
                ? "Stockage local"
                : sync === "ok"
                  ? "Brouillon · non enregistré"
                  : syncLabel}
            </span>
            <button
              type="button"
              onClick={() => go(tab === "Repères" ? "Rédaction" : "Repères")}
            >
              <CalendarDays />
              {tab === "Repères"
                ? "Rédiger"
                : v.countries.length
                  ? `${v.countries.map(flag).join(" ")} · ${dates(v)}`
                  : "Choisir les pays"}
            </button>
          </div>
        </div>
        {preview && (
          <div className="proof">
            <div className="bar">
              <small>
                <BookOpen />
                Aperçu en direct
              </small>
              <span>
                <Check /> Markdown
              </span>
            </div>
            <div className="proofBody">
              <small>
                {dates(v)} ·{" "}
                {v.countries
                  .map((id) => countries.find((c) => c.id === id)?.n)
                  .join(" / ")}
              </small>
              <h1>{v.title || "Sans titre"}</h1>
              {v.summary && <p className="intro">{v.summary}</p>}
              {url(v.cover) && (
                <Media className="hero" src={url(v.cover)} alt={v.title} />
              )}
              {body(v)}
              {v.related
                ?.map((id) => notes.find((n) => n.id === id))
                .filter(Boolean)
                .map((x) => (
                  <p key={x.id}>
                    <Link2 /> {x.title}
                  </p>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
