import { entities, entityName, linkedNotes } from "./entities.js";
import Media from "./Media.jsx";
import { changesSince, savedSnapshot } from "./delta.js";
import * as device from "./device.js";
import { vectorGlobe } from "./mapbox.js";
import { validToken, tokenKey } from "./map-config.js";
import { steps } from "./palette.js";
import { CountryIntro, CountryEditor } from "./Country.jsx";
import { profileFor, readCountry } from "./country.js";
import React, { useEffect, useRef, useState as state } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  Cloud,
  CloudCheck,
  CloudOff,
  CloudAlert,
  RefreshCw,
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
  ChevronLeft,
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
} from "./core.ts";
import { demo } from "./demo";
import "./style.css";
import { Editor } from "./Editor.jsx";
import { slug, splitBlocks } from "./composition.js";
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
  if (p.startsWith("pays/")) readCountry(v);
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
function CachePanel({ managing, configure, draft, sync, refresh }) {
  const cache = React.useSyncExternalStore(device.subscribe, device.status);
  return (
    <section className="deviceCache">
      <h3>Sur cet ordinateur</h3>
      <label>
        <input
          type="checkbox"
          checked={cache.enabled}
          disabled={managing}
          onChange={(e) => configure(e.target.checked)}
        />{" "}
        Mémoriser ma bibliothèque dans ce navigateur
      </label>
      <p>
        {cache.enabled
          ? "Les textes restent sur cet appareil. Sur un ordinateur partagé, décoche cette option pour effacer la copie."
          : "Copie désactivée. Les données GitHub sont conservées."}
      </p>
      {cache.warning && <p role="alert">{cache.warning}</p>}
      {cache.enabled && (
        <>
          <strong>
            {(cache.bytes / 1048576).toLocaleString("fr-FR", {
              maximumFractionDigits: 2,
            })}{" "}
            Mio · {cache.count} {cache.count > 1 ? "médias" : "média"} en cache
          </strong>
          <p>
            {cache.stamp
              ? "Copie enregistrée le " +
                new Date(cache.stamp).toLocaleString("fr-FR")
              : "Aucune copie enregistrée"}
            <br />
            Images et PDF à la demande · limite de 128 Mio pour les médias.
            {cache.persistent === true && (
              <>
                <br />
                Stockage persistant accordé par le navigateur.
              </>
            )}
            {cache.persistent === false && (
              <>
                <br />
                Le navigateur peut libérer cet espace si nécessaire.
              </>
            )}
          </p>
          <div className="cacheActions">
            <button
              type="button"
              disabled={
                managing ||
                !!draft ||
                ["reading", "writing", "offline", "conflict"].includes(sync)
              }
              onClick={() => refresh(true)}
            >
              Reconstruire le cache
            </button>
            <button
              type="button"
              disabled={managing}
              onClick={() => {
                if (
                  confirm(
                    "Effacer la copie de ce navigateur et désactiver le cache ? Tes fiches sur GitHub seront conservées.",
                  )
                )
                  configure(false);
              }}
            >
              Effacer la copie locale
            </button>
          </div>
        </>
      )}
      <p>
        Sur un nouvel ordinateur, ouvre la même adresse Cloudflare et
        connecte-toi. Seuls les changements confirmés sur GitHub seront
        disponibles.
      </p>
    </section>
  );
}
const globalObservations = [1886, 1890, 1895, 1898, 1899, 1905, 1910, 1918, 1919, 1925, 1933, 1939, 1940, 1942, 1947, 1950, 1955, 1962, 1965, 1970, 1975, 1980, 1985, 1989, 1991, 1992, 1995];
const europeDates = [1816, 1820, 1830, 1831, 1840, 1848, 1850, 1856, 1860, 1861, 1866, 1867, 1870, 1871, 1877];
const epochs = [1000, 1200, 1400, 1492, 1530, 1600, 1650, 1700, 1715, 1783, 1800, 1815, 1878, 1880, 1886, 1890, 1895, 1898, 1899, 1900, 1905, 1910, 1914, 1918, 1919, 1920, 1925, 1930, 1933, 1938, 1939, 1940, 1942, 1945, 1947, 1950, 1955, 1960, 1962, 1965, 1970, 1975, 1980, 1985, 1989, 1991, 1992, 1994, 1995, 2000];
const eraOf = (date) => date <= 1800 ? 0 : date <= 1900 ? 1 : 2;
const eras = ["1000–1800", "XIXᵉ siècle", "XXᵉ siècle"];
function Relations({ model, exit, notes, open, date, radius, setRadius }) {
  const { groups, group, pin, visit, css } = model;
  const [mini, fold] = state(false);
  const related = group ? linkedNotes(notes, group.key, date, radius) : [];
  return (
    <section className="glass tiesPanel" aria-label="Puissances et occupations">
      <style>{css}</style>
      <div className="row">
        <small>1ᵉʳ JUILLET 1914</small>
        <Icon
          i={mini ? ChevronDown : ChevronUp}
          t={mini ? "Développer la légende" : "Réduire la légende"}
          action={() => fold(!mini)}
        />
        <Icon i={X} t="Revenir aux frontières de 1914" action={exit} />
      </div>
      <h3>{group?.name || "Puissances et occupations"}</h3>
      {group && (
        <button className="active" type="button" onClick={() => pin("")}>
          Toutes les puissances · Échap
        </button>
      )}
      {!mini && (
        <>
          <p>
            {group
              ? "Sélection fixée. Choisis un lieu pour le voir sur le globe."
              : "Survole un territoire ou fixe une puissance par un clic. Maj + clic ouvre le pays actuel."}
          </p>
          {group && (
            <section aria-label="Fiches de la puissance" style={{marginTop:14}}>
              <small>MES FICHES · {related.length}</small>
              <select aria-label="Période des fiches de la puissance" value={radius}
                style={{width:"100%",fontSize:12,marginTop:8,padding:7}}
                onChange={e=>setRadius(e.target.value)}>
                <option value="">Toute l’histoire</option>
                <option value="0">Année {date}</option>
                {[5,10,25,50].map(n=><option key={n} value={n}>{date-n} – {date+n} (± {n} ans)</option>)}
              </select>
              <p>Parcours historique, régimes successifs compris. Le filtre porte sur les dates des fiches.</p>
              {related.length ? <div className="tiesList" style={{maxHeight:"25vh",overflowY:"auto"}}>
                {related.map(({note,reason})=>
                  <button type="button" key={note.id} onClick={()=>open(note)}>
                    <div><small>{dates(note) || "Non datée"}</small>{note.title}<span>{reason}</span></div>
                  </button>
                )}
              </div> : <p>Aucune fiche liée sur cette période.</p>}
              <small style={{marginTop:16}}>TERRITOIRES · {date}</small>
            </section>
          )}
          <details>
            <summary>Lire la carte</summary>
            <p>
              La couleur indique la puissance de rattachement ou
              d’administration. Les dominions sont en pointillés, les
              protectorats en tirets et les occupations en traits mixtes ambrés.
            </p>
            <p>
              Les points signalent des lieux précis sans délimiter une zone. Un
              fond neutre peut indiquer une situation non documentée ou un tracé
              trop imprécis.
            </p>
          </details>
          {!group && (
            <details>
              <summary>Occupations militaires</summary>
              <div className="tiesList">
                {groups.flatMap((g) =>
                  g.items.filter((item) => item.role === "occ").map((item) => (
                    <button
                      type="button"
                      key={item.title}
                      onClick={() => { pin(g.key); visit(item); }}
                    >
                      <i style={{ background: g.color }} />
                      <div>{item.title}<span>{g.name} · {item.status}</span></div>
                    </button>
                  )),
                )}
              </div>
            </details>
          )}
          <div className="tiesList" key={group?.key || "all"}>
            {group
              ? group.items.map((item) => (
                  <button
                    type="button"
                    key={item.title}
                    onClick={() => visit(item)}
                  >
                    <i style={{ background: group.color }} />
                    <div>
                      {item.title}
                      <span>
                        {item.point ? "Repère · " : ""}
                        {item.status}
                      </span>
                    </div>
                  </button>
                ))
              : groups.map((g) => (
                  <button key={g.key} type="button" onClick={() => pin(g.key)}>
                    <i style={{ background: g.color }} />
                    {g.name}
                  </button>
                ))}
          </div>
          <p>
            Tracés indicatifs ·{" "}
            <a target="_blank" rel="noreferrer" href="/epochs/1914.txt">
              Sources et limites
            </a>
          </p>
        </>
      )}
    </section>
  );
}
function EpochPicker({epoch, travel, relations}) {
  const [era, changeEra] = state(epoch ? eraOf(epoch) : 1);
  const localMap = europeDates.includes(epoch);
  const dates = epochs.filter(y => eraOf(y) === era);
  const grid = (dates, label) => (
    <fieldset className="years" aria-label={label}>
      {dates.map(y => (
        <button type="button" key={y} aria-pressed={epoch === y}
          className={epoch === y ? "active" : ""} onClick={() => travel(y)}>
          {y}
        </button>
      ))}
    </fieldset>
  );
  return (
    <section className="epochPanel">
      <div className="row">
        <strong>Frontières historiques</strong>
        <small>{dates.length} cartes mondiales</small>
      </div>
      <fieldset className="eraSwitch" aria-label="Période de la carte">
        {eras.map((name,i) => (
          <button key={name} type="button" aria-pressed={era === i} onClick={() => changeEra(i)}>{name}</button>
        ))}
      </fieldset>
      {grid(dates, "Monde")}
      {era === 1 && (
        <details className="europeMaps" open={localMap}>
          <summary>Europe uniquement <span>1816–1877</span></summary>
          {grid(europeDates, "Europe uniquement")}
        </details>
      )}
      {era === 2 && <button type="button" className="active" style={{width:"100%",color:"var(--accent)",background:"var(--wash)",marginTop:10}}
        aria-pressed={!!relations} onClick={()=>travel(1914,!relations)}>
        <Layers/>{relations ? "Frontières seules" : "Puissances et occupations"} · 1914
      </button>}
      <p className="epochInfo">
        {epoch ? (localMap ? "Europe" : "Monde") + " · " + (globalObservations.includes(epoch) ? "31 déc. " : "") + epoch : "Le choix de la carte ne filtre pas les fiches."}
        {" · "}<a href="/epochs/NOTICE.txt" target="_blank" rel="noreferrer">Sources</a>
      </p>
      {relations && <p>1ᵉʳ juillet · Clic pour fixer une puissance, Maj + clic pour le pays actuel.</p>}
      {!!epoch && !relations && <p>Tracés indicatifs sur fond moderne. Le clic ouvre le pays actuel.</p>}
    </section>
  );
}
function noteMap(a) {
  const start = year(a.start), end = year(a.end || a.start);
  if (!start || end < epochs[0] || start > epochs.at(-1)) return;
  const mid = (start + end) / 2;
  const date = epochs.reduce((x, y) => Math.abs(y - mid) < Math.abs(x - mid) ? y : x);
  const gap = Math.max(start - date, date - end, 0);
  return {date, hint: gap ? gap + (gap === 1 ? " an" : " ans") + (date < start ? " avant" : " après") : "dans la période"};
}
function App() {
  const boot = useRef(),
    snapshot = useRef(),
    verified = useRef(false);

  const [delta, setDelta] = state("");
  const [managing, manage] = state(false);
  const [cloudToken, setCloudToken] = state(local ? "" : null);
  const preference = "orbis.mapbox.mode";
  const [mode, setMode] = state(
    local ? "browser" : localStorage[preference] || "auto",
  );
  const [browserToken, changeToken] = state(() =>
    validToken(localStorage[tokenKey]) ? localStorage[tokenKey] : "",
  );
  const fromCloud = mode === "auto" && !!cloudToken;
  const token = mode === "off" ? "" : fromCloud ? cloudToken : browserToken;
  useEffect(() => {
    if (local) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    boot.current = fetch("/api/mapbox", {
      cache: "no-store",
      redirect: "error",
      signal: controller.signal,
    })
      .then((r) => {
        if (r.ok) device.identify(r.headers.get("X-Orbis-Scope"));
        return r.ok ? r.json() : {};
      })
      .then((data) => setCloudToken(validToken(data.token) ? data.token : ""))
      .catch(() => setCloudToken(""))
      .finally(() => clearTimeout(timeout));
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);
  const [chart, setChart] = state(0),
    [library, setLibrary] = state(0),
    [finished, finish] = state(false);
  const percent = chart + library;
  const loading = !finished && chart >= 0 && library >= 0;
  useEffect(() => {
    if (percent !== 100 || finished) return;
    const timeout = setTimeout(() => finish(true), 650);
    return () => clearTimeout(timeout);
  }, [percent, finished]);
  const [mapStatus, mapMessage] = state("");
  const [mapError, mapFailed] = state("");
  const tokenInput = useRef();
  const mapActive = !!token && !mapError;
  function changeMap(value, automatic = false) {
    const t = value.trim();
    if (t && !validToken(t)) {
      notify("Utilise un jeton public Mapbox commençant par pk.");
      return;
    }
    if (!local) {
      const choice = automatic ? "auto" : t ? "browser" : "off";
      localStorage.setItem(preference, choice);
      setMode(choice);
    }
    if (t) localStorage.setItem(tokenKey, t);
    else localStorage.removeItem(tokenKey);
    world();
    mapFailed("");
    changeToken(t);
  }
  const [sync, setSync] = state("reading"),
    [last, setLast] = state(null),
    [problem, report] = state("");
  const generation = useRef(0),
    failedWrite = useRef(false);
  function confirmed() {
    verified.current = true;
    if (local) return;
    failedWrite.current = false;
    report("");
    setLast(new Date());
    setSync(navigator.onLine ? "ok" : "offline");
  }
  function failed(e, write = false) {
    if (local) return;
    failedWrite.current ||= write;
    report(
      (write ? "Enregistrement non confirmé. " : "Lecture impossible. ") +
        (e.message === "403" ? "Reconnecte-toi à Cloudflare." : e.message),
    );
    setSync(navigator.onLine ? "error" : "offline");
  }
  const [files, update] = state({}),
    [light, theme] = state(localStorage.theme === "light"),
    [country, C] = state(),
    [note, N] = state(),
    [modal, M] = state(""),
    [q, Q] = state(""),
    [wide, W] = state(0),
    [filter, T] = state(false),
    [trial, setTrial] = state(() => localStorage["orbis.epochs"] !== "hidden"),
    [epoch, setEpoch] = state(0),
    [relations, setRelations] = state(null),
    [radius, setRadius] = state(""),
    [entityFilter, setEntityFilter] = state(""),
    [loadingYear, setLoadingYear] = state(0),
    [range, R] = state(["", ""]),
    [globeMode, setGlobeMode] = state("Exploration"),
    [hist, H] = state(JSON.parse(localStorage.hist || "[]")),
    [sort, S] = state(false),
    [layers, L] = state([]),
    [status, msg] = state(""),
    [draft, D] = state(),
    [placing, place] = state(null),
    [pending, I] = state([]),
    [zoom, Z] = state(),
    [quiz, B] = state([0, false, 0]),
    [conflict, K] = state(),
    [featured, J] = state(0);
  const actionId = useRef(0);
  const allowTrial = mapActive && !local;
  const regional = europeDates.includes(epoch);
  const sequence = regional ? europeDates : epochs;
  async function travel(year, political = false) {
    T(false);
    const engineNow = engine.current;
    const action = ++actionId.current;
    if (!year) {
      engineNow?.setEpoch?.(0);
      setRelations(null);
      setEpoch(0);
      setLoadingYear(0);
      return;
    }
    if (!engineNow?.setEpoch) return notify("Attends le chargement de Mapbox.");
    setLoadingYear(year);
    try {
      await engineNow.setEpoch(year, political ? setRelations : undefined);
      if (action === actionId.current) {
        if (!political) setRelations(null);
        setEpoch(year);
      }
    } catch {
      if (action !== actionId.current) return;
      engineNow.setEpoch(0);
      setRelations(null);
      setEpoch(0);
      notify("Carte historique indisponible · retour au monde actuel");
    } finally {
      if (action === actionId.current) setLoadingYear(0);
    }
  }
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
    noteEpoch = a && allowTrial && trial && noteMap(a),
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
    setEntityFilter("");
    B([0, false, 0]);
  };
  const notify = (s) => {
    msg(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => msg(""), 3500);
  };
  function install(data, cached = false, rebuild = false) {
    for (const [p, v] of Object.entries(data.files)) validate(p, v);
    if (!local && !cached) {
      const prev = snapshot.current?.hashes;
      if (data.hashes) {
        const paths = Object.keys(data.hashes);
        const changed = paths.filter((p) => prev?.[p] !== data.hashes[p]);
        const removed = Object.keys(prev || {}).filter(
          (p) => !data.hashes[p],
        ).length;
        const added = changed.filter((p) => !prev?.[p]).length;
        const summary = [
          [added, "ajout"],
          [changed.length - added, "modification"],
          [removed, "suppression"],
        ]
          .filter(([n]) => n)
          .map(([n, label]) => `${n} ${label}${n > 1 ? "s" : ""}`)
          .join(" · ");
        setDelta(
          rebuild
            ? "Relecture complète de GitHub"
            : prev
              ? summary || "Aucun changement"
              : "Premier chargement terminé",
        );
        void device.remember(data, rebuild);
      }
    }
    snapshot.current = data;
    revision.current = data.rev;
    store.current = data.files;
    update(data.files);
  }
  const editingCountry = modal === "country-cover" || modal === "country-info";
  async function refresh(rebuild = false) {
    if (current.current.editingCountry) return;
    if (busy.current || current.current.conflict) return;
    if (!local && !navigator.onLine && store.current) {
      setSync("offline");
      return;
    }
    const initial = !store.current;
    if (initial) setLibrary((v) => Math.max(0, v));
    const attempt = ++generation.current;
    if (!local) setSync("reading");
    try {
      if (initial && !local && !rebuild) {
        await boot.current;
        const copy = await device.restore();
        if (attempt !== generation.current) return;
        if (copy) {
          try {
            install(copy, true);
            setLibrary(65);
          } catch {
            notify("Copie locale invalide. Lecture depuis GitHub…");
          }
        }
      }
      const data = local
        ? { files: (await get(key)) || demo(), rev: 1 }
        : await request(
            undefined,
            initial && !store.current
              ? (count, total) => {
                  if (attempt === generation.current)
                    setLibrary((v) =>
                      Math.max(
                        v,
                        10 + Math.floor((50 * count) / Math.max(1, total)),
                      ),
                    );
                }
              : undefined,
            rebuild,
          );
      if (attempt !== generation.current) return;
      if (rebuild || !store.current || revision.current !== data.rev) {
        if (store.current && current.current.draft) {
          setSync("conflict");
          K({
            remote: data,
            mine: {
              ...store.current,
              ...current.current.draft.media,
              ...(current.current.draft.geoChanged
                ? {
                    [geo(current.current.draft.id)]: JSON.stringify(
                      current.current.draft.geography,
                    ),
                  }
                : {}),
              [path(current.current.draft.id)]: pack(
                current.current.draft.values,
              ),
            },
          });
          return;
        }
        install(data, false, rebuild);
      }
      if (initial) setLibrary(65);
      if (failedWrite.current) setSync("error");
      else confirmed();
      msg("");
    } catch (e) {
      if (attempt !== generation.current) return;
      if (initial && !store.current) setLibrary(-1);
      failed(e);
      msg(`Lecture impossible · ${e.message}`);
    }
  }
  async function request(body, onProgress, rebuild = false) {
    const send = async (url) => {
      const res = await fetch(url, {
        method: body ? "POST" : "GET",
        body: body && JSON.stringify(body),
        headers: {
          "Content-Type": "application/json",
          Accept: body ? "application/json" : "application/x-ndjson",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(60000),
        redirect: "error",
      });
      if (!body && res.status === 409)
        throw Error(
          "La bibliothèque a changé pendant la lecture. Relance la vérification.",
        );
      if (!res.ok) throw Error(String(res.status));
      return res;
    };
    const data = body
      ? await (await send("/api")).json()
      : await changesSince(send, rebuild ? null : snapshot.current, onProgress);
    if (!data.rev) throw Error("Réponse GitHub incomplète");
    return data;
  }
  async function save(next) {
    if (busy.current || current.current.conflict) return false;
    if (!store.current || files !== store.current) {
      notify("Recharge la bibliothèque avant d’enregistrer.");
      return false;
    }
    generation.current++;
    if (!local) setSync("writing");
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
          install(savedSnapshot(snapshot.current, next, data));
        } catch (e) {
          if (e.message !== "409") throw e;
          K({ remote: await request(), mine: next });
          setSync("conflict");
          msg("Conflit");
          return false;
        }
      }
      confirmed();
      notify("Enregistré");
      return true;
    } catch (e) {
      failed(e, true);
      notify(`Échec de l’enregistrement · ${e.message}`);
      return false;
    } finally {
      busy.current = false;
    }
  }
  function close() {
    if (placing) {
      endPick();
      return;
    }
    if (busy.current && draft) return;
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
    if (relations && filter) return T(false);
    if (!country && relations?.group) return relations.pin("");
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
  function startPick(index) {
    if (!engine.current) {
      notify("Le globe est indisponible.");
      return;
    }
    const point = draft.geography.features[index]?.geometry.coordinates;
    const c = find(draft.values.countries[0]);
    place({ index, previous: engine.current.get() });
    engine.current.fly(
      point
        ? { x: point[0], y: point[1], f: 0.5, k: 4 }
        : c
          ? { x: c.x, y: c.y, f: 0.5, k: 2.4 }
          : { x: -43, y: 24, k: 1, f: 0.5 },
    );
  }
  function endPick() {
    if (placing) engine.current?.fly(placing.previous);
    place(null);
  }
  function onCountry(c, coordinates) {
    if (!placing) {
      choose(c);
      return;
    }
    const list = [...draft.geography.features],
      i = placing.index ?? list.length;
    const old = list[i];
    list[i] = {
      ...old,
      type: "Feature",
      geometry: { type: "Point", coordinates },
      properties: { type: "lieu", label: c.n, ...old?.properties, id: c.id },
    };
    D((d) => ({
      ...d,
      geoChanged: true,
      geography: { ...d.geography, features: list },
      values: {
        ...d.values,
        countries: [...new Set([...d.values.countries, c.id])],
      },
    }));
    endPick();
  }
  current.current = {
    onCountry,
    close,
    draft,
    modal,
    refresh,
    show,
    conflict,
    editingCountry,
  };
  useEffect(() => {
    const refresh = () => current.current.refresh();
    const show = (t) => current.current.show(t);
    refresh();
    function keydown(e) {
      if (current.current.editingCountry) return;
      if (e.key === "Escape") current.current.close();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!current.current.draft) show("Recherche");
      }
    }
    function leave(e) {
      if (
        current.current.draft ||
        current.current.editingCountry ||
        busy.current
      ) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    document.addEventListener("keydown", keydown);
    window.addEventListener("beforeunload", leave);
    const offline = () => setSync("offline");
    if (!local) {
      window.addEventListener("focus", refresh);
      window.addEventListener("offline", offline);
      window.addEventListener("online", refresh);
    }
    return () => {
      document.removeEventListener("keydown", keydown);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", refresh);
      window.removeEventListener("beforeunload", leave);
    };
  }, []);
  useEffect(() => {
    if (cloudToken === null) return;
    const advance = (n) => setChart((prev) => Math.max(prev, n));
    advance(5);
    const select = (c, coordinates) =>
      current.current.onCountry(c, coordinates);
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
          () => {
            mapMessage("");
            advance(35);
          },
          () => advance(20),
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
          advance,
          () => {
            setChart(-1);
            msg("Chargement du globe impossible");
          },
        );
      } catch {
        setChart(-1);
        msg("WebGL indisponible · utilisez la recherche");
        current.current.show("Recherche");
      }
    }
    return () => {
      actionId.current++;
      setRelations(null);
      setEpoch(0);
      setLoadingYear(0);
      engine.current?.dispose();
      engine.current = undefined;
      tip.hidden = true;
    };
  }, [token, mapActive, cloudToken]);
  useEffect(() => {
    engine.current?.update({
      counts,
      placing: !!placing,
      mode: relations ? 'Exploration' : globeMode,
      links:
        epoch && !relations && globeMode === "Progression"
          ? list.map((x) => x.countries)
          : undefined,
      selected: placing
        ? draft.values.countries
        : a?.countries || (country ? [country.id] : []),
      camps: layers.includes("Camps") ? camps : {},
      layers: placing
        ? draft.geography.features
        : features.filter((f) => layers.includes(f.properties.type)),
    });
  });
  function url(src = "") {
    let k = src.replaceAll("%20", " ").replace(/^(\.\.\/|\.\/)/, "");
    if (!k.startsWith("medias/")) k = `medias/${k}`;
    const v = draft?.media[k] || files[k];
    if (device.remote(v)) return v;
    return v
      ? "data:" +
          (k.endsWith(".pdf")
            ? "application/pdf"
            : `image/${k.split(".").pop().replace("jpg", "jpeg")}`) +
          ";base64," +
          v
      : "";
  }
  async function exportZip(name, selection) {
    try {
      notify("Préparation des médias…");
      download(name, archive(await device.materialize(selection)));
      notify("Archive prête");
      return true;
    } catch {
      notify("Export interrompu. Vérifie la connexion et les médias.");
      return false;
    }
  }
  async function pdf(e) {
    const src = e.currentTarget.getAttribute("href");
    if (!device.remote(src)) return;
    e.preventDefault();
    const name = e.currentTarget.download;
    try {
      download(name, await device.media(src));
    } catch {
      notify("PDF indisponible. Vérifie ta connexion.");
    }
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
          {url(x.cover) ? <Media alt="" src={url(x.cover)} /> : <BookOpen />}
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
                    <a
                      onClick={pdf}
                      href={url(src)}
                      download={src.split("/").pop()}
                    >
                      Télécharger le PDF
                    </a>
                  ) : url(src) ? (
                    <span className="figure">
                      <button
                        type="button"
                        aria-label="Agrandir"
                        onClick={() => Z(url(src))}
                      >
                        <Media alt={alt} src={url(src)} />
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
                    <a
                      onClick={pdf}
                      href={url(href)}
                      download={href.split("/").pop()}
                    >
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
        {!draft &&
          x.related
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
          schema: 1,
          title: "",
          countries: country ? [country.id] : [],
          start: "",
          end: "",
          summary: "",
          cover: "",
          periods: [],
          tags: [],
          related: [],
          body: "",
        };
    if (copy) values.title += " (copie)";
    const isNew = !x || copy;
    if (isNew) values.id = slug(values.title, new Set(notes.map((n) => n.id)));
    const geometry = x && files[geo(x.id)];
    D({
      id: values.id,
      values,
      isNew,
      blocks: splitBlocks(values.body),
      media: {},
      geography: geometry
        ? JSON.parse(geometry)
        : { type: "FeatureCollection", features: [] },
      geoChanged: !!(copy && geometry),
    });
    M("Édition");
  }
  function updateDraft(fn) {
    D((d) => {
      if (!d) return d;
      const next = fn(d);
      if (!next.isNew) return next;
      const id = slug(next.values.title, new Set(notes.map((n) => n.id)));
      return { ...next, id, values: { ...next.values, id } };
    });
  }
  async function commit() {
    try {
      const x = unpack(pack(draft.values), codes);
      if (draft.isNew && files[path(x.id)])
        throw Error("Identifiant déjà utilisé. Modifie le titre.");
      const noteText = pack(x);
      const next = { ...files, [path(x.id)]: noteText };
      for (const [p, data] of Object.entries(draft.media))
        if (noteText.includes(p)) next[p] = data;
      if (draft.geoChanged) {
        if (draft.geography.features.length)
          next[geo(x.id)] = JSON.stringify(draft.geography, null, 2);
        else delete next[geo(x.id)];
      }
      if (await save(next)) {
        D(null);
        M("");
        if (!note || note !== x.id) open(x);
        else if (!x.countries.includes(country.id)) {
          const c = find(x.countries[0]);
          C(c);
          engine.current?.fly({ x: c.x, y: c.y, k: 2.22, f: 0.29 });
        }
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
  const entries = [
    ["Bibliothèque", Library],
    ["Favoris", Star],
    ["Historique", History],
    ["Quiz", Brain],
    ["Ce jour dans l’histoire", CalendarDays],
  ];
  const match = (s) => clean(s).includes(clean(q));
  const results = list
    .filter(x=>modal!=="Bibliothèque" || !entityFilter || entities(x).includes(entityFilter))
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
                JSON.stringify(x) + entities(x).map(entityName).join(" ") + " " +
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
  const [syncText, SyncIcon] = {
    ok: ["Synchronisé", CloudCheck],
    reading: [store.current ? "Actualisation…" : "Vérification…", RefreshCw],
    writing: ["Envoi…", RefreshCw],
    offline: ["Hors connexion", CloudOff],
    error: [
      store.current && !failedWrite.current
        ? "Copie locale · à vérifier"
        : "Erreur de synchronisation",
      CloudAlert,
    ],
    conflict: ["Conflit", CloudAlert],
  }[sync] || ["GitHub", Cloud];
  const stamp = last?.toLocaleString("fr-FR");
  const syncTitle =
    syncText +
    " · " +
    (stamp
      ? `Dernière synchronisation réussie le ${stamp}`
      : "Aucune synchronisation confirmée dans cette session");
  const syncLabel = (
    <span className={`syncLabel ${sync}`} title={syncTitle} role="status">
      <SyncIcon />
      <span>{syncText}</span>
    </span>
  );
  const profile = country
    ? profileFor(
        country,
        cities.find((v) => v.id === country.id && v.cap)?.n,
        files[`pays/${country.id}.json`],
      )
    : null;
  async function configure(enabled) {
    manage(true);
    try {
      await device.preference(enabled);
      if (enabled && snapshot.current && verified.current)
        await device.remember(snapshot.current);
      else if (enabled) await refresh(true);
    } catch {
      notify("Impossible de modifier le stockage local.");
    } finally {
      manage(false);
    }
  }
  function editCountry(section) {
    if (!store.current || busy.current)
      return notify("Attends la fin du chargement de la bibliothèque.");
    generation.current++;
    if (sync === "reading")
      setSync(failedWrite.current || !verified.current ? "error" : "ok");
    M(section === "cover" ? "country-cover" : "country-info");
  }
  const toggle = (k) =>
    L(layers.includes(k) ? layers.filter((v) => v !== k) : [...layers, k]);
  const random = () => open(list[Math.floor(Math.random() * list.length)]);
  return (
    <main
      className={[light ? "light" : "", placing ? "placing" : ""].join(" ")}
    >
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
        <div className="brandRow">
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
          {!local && (
            <button
              type="button"
              aria-label="Synchronisation GitHub"
              className="glass syncButton"
              onClick={() => show("Synchronisation GitHub")}
            >
              {syncLabel}
            </button>
          )}
        </div>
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
      {relations && !country && !placing && <Relations key={relations.group?.key || "all"} model={relations} notes={notes} open={open} date={epoch} radius={radius} setRadius={setRadius} exit={()=>travel(1914)} />}
      {!relations && !country && featuredNote && (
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
              <Media alt="" src={url(featuredNote.cover)} />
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
      {!relations && !country && (
        <fieldset className="legend glass" aria-label="Mode du globe">
          {globeMode === "Progression" && (
            <div
              className="scale glass"
              title={steps
                .map(({ min }, i) => {
                  const end = steps[i + 1]?.min - 1;
                  return !end ? `${min}+` : end === min ? min : `${min}–${end}`;
                })
                .join(" · ")}
            >
              <div>
                {epoch
                  ? "Fiches par territoire · estimation"
                  : "Fiches par pays"}
              </div>
              <div className="ramp">
                {steps.map(({ min, color }, i) => (
                  <span key={min} style={{ background: color }}>
                    {i % 3 === 0 && (
                      <b>
                        {min}
                        {i === steps.length - 1 ? "+" : ""}
                      </b>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}
          {[
            [Compass, "Exploration"],
            [Layers, "Progression"],
            [BookOpen, "Connaissances"],
          ].map(([SymbolIcon, name]) => (
            <button
              type="button"
              key={name}
              title={name}
              aria-label={name}
              aria-pressed={globeMode === name}
              onClick={() => setGlobeMode(name)}
            >
              <SymbolIcon />
              <span>{name}</span>
            </button>
          ))}
        </fieldset>
      )}
      <div className={`time ${country ? "left" : ""}`}>
        {(epoch > 0 || loadingYear > 0) && (
          <button
            type="button"
            className="glass epochBack"
            title="Revenir au monde actuel"
            onClick={() => travel(0)}
          >
            Monde actuel <X />
          </button>
        )}
        {epoch > 0 && (
          <button
            type="button"
            className="glass stepYear"
            aria-label="Carte précédente"
            disabled={!!loadingYear || epoch === sequence[0]}
            onClick={() => travel(sequence[sequence.indexOf(epoch) - 1])}
          >
            <ChevronLeft />
          </button>
        )}
        <button type="button" className="glass" onClick={() => T(!filter)}>
          <Clock3 />
          {loadingYear
            ? `Chargement · ${loadingYear}…`
            : epoch
              ? `${regional ? "Europe" : "Monde"} en ${epoch}${active ? " · Filtré" : ""}`
              : active
                ? `${range[0] || "…"} — ${range[1] || "…"}`
                : "Toutes les périodes"}
          {filter ? <ChevronDown /> : <ChevronUp />}
        </button>
        {epoch > 0 && (
          <button
            type="button"
            className="glass stepYear"
            aria-label="Carte suivante"
            disabled={!!loadingYear || epoch === sequence.at(-1)}
            onClick={() => travel(sequence[sequence.indexOf(epoch) + 1])}
          >
            <ChevronRight />
          </button>
        )}
      </div>
      {!mapActive && (
        <div className="credit">Frontières actuelles · Natural Earth</div>
      )}
      {mapStatus && !loading && (
        <div className="loadingMap glass">{mapStatus}</div>
      )}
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
                  {entities(a).length>0 && <section className="wrap" aria-label="Entités historiques">
                    {entities(a).map(id=><button type="button" key={id}
                      style={{color:"var(--accent)",background:"var(--wash)",fontSize:12,padding:"6px 10px"}}
                      onClick={()=>{show("Bibliothèque");setEntityFilter(id)}}>
                      {entityName(id)}
                    </button>)}
                  </section>}
                  <p className="intro">{a.summary}</p>
                  {url(a.cover) && (
                    <button
                      type="button"
                      style={{ padding: 0, width: "100%" }}
                      aria-label="Agrandir"
                      onClick={() => Z(url(a.cover))}
                    >
                      <Media
                        alt={a.title}
                        className="hero"
                        src={url(a.cover)}
                      />
                    </button>
                  )}
                  {noteEpoch && (
                    <button className="noteMap" type="button" disabled={!!loadingYear}
                      onClick={() => {
                        W(0);
                        travel(epoch === noteEpoch.date ? 0 : noteEpoch.date);
                      }}>
                      <Globe2 />
                      <span>{epoch === noteEpoch.date ? "Revenir au monde actuel" : "Voir le monde à cette époque"}</span>
                      <span>Carte de {noteEpoch.date} · {noteEpoch.hint}</span>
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
                    {flag(country.id)} {profile.capital || country.id} ·{" "}
                    {group.length} fiche{group.length > 1 ? "s" : ""} ·{" "}
                    {new Set(group.flatMap((x) => x.periods || [])).size}{" "}
                    période
                    {new Set(group.flatMap((x) => x.periods || [])).size > 1
                      ? "s"
                      : ""}
                  </small>
                  <CountryIntro
                    country={country}
                    profile={profile}
                    url={url}
                    edit={editCountry}
                  />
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
          {allowTrial && trial && (
            <EpochPicker epoch={epoch} travel={travel} relations={relations} />
          )}
          {allowTrial && trial && (
            <strong className="epochFilter">Filtrer les fiches</strong>
          )}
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
      {placing && (
        <div className="placeBox glass">
          <MapPin />
          <strong>Clique sur le lieu à repérer</strong>
          <span>Molette pour zoomer · glisser pour tourner</span>
          <button type="button" onClick={endPick}>
            Annuler
          </button>
        </div>
      )}
      {draft && (
        <div className="overlay editing" hidden={!!placing}>
          <Editor
            {...{
              draft,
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
            }}
            setDraft={updateDraft}
          />
        </div>
      )}
      {editingCountry && country && !conflict && (
        <CountryEditor
          country={country}
          profile={profile}
          panel={reader}
          tab={modal === "country-cover" ? "cover" : "info"}
          notes={notes}
          files={files}
          url={url}
          save={save}
          dismiss={() => M("")}
        />
      )}
      {modal && !draft && !editingCountry && (
        <div className="overlay">
          <button
            type="button"
            className="backdrop"
            aria-label="Retour"
            onClick={close}
          />
          <div className="dialog glass" role="dialog" aria-modal="true">
            <div className="row">
              <h2>{modal}</h2>
              <Icon i={X} t="Fermer la fenêtre" action={close} />
            </div>
            {modal === "Synchronisation GitHub" && (
              <div className="syncDetails">
                {syncLabel}
                <p>
                  {stamp
                    ? `Dernière synchronisation réussie le ${stamp}`
                    : "Aucune synchronisation confirmée dans cette session."}
                </p>
                <p>
                  {store.current
                    ? `${notes.length} fiche${notes.length === 1 ? "" : "s"}`
                    : "Bibliothèque non chargée"}{" "}
                  · Dépôt privé orbis-histoire
                  {store.current && (
                    <>
                      <br />
                      {Object.keys(counts).length} pays dans la période ·{" "}
                      {Object.keys(files).filter(binary).length} médias au total
                    </>
                  )}
                </p>
                {sync === "offline" && (
                  <p>
                    Garde cet onglet ouvert. Au retour du réseau, vérifie tes
                    modifications et enregistre à nouveau ton brouillon.
                  </p>
                )}
                {problem && <p role="alert">{problem}</p>}
                {failedWrite.current && (
                  <p>
                    Vérifie la fiche sur GitHub puis renouvelle l’enregistrement
                    si nécessaire.
                  </p>
                )}
                <button
                  type="button"
                  className="active"
                  disabled={["reading", "writing", "offline"].includes(sync)}
                  onClick={() => refresh()}
                >
                  Vérifier maintenant
                </button>
                {delta && (
                  <p className="cacheDelta">Dernière mise à jour · {delta}</p>
                )}
                <CachePanel
                  managing={managing}
                  configure={configure}
                  draft={draft}
                  sync={sync}
                  refresh={refresh}
                />
              </div>
            )}
            {modal === "Cartographie" && (
              <div className="mapSettings">
                <small>Globe 3D · Mapbox Standard</small>
                <p>
                  Cartes vectorielles en français, du globe aux rues.
                  Exploration affiche la carte naturelle. Progression colore les
                  pays selon le nombre de fiches. Connaissances affiche des
                  points qui s’estompent au zoom.
                </p>
                {allowTrial && (
                  <button
                    type="button"
                    className="active"
                    aria-pressed={trial}
                    onClick={() => {
                      travel(0);
                      localStorage["orbis.epochs"] = trial
                        ? "hidden"
                        : "visible";
                      setTrial(!trial);
                    }}
                  >
                    {trial ? "Masquer" : "Afficher"} l’essai des frontières
                    historiques
                  </button>
                )}
                {mapError && (
                  <p role="alert">
                    {mapError} Le globe local reste disponible.
                  </p>
                )}
                {mapActive && (
                  <p>
                    {fromCloud
                      ? "Mapbox activé via Cloudflare."
                      : "Mapbox activé sur ce navigateur."}
                  </p>
                )}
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
                      <button
                        type="button"
                        onClick={() => {
                          mapFailed("");
                          world();
                        }}
                      >
                        Réessayer
                      </button>
                    )}
                    {cloudToken && !fromCloud && (
                      <button type="button" onClick={() => changeMap("", true)}>
                        Utiliser le jeton Cloudflare
                      </button>
                    )}
                    {token && (
                      <button type="button" onClick={() => changeMap("")}>
                        {fromCloud
                          ? "Revenir au globe local sur cet appareil"
                          : "Effacer le jeton et revenir au globe local"}
                      </button>
                    )}
                  </div>
                </form>
                <p>
                  Un jeton saisi ici reste dans ce navigateur. Le jeton actif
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
                  disabled={!store.current}
                  onClick={() => exportZip("Orbis.zip", files)}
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
                  : "Dépôt GitHub privé. Gère la copie locale dans Synchronisation GitHub."}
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
                    exportZip(
                      `${a.id}.zip`,
                      Object.fromEntries(
                        Object.entries(files).filter(
                          ([p]) =>
                            p === path(a.id) ||
                            p === geo(a.id) ||
                            (binary(p) &&
                              files[path(a.id)].includes(p.split("/").pop())),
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
                    <select aria-label="Filtrer par entité historique" value={entityFilter} onChange={e=>setEntityFilter(e.target.value)}
                      style={{maxWidth:"100%",fontSize:13,padding:8}}>
                      <option value="">Toutes les entités historiques</option>
                      {[...new Set(notes.flatMap(entities))].sort((a,b)=>entityName(a).localeCompare(entityName(b),"fr")).map(id=>
                        <option key={id} value={id}>{entityName(id)}</option>)}
                    </select>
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
              onClick={async () => {
                if (!(await exportZip("brouillon.zip", conflict.mine))) return;
                install(conflict.remote);
                confirmed();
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
          <Media alt="" className="zoom" src={zoom} />
        </button>
      )}
      {loading && (
        <div className="startup toast glass">
          <span>Chargement…</span>
          <progress aria-label="Chargement d’Orbis" max="100" value={percent} />
          <span>{percent} %</span>
        </div>
      )}
      {status && (
        <span className={loading ? "toast glass aboveStartup" : "toast glass"}>
          {status}
        </span>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
