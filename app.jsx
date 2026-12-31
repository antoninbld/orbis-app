import { vectorGlobe } from "./mapbox.js";
import { validToken, tokenKey } from "./map-config.js";
import { steps } from "./palette.js";
import coverTexture from "./assets/cover.jpg";
import React, { useEffect, useRef, useState as state } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  Library,
  Expand,
  Sun,
  Moon,
  Plus,
  Minus,
  Globe2,
  Star,
  X,
  ArrowLeft,
  Shuffle,
  History,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  BookOpen,
  CalendarDays,
  Brain,
  Download,
  Upload,
  PenLine,
  Trash2,
  Copy,
  Maximize2,
  MapPin,
  Map as MapIcon,
  Layers,
  Compass,
  MoreHorizontal,
  Clock3,
  PanelRight,
  Save,
  Eye,
  Menu,
} from "lucide-react";
import Markdown from "react-markdown";
import { get, set } from "idb-keyval";
import { globe, countries, cities } from "./globe";
import {
  unpack,
  pack,
  questions,
  overlaps,
  year,
  archive,
  extract,
  allowed,
  binary,
  encode,
} from "./core.ts";
import { demo } from "./demo";
import "./style.css";
import template from "./templates/Orbis-Modele.md?raw";
const codes = countries.map((a) => a.id),
  find = (id) => countries.find((a) => a.id === id),
  clean = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, ""),
  path = (id) => `fiches/${id}.md`,
  geo = (id) => `geo/${id}.geojson`;
const dates = (a) =>
  [a.start, a.end]
    .filter(Boolean)
    .map((d) =>
      d.startsWith("-")
        ? `${d.slice(1)} av. J.-C.`
        : d.split("-").reverse().join("/"),
    )
    .join(" – ") || "Sans date";
const flag = (id) =>
  [...id].map((x) => String.fromCodePoint(127397 + x.charCodeAt(0))).join("");
const pages = import.meta.env.MODE === "pages";
const local = pages || location.protocol === "file:" || import.meta.env.DEV;
const key = pages ? "orbis-pages-v1" : "orbis-v1";
function download(name, data) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data]));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function Icon({ i: I, t, action, on = false }) {
  return (
    <button
      type="button"
      className={`icon ${on ? "active" : ""}`}
      aria-label={t}
      title={t}
      onClick={action}
    >
      <I />
    </button>
  );
}
function Stars() {
  const ref = useRef();
  useEffect(() => {
    const a = ref.current;
    a.width = 2100;
    a.height = 1200;
    const c = a.getContext("2d");
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * 2100,
        y = Math.random() * 1200;
      c.fillStyle = `rgba(212,228,255,${Math.random() * 0.7 + 0.1})`;
      c.beginPath();
      c.arc(x, y, Math.random() ** 3 * 1.05 + 0.28, 0, 7);
      c.fill();
    }
  }, []);
  return <canvas className="stars" ref={ref} />;
}
const favfile = "etat/favoris.json";
function validate(p, v) {
  if (!allowed(p) || v.length > 11000000) throw Error(`${p} refusé`);
  if (p.endsWith(".md")) {
    const a = unpack(v, codes);
    if (path(a.id) !== p) throw Error("Nom et id différents");
  }
  if (p === favfile && !Array.isArray(JSON.parse(v)))
    throw Error("Favoris invalides");
  if (p.startsWith("pays/") && typeof JSON.parse(v) !== "string")
    throw Error("Présentation invalide");
  if (p.startsWith("geo/")) {
    const g = JSON.parse(v);
    if (
      g.camps &&
      Object.entries(g.camps).some(
        ([id, n]) => !find(id) || ![1, 2].includes(n),
      )
    )
      throw Error("Camps invalides");
    if (!Array.isArray(g.features)) throw Error("GeoJSON invalide");
    for (const f of g.features) {
      const { type, coordinates: c } = f.geometry;
      const pts = type === "Point" ? [c] : c;
      if (
        !["Point", "LineString"].includes(type) ||
        !Array.isArray(pts) ||
        !pts.length ||
        !pts.every(
          (q) =>
            Array.isArray(q) && Number.isFinite(q[0]) && Number.isFinite(q[1]),
        ) ||
        [f.properties.date, f.properties.source].some(
          (t) => t != null && typeof t !== "string",
        ) ||
        typeof f.properties.label !== "string" ||
        typeof f.properties.type !== "string" ||
        !find(f.properties.id)
      )
        throw Error("Géométrie ou propriétés invalides");
    }
  }
}
function App() {
  const [token, changeToken] = state(() =>
    validToken(localStorage[tokenKey]) ? localStorage[tokenKey] : "",
  );
  const [mapStatus, mapMessage] = state("");
  const [mapError, mapFailed] = state("");
  const tokenInput = useRef();
  const mapActive = !!token && !mapError;
  function changeMap(value) {
    const t = value.trim();
    if (t && !validToken(t)) {
      notify("Utilise un jeton public Mapbox commençant par pk.");
      return;
    }
    if (t) localStorage.setItem(tokenKey, t);
    else localStorage.removeItem(tokenKey);
    world();
    mapFailed("");
    changeToken(t);
  }
  const [files, update] = state({}),
    [light, theme] = state(localStorage.theme === "light"),
    [country, C] = state(),
    [note, N] = state(),
    [modal, M] = state(""),
    [q, Q] = state(""),
    [wide, W] = state(0),
    [filter, T] = state(false),
    [range, R] = state(["", ""]),
    [progress, P] = state(true),
    [hist, H] = state(JSON.parse(localStorage.hist || "[]")),
    [sort, S] = state(false),
    [layers, L] = state([]),
    [status, msg] = state("Chargement…"),
    [draft, D] = state(),
    [preview, V] = state(false),
    [pending, I] = state([]),
    [zoom, Z] = state(),
    [quiz, B] = state([0, false, 0]),
    [conflict, K] = state(),
    [featured, J] = state(0);
  const engine = useRef(),
    stack = useRef([]),
    revision = useRef(),
    store = useRef(),
    input = useRef(),
    reader = useRef(),
    current = useRef(),
    busy = useRef(false),
    timer = useRef();
  const notes = React.useMemo(
    () =>
      Object.entries(files)
        .filter(([p]) => p.endsWith(".md"))
        .map(([, s]) => unpack(s, codes)),
    [files],
  );
  const a = notes.find((x) => x.id === note),
    fav = JSON.parse(files[favfile] || "[]");
  const active = range.some(Boolean),
    low = +range[0] || -99999,
    high = +range[1] || 99999;
  const list = notes.filter((x) => !active || overlaps(x, low, high)),
    counts = {};
  for (const x of list)
    for (const id of new Set(x.countries)) counts[id] = (counts[id] || 0) + 1;
  const group = country
    ? list
        .filter((x) => x.countries.includes(country.id))
        .sort((a, b) => year(a.start) - year(b.start))
    : [];
  const geography = JSON.parse(files[geo(note)] || "{}");
  const features = geography.features || [];
  const camps = geography.camps || {};
  const featuredNote = list[featured % list.length],
    today = new Date(),
    date =
      "-" +
      String(today.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(today.getDate()).padStart(2, "0");
  const pool = list.flatMap((x) =>
      questions(x.body).map(([question, answer]) => ({ x, question, answer })),
    ),
    item = pool[quiz[0]];
  const show = (t) => {
    M(t);
    Q("");
    B([0, false, 0]);
  };
  const notify = (s) => {
    msg(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => msg(""), 3500);
  };
  function install(data) {
    for (const [p, v] of Object.entries(data.files)) validate(p, v);
    revision.current = data.rev;
    store.current = data.files;
    update(data.files);
  }
  async function refresh() {
    if (busy.current) return;
    try {
      const data = local
        ? { files: (await get(key)) || demo(), rev: 1 }
        : await request();
      if (!store.current || revision.current !== data.rev) {
        if (store.current && current.current.draft) {
          K({
            remote: data,
            mine: {
              ...store.current,
              ...current.current.draft.media,
              [path(current.current.draft.id)]: pack(
                current.current.draft.values,
              ),
            },
          });
          return;
        }
        install(data);
      }
      msg("");
    } catch (e) {
      msg(`Lecture impossible · ${e.message}`);
    }
  }
  async function request(body) {
    const res = await fetch(
      !body && revision.current ? `/api?rev=${revision.current}` : "/api",
      {
        method: body ? "POST" : "GET",
        body: body && JSON.stringify(body),
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      },
    );
    if (!res.ok) throw Error(String(res.status));
    return res.json();
  }
  async function save(next) {
    if (busy.current || !store.current) return false;
    busy.current = true;
    msg("En attente…");
    try {
      for (const [p, v] of Object.entries(next)) validate(p, v);
      if (local) {
        await set(key, next);
        install({ files: next, rev: 1 });
      } else {
        const changes = {};
        for (const k of new Set([...Object.keys(files), ...Object.keys(next)]))
          if (files[k] !== next[k]) changes[k] = next[k] ?? null;
        try {
          const data = await request({ rev: revision.current, changes });
          install({ files: next, rev: data.rev });
        } catch (e) {
          if (e.message !== "409") throw e;
          K({ remote: await request(), mine: next });
          msg("Conflit");
          return false;
        }
      }
      notify("Enregistré");
      return true;
    } catch (e) {
      notify(`Erreur · ${e.message}`);
      return false;
    } finally {
      busy.current = false;
    }
  }
  function close() {
    if (zoom) {
      Z(null);
      return;
    }
    if (modal) {
      if (modal === "Édition" && !confirm("Fermer sans enregistrer ?")) return;
      M("");
      D(null);
      return;
    }
    if (wide) {
      W(wide - 1);
      return;
    }
    back();
  }
  function remember() {
    stack.current.push({
      country,
      note,
      view: engine.current?.get(),
      scroll: reader.current?.scrollTop || 0,
      layers,
      wide,
    });
  }
  function back() {
    const p = stack.current.pop();
    C(p?.country);
    N(p?.note);
    L(p?.layers || []);
    W(p?.wide || 0);
    if (p?.view) engine.current?.fly(p.view);
    requestAnimationFrame(() => {
      if (reader.current) reader.current.scrollTop = p?.scroll || 0;
    });
  }
  function world() {
    stack.current = [];
    C();
    N();
    L([]);
    W(0);
    engine.current?.fly({ x: -43, y: 24, k: 1, f: 0.5 });
    M("");
  }
  function choose(c) {
    remember();
    C(c);
    N();
    M("");
    L([]);
    W(0);
    engine.current?.fly({
      x: c.x,
      y: c.y,
      f: 0.29,
      k: ["US", "CA", "BR", "RU", "AU", "CN"].includes(c.id) ? 1.6 : 2.22,
    });
    if (reader.current) reader.current.scrollTop = 0;
  }
  function open(x) {
    if (!x) return;
    if (!country || !x.countries.includes(country.id)) {
      const c = find(x.countries[0]);
      choose(c);
      stack.current.push({
        country: c,
        view: { x: c.x, y: c.y, f: 0.29, k: 2.22 },
      });
    } else remember();
    N(x.id);
    M("");
    W(0);
    L([]);
    const h = [x.id, ...hist.filter((y) => y !== x.id)].slice(0, 100);
    H(h);
    localStorage.hist = JSON.stringify(h);
    if (reader.current) reader.current.scrollTop = 0;
    if (country && x.countries.includes("MX") && x.countries.includes("US"))
      engine.current?.fly({ x: -99, y: 32, k: 1.75, f: 0.29 });
  }
  current.current = { choose, close, draft, modal, refresh, show };
  useEffect(() => {
    const refresh = () => current.current.refresh();
    const show = (t) => current.current.show(t);
    refresh();
    function keydown(e) {
      if (e.key === "Escape") current.current.close();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!current.current.draft) show("Recherche");
      }
    }
    function leave(e) {
      if (current.current.draft || busy.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    document.addEventListener("keydown", keydown);
    window.addEventListener("beforeunload", leave);
    if (!local) window.addEventListener("focus", refresh);
    return () => {
      document.removeEventListener("keydown", keydown);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("beforeunload", leave);
    };
  }, []);
  useEffect(() => {
    const select = (c) => current.current.choose(c);
    const tip = document.getElementById("tip");
    if (mapActive) {
      mapMessage("Chargement de Mapbox…");
      const fail = (reason) => {
        mapMessage("");
        mapFailed(reason);
        if (!current.current.modal) current.current.show("Cartographie");
        else msg(reason);
      };
      try {
        engine.current = vectorGlobe(
          document.getElementById("vector-map"),
          token,
          countries,
          tip,
          select,
          fail,
          () => mapMessage(""),
        );
      } catch {
        fail(
          "Impossible de démarrer Mapbox. Vérifie que WebGL 2 est disponible.",
        );
      }
    } else {
      mapMessage("");
      try {
        engine.current = globe(
          document.getElementById("earth"),
          document.getElementById("labels"),
          tip,
          select,
        );
      } catch {
        msg("WebGL indisponible · utilisez la recherche");
        current.current.show("Recherche");
      }
    }
    return () => {
      engine.current?.dispose();
      engine.current = undefined;
      tip.hidden = true;
    };
  }, [token, mapActive]);
  useEffect(() => {
    engine.current?.update({
      counts,
      progress,
      selected: a?.countries || (country ? [country.id] : []),
      camps: layers.includes("Camps") ? camps : {},
      layers: features.filter((f) => layers.includes(f.properties.type)),
    });
  });
  function url(src = "") {
    let k = src.replaceAll("%20", " ").replace(/^(\.\.\/|\.\/)/, "");
    if (!k.startsWith("medias/")) k = `medias/${k}`;
    const v = draft?.media[k] || files[k];
    return v
      ? "data:" +
          (k.endsWith(".pdf")
            ? "application/pdf"
            : `image/${k.split(".").pop().replace("jpg", "jpeg")}`) +
          ";base64," +
          v
      : "";
  }
  function star(x) {
    return (
      <Icon
        i={Star}
        t="Favori"
        on={fav.includes(x.id)}
        action={() =>
          save({
            ...files,
            [favfile]: JSON.stringify(
              fav.includes(x.id)
                ? fav.filter((y) => y !== x.id)
                : [...fav, x.id],
            ),
          })
        }
      />
    );
  }
  function card(x) {
    return (
      <div key={x.id} className="card">
        <button type="button" onClick={() => open(x)}>
          {url(x.cover) ? <img alt="" src={url(x.cover)} /> : <BookOpen />}
          <span>
            <small>{dates(x)}</small>
            <b>{x.title}</b>
            <em>{x.summary}</em>
          </span>
        </button>
        {star(x)}
      </div>
    );
  }
  function body(x) {
    const s = x.body
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/!\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, "![]($1)")
      .replace(
        /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,
        (_, id, n) => `[${n || id}](${id}.md)`,
      )
      .replace(/> \[!tip\]/gi, "> **À retenir** ·")
      .replace(/> \[!question\]-?/gi, "> **Question** ·");
    const parts = s
      .split(/^## /m)
      .filter((p, i) => p.trim() && (!i || p.trim().includes("\n")));
    return (
      <article>
        {parts.length > 5 && (
          <details>
            <summary>Sommaire</summary>
            {parts.map((p, i) => (
              <button
                type="button"
                key={p}
                onClick={() =>
                  document.getElementById(`b${i}`)?.scrollIntoView()
                }
              >
                {p.split("\n")[0]}
              </button>
            ))}
          </details>
        )}
        {parts.map((p, i) => (
          <section
            key={p}
            id={`b${i}`}
            className={p.startsWith("Déroulement") ? "chrono" : ""}
          >
            <Markdown
              components={{
                img: ({ src, alt }) =>
                  src?.endsWith(".pdf") ? (
                    <a href={url(src)} download={src.split("/").pop()}>
                      Télécharger le PDF
                    </a>
                  ) : url(src) ? (
                    <span className="figure">
                      <button
                        type="button"
                        aria-label="Agrandir"
                        onClick={() => Z(url(src))}
                      >
                        <img alt={alt} src={url(src)} />
                      </button>
                      {alt}
                    </span>
                  ) : (
                    <i>{alt || "Image absente"}</i>
                  ),
                a: ({ href, children }) =>
                  href?.endsWith(".md") ? (
                    <button
                      type="button"
                      className="link"
                      disabled={!!draft}
                      onClick={() =>
                        open(
                          notes.find(
                            (y) => y.id === href.split("/").pop().slice(0, -3),
                          ),
                        )
                      }
                    >
                      {children}
                    </button>
                  ) : href?.endsWith(".pdf") ? (
                    <a href={url(href)} download={href.split("/").pop()}>
                      {children}
                    </a>
                  ) : (
                    <a
                      href={/^https?:/.test(href) ? href : undefined}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {children}
                    </a>
                  ),
              }}
            >
              {(x.body.trimStart().startsWith("## ") || i ? "## " : "") + p}
            </Markdown>
          </section>
        ))}
        {x.related
          ?.map((id) => notes.find((y) => y.id === id))
          .filter(Boolean)
          .map(card)}
      </article>
    );
  }
  function edit(x, copy = false) {
    const values = x
      ? { ...x }
      : {
          ...unpack(template, codes),
          title: "",
          countries: country ? [country.id] : [],
          start: "",
          end: "",
          periods: [],
          tags: [],
          summary: "",
        };
    if (!x || copy) values.id = `fiche-${Date.now()}`;
    if (copy) values.title += " (copie)";
    D({
      id: values.id,
      values,
      media:
        copy && files[geo(x.id)] ? { [geo(values.id)]: files[geo(x.id)] } : {},
    });
    V(false);
    M("Édition");
  }
  async function commit() {
    try {
      const x = unpack(pack(draft.values), codes);
      if (await save({ ...files, ...draft.media, [path(x.id)]: pack(x) })) {
        D(null);
        M("");
        if (!note || note !== x.id) open(x);
      }
    } catch (e) {
      notify(e.message);
    }
  }
  async function imports(e) {
    const arr = [];
    for (const f of e.target.files) {
      try {
        if (f.size > 24000000) throw Error("Fichier trop lourd");
        const entries = f.name.endsWith(".zip")
          ? extract(new Uint8Array(await f.arrayBuffer()))
          : { [f.name]: await f.text() };
        for (let [p, v] of Object.entries(entries)) {
          try {
            if (p.endsWith(".md")) p = path(unpack(v, codes).id);
            else if (!p.includes("/") && p.endsWith(".geojson")) p = `geo/${p}`;
            validate(p, v);
            const dup = p in files || arr.some((a) => a.p === p);
            arr.push({ p, v, dup, action: dup ? "Ignorer" : "Ajouter" });
          } catch (err) {
            arr.push({ p, error: err.message });
          }
        }
      } catch (err) {
        arr.push({ p: f.name, error: err.message });
      }
    }
    I(arr.map((r) => ({ ...r, key: crypto.randomUUID() })));
    M("Import");
    e.target.value = "";
  }
  function insert(before, after = "") {
    const t = document.querySelector("textarea");
    const { selectionStart: l, selectionEnd: r, value: s } = t;
    patch("body", s.slice(0, l) + before + s.slice(l, r) + after + s.slice(r));
    requestAnimationFrame(() => {
      t.focus();
      t.setSelectionRange(l + before.length, r + before.length);
    });
  }
  function patch(k, v) {
    D((d) => ({ ...d, values: { ...d.values, [k]: v } }));
  }
  const entries = [
    ["Bibliothèque", Library],
    ["Favoris", Star],
    ["Historique", History],
    ["Quiz", Brain],
    ["Ce jour dans l’histoire", CalendarDays],
  ];
  const match = (s) => clean(s).includes(clean(q));
  const results = list
    .filter((x) =>
      modal === "Favoris"
        ? fav.includes(x.id)
        : modal === "Historique"
          ? hist.includes(x.id)
          : modal.startsWith("Ce jour")
            ? [
                x.start,
                x.end,
                ...Array.from(
                  x.body.matchAll(/^- (\d{4}-\d\d-\d\d)/gm),
                  (m) => m[1],
                ),
              ].some((d) => d?.length === 10 && d.endsWith(date))
            : match(
                JSON.stringify(x) +
                  x.countries.map((id) => find(id)?.n).join(" ") +
                  (files[geo(x.id)] || ""),
              ),
    )
    .sort((a, b) =>
      modal === "Historique"
        ? hist.indexOf(a.id) - hist.indexOf(b.id)
        : sort
          ? a.title.localeCompare(b.title)
          : year(a.start) - year(b.start),
    );
  const matches = countries
    .filter((c) => find(c.id) === c)
    .filter(
      (c) =>
        match(c.n) ||
        c.id === q.toUpperCase() ||
        (q && cities.some((v) => v.id === c.id && match(v.n))),
    )
    .sort(
      (a, b) =>
        Number(clean(b.n).startsWith(clean(q))) -
          Number(clean(a.n).startsWith(clean(q))) ||
        a.n.localeCompare(b.n, "fr"),
    );
  const countryKey = `pays/${country?.id}.json`;
  const toggle = (k) =>
    L(layers.includes(k) ? layers.filter((v) => v !== k) : [...layers, k]);
  const random = () => open(list[Math.floor(Math.random() * list.length)]);
  return (
    <main className={light ? "light" : ""}>
      <Stars />
      {mapActive ? (
        <div id="vector-map" className={country ? "withPanel" : ""} />
      ) : (
        <>
          <canvas id="earth" />
          <canvas id="labels" />
        </>
      )}
      <span id="tip" hidden />
      <header className={country ? "compact" : ""}>
        <button type="button" className="logo" onClick={world}>
          <svg
            aria-hidden="true"
            viewBox="0 0 42 42"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
          >
            <circle cx="21" cy="21" r="18" />
            <g transform="rotate(28 21 21)">
              <ellipse cx="21" cy="21" rx="9" ry="18" />
              <ellipse cx="21" cy="21" rx="21" ry="7" />
              <path d="M21 3V39" />
            </g>
          </svg>
          Orbis
        </button>
        <button
          type="button"
          className="search glass"
          onClick={() => show("Recherche")}
        >
          <Search />
          Rechercher un pays, une fiche… <kbd>Ctrl K</kbd>
        </button>
        <nav className="glass">
          <button type="button" onClick={() => show("Bibliothèque")}>
            <Library />
            Bibliothèque
          </button>
          <i />
          <Icon
            i={light ? Moon : Sun}
            t="Changer de thème"
            action={() => {
              theme(!light);
              localStorage.theme = light ? "dark" : "light";
            }}
          />
          <Icon
            i={Expand}
            t="Plein écran"
            action={() =>
              document.fullscreenElement
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen()
            }
          />
          <i />
          <Icon i={Menu} t="Menu" action={() => show("Menu")} />
        </nav>
      </header>
      {!country && featuredNote && (
        <section className="discovery glass">
          <div className="row">
            <small>
              <Compass />À découvrir
            </small>
            <Icon
              i={Shuffle}
              t="Autre suggestion"
              action={() =>
                list.length === 1
                  ? random()
                  : J(
                      featured +
                        1 +
                        Math.floor(Math.random() * (list.length - 1)),
                    )
              }
            />
          </div>
          <button type="button" onClick={() => open(featuredNote)}>
            {url(featuredNote.cover) && (
              <img alt="" src={url(featuredNote.cover)} />
            )}
            <span>
              <b>{featuredNote.title}</b>
              <em>{dates(featuredNote)}</em>
            </span>
            <ChevronRight />
          </button>
        </section>
      )}
      <div className={`controls glass ${country ? "shift" : ""}`}>
        <Icon
          i={MapIcon}
          t="Cartographie Mapbox"
          on={mapActive}
          action={() => show("Cartographie")}
        />
        <i />
        <Icon i={Globe2} t="Vue mondiale" action={world} />
        <i />
        <Icon
          i={Plus}
          t="Zoom avant"
          action={() => engine.current?.zoom(1.3)}
        />
        <Icon
          i={Minus}
          t="Zoom arrière"
          action={() => engine.current?.zoom(0.77)}
        />
      </div>
      {!country && (
        <div className="legend glass">
          <button type="button" onClick={() => P(!progress)}>
            <Layers />
            {progress ? "Fiches par pays" : "Afficher la progression"}
            {progress &&
              steps.map(({ label, color }) => (
                <span key={label}>
                  <u style={{ background: color }} />
                  {label}
                </span>
              ))}
          </button>
        </div>
      )}
      <div className={`time ${country ? "left" : ""}`}>
        <button type="button" className="glass" onClick={() => T(!filter)}>
          <Clock3 />
          {active
            ? `${range[0] || "…"} — ${range[1] || "…"}`
            : "Toutes les périodes"}
          {filter ? <ChevronDown /> : <ChevronUp />}
        </button>
      </div>
      {!mapActive && (
        <div className="credit">Frontières actuelles · Natural Earth</div>
      )}
      {mapStatus && <div className="loadingMap glass">{mapStatus}</div>}
      {country && (
        <>
          <button
            type="button"
            aria-label="Retour au panneau"
            className={`shade w${wide}`}
            onClick={() => W(0)}
          />
          <aside ref={reader} className={`glass w${wide}`}>
            <div className="toolbar">
              <button type="button" onClick={back}>
                <ArrowLeft />
                {a ? country.n : "Globe"}
              </button>
              <div />
              {a && (
                <>
                  {star(a)}
                  <Icon t="Modifier" i={PenLine} action={() => edit(a)} />
                  <Icon
                    t="Options"
                    i={MoreHorizontal}
                    action={() => show("Options")}
                  />
                  <Icon
                    t="Lecture"
                    i={wide === 2 ? PanelRight : wide ? Maximize2 : Expand}
                    action={() => W((wide + 1) % 3)}
                  />
                </>
              )}
              <Icon t="Fermer" i={X} action={world} />
            </div>
            <div className="content" key={note || country.id}>
              {a ? (
                <>
                  <small>
                    {dates(a)} ·{" "}
                    {a.countries.map((id) => find(id).n).join(" / ")}
                  </small>
                  <h1>{a.title}</h1>
                  <p className="intro">{a.summary}</p>
                  {url(a.cover) && (
                    <button
                      type="button"
                      style={{ padding: 0, width: "100%" }}
                      aria-label="Agrandir"
                      onClick={() => Z(url(a.cover))}
                    >
                      <img alt={a.title} className="hero" src={url(a.cover)} />
                    </button>
                  )}
                  {features.length > 0 && (
                    <details>
                      <summary>
                        <MapPin /> Voir les lieux
                      </summary>
                      <div className="wrap">
                        {[
                          ...(Object.keys(camps).length ? ["Camps"] : []),
                          ...new Set(features.map((f) => f.properties.type)),
                        ].map((k) => (
                          <button
                            type="button"
                            key={k}
                            className={layers.includes(k) ? "active" : ""}
                            onClick={() => toggle(k)}
                          >
                            {k}
                          </button>
                        ))}
                      </div>
                      {layers.includes("Camps") && (
                        <p>
                          {Object.keys(camps)
                            .map(
                              (id) =>
                                (camps[id] === 2 ? "Bleu · " : "Or · ") +
                                find(id)?.n,
                            )
                            .join(" / ")}
                        </p>
                      )}
                      {features
                        .filter((f) => layers.includes(f.properties.type))
                        .map(({ properties: p, geometry: g }) => (
                          <div key={p.label}>
                            <button
                              type="button"
                              onClick={() => {
                                const [x, y] =
                                  g.type === "Point"
                                    ? g.coordinates
                                    : g.coordinates[0];
                                W(0);
                                engine.current?.fly({ x, y, k: 4, f: 0.29 });
                              }}
                            >
                              {p.label} · {p.date} {p.schema ? "(schéma)" : ""}
                            </button>
                            {/^https:/.test(p.source) && (
                              <a
                                href={p.source}
                                target="_blank"
                                rel="noreferrer"
                              >
                                Source
                              </a>
                            )}
                          </div>
                        ))}
                    </details>
                  )}
                  {body(a)}
                </>
              ) : (
                <>
                  <small>
                    {flag(country.id)}{" "}
                    {cities.find((v) => v.id === country.id && v.cap)?.n ||
                      country.id}{" "}
                    · {group.length} fiche{group.length > 1 ? "s" : ""} ·{" "}
                    {new Set(group.flatMap((x) => x.periods || [])).size}{" "}
                    période
                    {new Set(group.flatMap((x) => x.periods || [])).size > 1
                      ? "s"
                      : ""}
                  </small>
                  <h1>{country.n}</h1>
                  {(!["MX", "US"].includes(country.id) ||
                    !url(country.id === "MX" ? "N.jpg" : "F.jpg")) && (
                    <div
                      className="coverMap"
                      style={{
                        backgroundImage: `url(${coverTexture})`,
                        backgroundPosition: `${(country.x + 180) / 3.6}% ${(90 - country.y) / 1.8}%`,
                      }}
                    />
                  )}
                  {["MX", "US"].includes(country.id) &&
                    url(country.id === "MX" ? "N.jpg" : "F.jpg") && (
                      <img
                        alt=""
                        className="hero short"
                        src={url(country.id === "MX" ? "N.jpg" : "F.jpg")}
                      />
                    )}
                  <details>
                    <summary>Repères du pays</summary>
                    <p>
                      {country.region} · {country.p.toLocaleString("fr")}{" "}
                      habitants ({country.year}) · Natural Earth
                    </p>
                    <p>
                      {files[countryKey]
                        ? JSON.parse(files[countryKey])
                        : country.id === "MX"
                          ? "Amérique du Nord · 1 964 375 km² · Espagnol et langues autochtones. Indépendant depuis 1821, le Mexique perd une grande partie de ses territoires du Nord en 1848."
                          : country.id === "US"
                            ? "Amérique du Nord · 9,83 millions de km² · Anglais. Après l’annexion du Texas en 1845, l’expansion vers le Pacifique accentue les divisions sur l’esclavage."
                            : ""}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const s = prompt(
                          "Présentation et sources",
                          JSON.parse(files[countryKey] || '""'),
                        );
                        if (s !== null)
                          save({ ...files, [countryKey]: JSON.stringify(s) });
                      }}
                    >
                      Compléter la présentation
                    </button>
                  </details>
                  {group.length > 0 && (
                    <details>
                      <summary>Repères historiques</summary>
                      {group.map((x) => (
                        <button
                          type="button"
                          key={x.id}
                          onClick={() => open(x)}
                        >
                          {dates(x)} · {x.title}
                        </button>
                      ))}
                    </details>
                  )}
                  <div className="row">
                    <h2>
                      Fiches{" "}
                      {active &&
                        "(" +
                          group.length +
                          "/" +
                          notes.filter((x) => x.countries.includes(country.id))
                            .length +
                          ")"}
                    </h2>
                    <Icon
                      t="Ajouter une fiche"
                      i={Plus}
                      action={() => edit()}
                    />
                  </div>
                  {group.map(card)}
                  {!group.length && <p>Aucune fiche pour cette sélection.</p>}
                  <div className="wrap">
                    <button type="button" onClick={() => edit()}>
                      <Plus />
                      Ajouter une fiche
                    </button>
                    <button type="button" onClick={() => input.current.click()}>
                      <Upload />
                      Importer
                    </button>
                  </div>
                </>
              )}
            </div>
          </aside>
        </>
      )}
      {filter && (
        <div className={`period glass ${country ? "left" : ""}`}>
          <div className="row">
            <h2>Frise historique</h2>
            <Icon i={X} t="Fermer la frise" action={() => T(false)} />
          </div>
          {["De", "À"].map((l, i) => (
            <label key={l}>
              {l}
              <input
                type="range"
                min={-3500}
                max={today.getFullYear()}
                value={+range[i] || (i ? today.getFullYear() : -3500)}
                onChange={(e) =>
                  R(range.map((v, j) => (j === i ? e.target.value : v)))
                }
              />
              <input
                aria-label={l}
                type="number"
                value={range[i]}
                onChange={(e) =>
                  R(range.map((v, j) => (j === i ? e.target.value : v)))
                }
              />
            </label>
          ))}
          <div className="wrap">
            {[
              [1801, 1900, "XIXᵉ"],
              [1840, 1849, "1840–49"],
              [1847, 1847, "1847"],
              ["", "", "Réinitialiser"],
            ].map(([l, h, t]) => (
              <button
                type="button"
                key={t}
                onClick={() => R([String(l), String(h)])}
              >
                {t}
              </button>
            ))}
          </div>
          <p>
            {range.includes("0") || low > high
              ? "Intervalle invalide · aucune année zéro"
              : `${list.length} fiche(s) · années négatives avant J.-C.`}
          </p>
        </div>
      )}
      <input
        ref={input}
        hidden
        multiple
        type="file"
        accept=".zip,.md,.geojson"
        onChange={imports}
      />
      {modal && (
        <div className="overlay">
          <button
            type="button"
            className="backdrop"
            aria-label="Retour"
            onClick={close}
          />
          <div
            className={`dialog glass ${draft ? "edit" : ""}`}
            role="dialog"
            aria-modal="true"
          >
            <div className="row">
              <h2>{modal}</h2>
              <Icon i={X} t="Fermer la fenêtre" action={close} />
            </div>
            {modal === "Cartographie" && (
              <div className="mapSettings">
                <small>Globe 3D · Mapbox Standard</small>
                <p>
                  Cartes vectorielles en français, du globe aux rues. Les
                  couleurs de progression s’allègent au zoom pour laisser
                  apparaître les détails.
                </p>
                {mapError && (
                  <p role="alert">
                    {mapError} Le globe local reste disponible.
                  </p>
                )}
                {mapActive && <p>Mapbox activé sur ce navigateur.</p>}
                <p>
                  <a
                    href="https://console.mapbox.com/account/access-tokens/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Créer un jeton public Mapbox ↗
                  </a>
                </p>
                <p>
                  Conserve les autorisations publiques par défaut.
                  {location.protocol === "https:" && (
                    <>
                      {" "}
                      Pour ce site, limite les URL autorisées à{" "}
                      <strong>{location.origin}</strong>.
                    </>
                  )}
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const v = tokenInput.current.value.trim();
                    if (v) changeMap(v);
                  }}
                >
                  <label>
                    Jeton public (pk.)
                    <input
                      className="query"
                      type="password"
                      autoComplete="off"
                      ref={tokenInput}
                      required
                      placeholder={
                        token ? "Remplacer le jeton enregistré" : "pk.…"
                      }
                    />
                  </label>
                  <div className="wrap">
                    <button type="submit" className="active">
                      Activer Mapbox
                    </button>
                    {mapError && (
                      <button type="button" onClick={() => changeMap(token)}>
                        Réessayer
                      </button>
                    )}
                    {token && (
                      <button type="button" onClick={() => changeMap("")}>
                        Effacer le jeton et revenir au globe local
                      </button>
                    )}
                  </div>
                </form>
                <p>
                  Le jeton public reste enregistré dans ce navigateur et
                  accompagne les requêtes à Mapbox. Les chargements sont
                  comptabilisés sur ton compte Mapbox. Tes fiches ne sont pas
                  publiées. N’utilise jamais de jeton secret.
                </p>
              </div>
            )}
            {modal === "Menu" && (
              <div className="menu">
                <button type="button" onClick={() => show("Cartographie")}>
                  <Layers />
                  Cartographie Mapbox
                </button>
                {entries.map(([t, A]) => (
                  <button type="button" key={t} onClick={() => show(t)}>
                    <A />
                    {t}
                  </button>
                ))}
                <button type="button" disabled={!list.length} onClick={random}>
                  <Shuffle />
                  Découverte aléatoire
                </button>
                <button type="button" onClick={() => edit()}>
                  <Plus />
                  Nouvelle fiche
                </button>
                <button type="button" onClick={() => input.current.click()}>
                  <Upload />
                  Importer
                </button>
                <button
                  type="button"
                  onClick={() => download("Orbis.zip", archive(files))}
                >
                  <Download />
                  Exporter la bibliothèque
                </button>
                <button type="button" onClick={() => M("Crédits")}>
                  Crédits et stockage
                </button>
              </div>
            )}
            {modal === "Crédits" && (
              <p>
                Natural Earth 1:50m · relief, pays et villes. Illustrations du
                domaine public via Wikimedia Commons · Carl Nebel, entrée de
                Scott à Mexico (1851), Robert J. Onderdonk, The Fall of the
                Alamo (1903), carte du Mexique de 1847.{" "}
                {local
                  ? "Les données sont conservées dans ce navigateur. Exportez régulièrement une sauvegarde ZIP."
                  : "Stockage GitHub privé."}
              </p>
            )}
            {modal === "Options" && a && (
              <div className="menu">
                <button type="button" onClick={() => edit(a, true)}>
                  <Copy />
                  Dupliquer
                </button>
                <button
                  type="button"
                  onClick={() => download(`${a.id}.md`, files[path(a.id)])}
                >
                  <Download />
                  Markdown
                </button>
                <button
                  type="button"
                  onClick={() =>
                    download(
                      `${a.id}.zip`,
                      archive(
                        Object.fromEntries(
                          Object.entries(files).filter(
                            ([p]) =>
                              p === path(a.id) ||
                              p === geo(a.id) ||
                              (binary(p) &&
                                files[path(a.id)].includes(p.split("/").pop())),
                          ),
                        ),
                      ),
                    )
                  }
                >
                  <Download />
                  ZIP avec médias
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (
                      confirm(
                        "Supprimer cette fiche ? Liens entrants : " +
                          (notes
                            .filter(
                              (x) =>
                                x.id !== a.id &&
                                files[path(x.id)].includes(a.id),
                            )
                            .map((x) => x.title)
                            .join(", ") || "aucun"),
                      )
                    ) {
                      const n = {
                        ...files,
                        [favfile]: JSON.stringify(
                          fav.filter((id) => id !== a.id),
                        ),
                      };
                      delete n[path(a.id)];
                      delete n[geo(a.id)];
                      if (await save(n)) world();
                    }
                  }}
                >
                  <Trash2 />
                  Supprimer
                </button>
              </div>
            )}
            {[
              "Recherche",
              "Bibliothèque",
              "Favoris",
              "Historique",
              "Ce jour dans l’histoire",
            ].includes(modal) && (
              <>
                {["Recherche", "Bibliothèque"].includes(modal) && (
                  <input
                    className="query"
                    ref={(el) => {
                      if (el && !el.value) el.focus();
                    }}
                    placeholder="Pays, ville, date, mot-clé…"
                    value={q}
                    onChange={(e) => Q(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter")
                        modal === "Recherche" && matches.length
                          ? choose(matches[0])
                          : open(results[0]);
                    }}
                  />
                )}
                {modal === "Recherche" && (
                  <>
                    <small>Pays et villes</small>
                    <div className="wrap countries">
                      {matches.map((c) => (
                        <button
                          type="button"
                          key={c.i}
                          onClick={() => choose(c)}
                        >
                          {flag(c.id)} {c.n}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {modal === "Historique" && (
                  <button
                    type="button"
                    onClick={() => {
                      H([]);
                      localStorage.hist = "[]";
                    }}
                  >
                    Effacer l’historique
                  </button>
                )}
                {modal === "Bibliothèque" && (
                  <div className="wrap">
                    <button type="button" onClick={() => S(!sort)}>
                      {sort ? "A → Z" : "Chronologique"}
                    </button>
                    <button type="button" onClick={() => edit()}>
                      <Plus />
                      Créer
                    </button>
                    <button type="button" onClick={() => input.current.click()}>
                      <Upload />
                      Importer
                    </button>
                    <button type="button" onClick={() => show("Menu")}>
                      Autres outils
                    </button>
                  </div>
                )}
                <p>
                  {results.length} fiche(s) {active ? "dans la période" : ""}
                </p>
                {results.map(card)}
              </>
            )}
            {modal === "Quiz" &&
              (!pool.length ? (
                <p>
                  Ajoute un bloc « &gt; [!question]- Question » suivi d’une
                  ligne « &gt; Réponse » dans ta fiche.
                </p>
              ) : item ? (
                <>
                  <small>
                    {quiz[0] + 1} / {pool.length}
                  </small>
                  <h2>{item.question}</h2>
                  {quiz[1] ? (
                    <>
                      <p>{item.answer}</p>
                      <div className="wrap">
                        <button
                          type="button"
                          onClick={() => B([quiz[0] + 1, false, quiz[2]])}
                        >
                          À revoir
                        </button>
                        <button
                          type="button"
                          onClick={() => B([quiz[0] + 1, false, quiz[2] + 1])}
                        >
                          Acquis
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => B([quiz[0], true, quiz[2]])}
                    >
                      <Eye />
                      Révéler la réponse
                    </button>
                  )}
                </>
              ) : (
                <>
                  <h2>
                    {quiz[2]} / {pool.length} acquis
                  </h2>
                  {[...new Set(pool.map((o) => o.x))].map(card)}
                  <button type="button" onClick={() => show("Quiz")}>
                    Recommencer
                  </button>
                </>
              ))}
            {draft && (
              <>
                <div className="wrap">
                  <button type="button" onClick={() => V(!preview)}>
                    {preview ? "Modifier" : "Aperçu"}
                  </button>
                  <button type="button" className="active" onClick={commit}>
                    <Save />
                    Enregistrer
                  </button>
                </div>
                {preview ? (
                  body(draft.values)
                ) : (
                  <>
                    <div className="fields">
                      {Object.entries({
                        title: "Titre",
                        countries: "Pays · codes ISO séparés par des virgules",
                        start: "Début · AAAA-MM-JJ ou année",
                        end: "Fin",
                        summary: "Description",
                        cover: "Couverture",
                        periods: "Périodes",
                        tags: "Mots-clés",
                        related: "Fiches liées · identifiants",
                      }).map(([k, l]) => (
                        <label key={k}>
                          {l}
                          <input
                            value={
                              Array.isArray(draft.values[k])
                                ? draft.values[k].join(",")
                                : draft.values[k] || ""
                            }
                            onChange={(e) =>
                              patch(
                                k,
                                [
                                  "countries",
                                  "tags",
                                  "periods",
                                  "related",
                                ].includes(k)
                                  ? e.target.value
                                      .split(",")
                                      .map((s) =>
                                        k === "countries"
                                          ? s.trim().toUpperCase()
                                          : s.trim(),
                                      )
                                  : e.target.value,
                              )
                            }
                          />
                        </label>
                      ))}
                    </div>
                    <div className="wrap">
                      {[
                        ["Titre", "## "],
                        ["Gras", "**", "**"],
                        ["Italique", "*", "*"],
                        ["Lien", "[", "](https://)"],
                        ["Question", "> [!question]- ", "\n> Réponse"],
                      ].map(([l, b, c]) => (
                        <button
                          type="button"
                          key={l}
                          onClick={() => insert(b, c)}
                        >
                          {l}
                        </button>
                      ))}
                      <label className="file">
                        + Média
                        <input
                          hidden
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,.pdf"
                          onChange={async (e) => {
                            const f = e.target.files[0];
                            if (!f || f.size > 8000000)
                              return notify("Limite 8 Mo");
                            const p =
                              "medias/" +
                              Date.now() +
                              "-" +
                              f.name.replace(/[^\w.-]/g, "_").toLowerCase();
                            const data = encode(
                              new Uint8Array(await f.arrayBuffer()),
                            );
                            D((d) => ({
                              ...d,
                              media: { ...d.media, [p]: data },
                            }));
                            insert(`![](../${p})`);
                          }}
                        />
                      </label>
                    </div>
                    <textarea
                      value={draft.values.body}
                      onChange={(e) => patch("body", e.target.value)}
                    />
                    <small>{draft.id}</small>
                  </>
                )}
              </>
            )}
            {modal === "Import" && (
              <>
                {pending.map((r) => (
                  <div className="row" key={r.key}>
                    <p>{r.p}</p>
                    {r.error || (
                      <select
                        value={r.action}
                        onChange={(e) =>
                          I(
                            pending.map((x) =>
                              x === r ? { ...x, action: e.target.value } : x,
                            ),
                          )
                        }
                      >
                        <option>Ignorer</option>
                        <option>{r.dup ? "Remplacer" : "Ajouter"}</option>
                        {r.p.endsWith(".md") && <option>Dupliquer</option>}
                      </select>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={async () => {
                    const n = { ...files };
                    for (const r of pending) {
                      if (r.error || r.action === "Ignorer") continue;
                      if (r.action === "Dupliquer") {
                        const x = unpack(r.v, codes);
                        x.id = crypto.randomUUID();
                        n[path(x.id)] = pack(x);
                      } else n[r.p] = r.v;
                    }
                    if (await save(n)) world();
                  }}
                >
                  Confirmer l’import
                </button>
                <button type="button" onClick={() => input.current.click()}>
                  Choisir à nouveau
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {conflict && (
        <div className="overlay">
          <div className="dialog glass">
            <h2>Conflit de versions</h2>
            {[conflict.mine, conflict.remote.files].map((o, i) => (
              <details key={i ? "remote" : "local"}>
                <summary>{i ? "Sur GitHub" : "Mon brouillon"}</summary>
                <pre>
                  {Object.entries(o)
                    .filter(
                      ([k]) =>
                        !binary(k) &&
                        conflict.mine[k] !== conflict.remote.files[k],
                    )
                    .map(([, s]) => s)
                    .join("\n")}
                </pre>
              </details>
            ))}
            <button
              type="button"
              onClick={() => {
                download("brouillon.zip", archive(conflict.mine));
                install(conflict.remote);
                K(null);
                D(null);
                world();
              }}
            >
              Sauvegarder mon ZIP puis charger GitHub
            </button>
          </div>
        </div>
      )}
      {zoom && (
        <button
          type="button"
          aria-label="Fermer l’image"
          className="overlay"
          onClick={() => Z(null)}
        >
          <img alt="" className="zoom" src={zoom} />
        </button>
      )}
      {status && <span className="toast glass">{status}</span>}
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
