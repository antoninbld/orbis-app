import Media from "./Media.jsx";
import { useEffect, useRef, useState, useMemo } from "react";
import {
  Camera,
  Check,
  ImagePlus,
  Images,
  PenLine,
  Trash2,
  X,
} from "lucide-react";
import { gallery } from "./country.js";
import { encode } from "./core.ts";
import coverTexture from "./assets/cover.jpg";
import "./country.css";

function Banner({ country, src, position }) {
  return src ? (
    <Media
      alt={`Couverture de ${country.n}`}
      className="hero short"
      src={src}
      style={{ objectPosition: `50% ${position}%` }}
    />
  ) : (
    <div
      className="coverMap"
      style={{
        backgroundImage: `url(${coverTexture})`,
        backgroundPosition: `${(country.x + 180) / 3.6}% ${(90 - country.y) / 1.8}%`,
      }}
    />
  );
}
const format = (v) =>
  Number.isFinite(Number(v))
    ? Number(v).toLocaleString("fr-FR", { maximumFractionDigits: 6 })
    : v;
export function CountryIntro({ country: c, profile: v, url, edit }) {
  const usedLinks = new Map();
  function linkKey(href) {
    const count = (usedLinks.get(href) || 0) + 1;
    usedLinks.set(href, count);
    return `${href}-${count}`;
  }
  const facts = [
    ["Région", c.region],
    ["Capitale", v.capital],
    [
      "Population",
      v.population && `${format(v.population)}${v.year ? ` (${v.year})` : ""}`,
    ],
    ["Superficie", v.area && `${format(v.area)} km²`],
    ["Langues officielles", v.languages],
  ];
  return (
    <>
      <div className="countryName">
        <h1>{c.n}</h1>
        <button
          className="icon"
          type="button"
          aria-label="Modifier le pays"
          title="Modifier le pays"
          onClick={() => edit("info")}
        >
          <PenLine />
        </button>
      </div>
      <div className="countryBanner">
        <Banner country={c} src={url(v.cover)} position={v.position} />
        <button
          type="button"
          className="changeBanner"
          onClick={() => edit("cover")}
        >
          <Camera />
          Modifier la couverture
        </button>
      </div>
      <details>
        <summary>Repères du pays</summary>
        <dl className="countryFacts">
          {facts
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
        </dl>
        {v.summary && <p className="countryText">{v.summary}</p>}
        {v.sources && (
          <>
            <small>Sources</small>
            <p className="countryText">
              {v.sources.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
                i % 2 ? (
                  <a
                    key={linkKey(part)}
                    href={part}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {part}
                  </a>
                ) : (
                  part
                ),
              )}
            </p>
          </>
        )}
        {v.population === String(c.p) && v.year === String(c.year) && (
          <p className="populationCredit">Population · Natural Earth</p>
        )}
        <button type="button" onClick={() => edit("info")}>
          <PenLine />
          Modifier la présentation
        </button>
      </details>
    </>
  );
}

export function CountryEditor({
  country: c,
  profile,
  tab,
  panel,
  notes,
  files,
  url,
  save,
  dismiss,
}) {
  const dialog = useRef(),
    picker = useRef();
  const [values, set] = useState(profile),
    [section, select] = useState(tab),
    [picture, upload] = useState(null),
    [error, report] = useState(""),
    [busy, wait] = useState(false);
  const pictures = useMemo(
    () => gallery(notes, c.id, files),
    [notes, c.id, files],
  );
  const src = picture?.path === values.cover ? picture.src : url(values.cover);
  const change = (fields) => {
    set((v) => ({ ...v, ...fields }));
    report("");
  };
  const choose = (path) => change({ cover: path, position: 50 });
  useEffect(() => {
    const d = dialog.current;
    d.showModal();
    const banner = panel.current?.querySelector(".countryBanner");
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height)
        d.style.setProperty("--banner-ratio", `${width} / ${height}`);
    });
    if (banner) observer.observe(banner);
    return () => {
      observer.disconnect();
      d.close();
    };
  }, [panel]);
  function cancel() {
    if (
      !busy &&
      (JSON.stringify(values) === JSON.stringify(profile) ||
        confirm("Abandonner les modifications du pays ?"))
    )
      dismiss();
  }
  async function load(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const ext = file.name.split(".").pop().toLowerCase();
    if (!["jpg", "jpeg", "webp", "png"].includes(ext) || file.size > 8000000)
      return report("Choisis un JPEG, PNG ou WebP de 8 Mo maximum.");
    wait(true);
    try {
      const data = encode(new Uint8Array(await file.arrayBuffer()));
      const path = `medias/${crypto.randomUUID()}.${ext}`;
      const image = new Image();
      image.src = `data:image/${ext === "jpg" ? "jpeg" : ext};base64,${data}`;
      await image.decode();
      upload({ path, data, src: image.src });
      choose(path);
    } catch {
      report("Impossible de lire cette image. Essaie un autre fichier.");
    } finally {
      wait(false);
    }
  }
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const result = { ...values };
    for (const k of ["capital", "summary", "languages", "sources"])
      result[k] = result[k].trim();
    for (const k of ["population", "year", "area"])
      result[k] = result[k].replace(/\s/g, "").replace(",", ".");
    if (
      (result.population && !/^\d{1,15}$/.test(result.population)) ||
      (result.year && !/^\d{4}$/.test(result.year)) ||
      (result.area && !/^\d{1,12}(\.\d{1,6})?$/.test(result.area))
    ) {
      select("info");
      report(
        "Vérifie la population en habitants, l’année sur quatre chiffres et la superficie en km².",
      );
      return;
    }
    if (!result.population) result.year = "";
    wait(true);
    try {
      const next = {
        ...files,
        [`pays/${c.id}.json`]: JSON.stringify(result, null, 2),
      };
      if (picture && picture.path === result.cover)
        next[picture.path] = picture.data;
      if (await save(next)) dismiss();
      else
        report(
          "Enregistrement non confirmé. Vérifie ta connexion et réessaie.",
        );
    } finally {
      wait(false);
    }
  }
  function field(key, label, hint, rows) {
    const attrs = {
      id: `country-${key}`,
      value: values[key],
      placeholder: hint,
      onChange: (e) => change({ [key]: e.target.value }),
    };
    return (
      <label
        htmlFor={`country-${key}`}
        className={rows || key === "area" ? "countryWide" : ""}
      >
        {label}
        {rows ? <textarea {...attrs} rows={rows} /> : <input {...attrs} />}
      </label>
    );
  }
  return (
    <dialog
      ref={dialog}
      className="countryEditor"
      aria-label="Modifier le pays"
      onCancel={(e) => {
        e.preventDefault();
        cancel();
      }}
    >
      <form onSubmit={submit}>
        <div className="row countryHead">
          <div>
            <small>Présentation du pays</small>
            <h2>{c.n}</h2>
          </div>
          <button
            type="button"
            aria-label="Fermer l’éditeur du pays"
            disabled={busy}
            onClick={cancel}
          >
            <X />
          </button>
        </div>
        <div className="countryTabs">
          {[
            ["info", "Repères"],
            ["cover", "Couverture"],
          ].map(([key, title]) => (
            <button
              type="button"
              key={key}
              aria-pressed={section === key}
              onClick={() => select(key)}
            >
              {title}
            </button>
          ))}
        </div>
        <fieldset disabled={busy} key={section}>
          {section === "info" ? (
            <div className="countryGrid">
              {field("capital", "Capitale", "Nom de la ville")}
              {field(
                "languages",
                "Langues officielles",
                "Séparées par des virgules",
              )}
              {field("population", "Population", "Nombre d’habitants")}
              {field("year", "Année de référence", "AAAA")}
              {field("area", "Superficie (km²)", "Ex. 110 860")}
              {field(
                "summary",
                "Résumé historique",
                "Les grandes étapes de son histoire…",
                5,
              )}
              {field(
                "sources",
                "Sources",
                "Bibliographie et liens, un par ligne",
                3,
              )}
            </div>
          ) : (
            <>
              <div className="countryBanner">
                <Banner country={c} src={src} position={values.position} />
              </div>
              {src && (
                <label className="countryRange">
                  Cadrage vertical
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={values.position}
                    onChange={(e) =>
                      change({ position: Number(e.target.value) })
                    }
                  />
                  <output>{values.position} %</output>
                </label>
              )}
              <div className="wrap">
                <input
                  ref={picker}
                  aria-label="Fichier de couverture"
                  hidden
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={load}
                />
                <button
                  type="button"
                  className="active"
                  onClick={() => picker.current.click()}
                >
                  <ImagePlus />
                  Importer une image
                </button>
                {values.cover && (
                  <button type="button" onClick={() => choose("")}>
                    <Trash2 />
                    Retirer la couverture
                  </button>
                )}
              </div>
              <p>
                JPEG, PNG ou WebP · 8 Mo maximum. Sans image, Orbis affiche la
                carte géographique.
              </p>
              <small>
                <Images /> Illustrations des fiches
              </small>
              {pictures.length ? (
                <div className="countryGallery">
                  {pictures.map(([path, title]) => (
                    <button
                      type="button"
                      aria-pressed={values.cover === path}
                      key={path}
                      onClick={() => choose(path)}
                      title={title}
                    >
                      <Media src={url(path)} alt="" loading="lazy" />
                      <span>{title}</span>
                      {values.cover === path && <Check />}
                    </button>
                  ))}
                </div>
              ) : (
                <p>Aucune illustration dans les fiches de ce pays.</p>
              )}
            </>
          )}
        </fieldset>
        {error && <p role="alert">{error}</p>}
        <div className="countryActions">
          <button type="button" disabled={busy} onClick={cancel}>
            Annuler
          </button>
          <button type="submit" disabled={busy}>
            <Check />
            {busy ? "En cours…" : "Enregistrer"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
