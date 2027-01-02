// Situation de référence au 1er juillet 1914. Clés du fond source, jamais les traductions.
// Une couleur désigne une relation, pas nécessairement une souveraineté.
const palette = {
  GB: ["Royaume-Uni", "#df8fa2"],
  FR: ["France", "#689ee2"],
  DE: ["Empire allemand", "#8494ae"],
  US: ["États-Unis", "#50bcca"],
  JP: ["Empire du Japon", "#da6158"],
  IT: ["Italie", "#51bb92"],
  PT: ["Portugal", "#96b866"],
  NL: ["Pays-Bas", "#ed9448"],
  ES: ["Espagne", "#e2b655"],
  BE: ["Belgique", "#f8d875"],
  DK: ["Danemark", "#ba85ce"],
  RU: ["Empire russe", "#79a181"],
  TR: ["Empire ottoman", "#bb7052"],
  AT: ["Autriche-Hongrie", "#dcc794"],
  CN: ["République de Chine", "#b17e65"],
  CL: ["Chili", "#8c88cf"],
};
const roles = {
  core: ["Puissance", 0.74],
  col: ["Colonie", 0.56],
  pro: ["Protectorat", 0.36],
  dom: ["Dominion", 0.45],
  occ: ["Occupation militaire", 0.43],
  admin: ["Administration", 0.49],
  part: ["Territoire intégré", 0.65],
  mix: ["Statuts multiples", 0.46],
  local: ["Repère local", 0.45],
};
const links = new Map();
function add(key, role, names, status, title) {
  for (const name of names.split("|")) {
    if (links.has(name)) throw Error(`Doublon historique ${name}`);
    links.set(name, { key, role, status: status || roles[role][0], title });
  }
}
for (const [key, name] of Object.entries({
  GB: "Royaume-Uni",
  FR: "France",
  DE: "Empire allemand",
  JP: "Empire du Japon",
  US: "États-Unis",
  IT: "Royaume d’Italie",
  PT: "Portugal",
  NL: "Pays-Bas",
  ES: "Espagne",
  BE: "Belgique",
  DK: "Danemark",
  RU: "Empire russe",
  TR: "Empire ottoman",
  AT: "Autriche-Hongrie",
  CN: "Chine",
  CL: "Chili",
}))
  add(key, "core", name);
add(
  "GB",
  "dom",
  "Canada|Nouvelle-Zélande|Australie|Afrique du Sud|Dominion of Newfoundland",
);
add(
  "GB",
  "col",
  "Dominique|Anguilla|Ceylan|Barbade|Montserrat|Saint Lucia|Belize|Guyana|Grenade|Saint Vincent and the Grenadines|Fidji|Malte",
);
add(
  "GB",
  "mix",
  "Hong Kong",
  "Colonie britannique et Nouveaux Territoires pris à bail",
);
add(
  "GB",
  "col",
  "Antigua and Barbuda|Saint Kitts and Nevis",
  "Îles-sous-le-Vent britanniques",
);
add(
  "GB",
  "pro",
  "Brunei|Botswana|Ouganda|British East Africa|British Somaliland|Malawi",
);
add("GB", "pro", "Swaziland", "Administration du haut-commissaire britannique");
add("GB", "col", "Lesotho", "Colonie de la Couronne");
add("GB", "pro", "Tonga", "Royaume sous protection britannique");
add("GB", "admin", "Niue", "Dépendance de la Nouvelle-Zélande");
add(
  "GB",
  "mix",
  "Gold Coast|Nigeria|Gambia, The|Sierra Leone",
  "Colonie et protectorat",
);
add(
  "GB",
  "mix",
  "Indes britanniques",
  "Provinces, Birmanie et États princiers sous prépondérance britannique",
);
add(
  "GB",
  "mix",
  "Malaisie",
  "Colonies et États protégés",
  "Malaisie britannique",
);
add(
  "GB",
  "admin",
  "Rhodesia",
  "Administration de la British South Africa Company",
  "Rhodésies du Nord et du Sud",
);
add(
  "GB",
  "admin",
  "Anglo-Egyptian Sudan",
  "Condominium anglo-égyptien, administration dominée par Londres",
);
add(
  "GB",
  "occ",
  "Égypte",
  "Occupation britannique depuis 1882 sous suzeraineté ottomane. Protectorat seulement en décembre 1914.",
);
add(
  "FR",
  "col",
  "Martinique|Guadeloupe|Guyane française|Djibouti|Saint Barthelemy",
);
add("FR", "col", "Madagascar (France)", "Colonie", "Madagascar");
add("FR", "pro", "Tunisie|Wallis and Futuna Islands");
add(
  "FR",
  "pro",
  "Maroc",
  "Protectorat, zone française",
  "Maroc · zone française",
);
add(
  "FR",
  "mix",
  "Afrique-Équatoriale française|Afrique-Occidentale française",
  "Fédération coloniale",
);
add(
  "FR",
  "mix",
  "Indochine française",
  "Union de la Cochinchine et des protectorats du Tonkin, de l’Annam, du Cambodge et du Laos",
);
add(
  "FR",
  "mix",
  "Algérie",
  "Régime colonial, départements du Nord et territoires du Sud",
);
add(
  "DE",
  "pro",
  "Togoland|German E. Africa (Tanganyika)|Kamerun|Sud-Ouest africain allemand",
  "Protectorat colonial allemand",
);
add(
  "DE",
  "pro",
  "Samoa",
  "Protectorat allemand avant l’occupation néo-zélandaise d’août",
  "Samoa allemandes",
);
add(
  "US",
  "admin",
  "Philippines",
  "Territoire sous administration civile américaine",
);
add("US", "admin", "Porto Rico", "Territoire non incorporé");
add("US", "admin", "Samoa américaines", "Administration navale américaine");
add("PT", "col", "Angola|Mozambique|Portuguese Guinea");
add("BE", "col", "Congo belge");
add("ES", "col", "Spanish Guinea|Spanish Sahara|Rio De Oro");
add("ES", "pro", "Spanish Morocco", "Protectorat, zones espagnoles");
add("IT", "col", "Érythrée|Italian Somaliland");
add(
  "IT",
  "col",
  "Libye",
  "Souveraineté revendiquée, contrôle effectif limité. Résistance dans l’intérieur.",
  "Tripolitaine et Cyrénaïque",
);
add("NL", "col", "Indes néerlandaises|Suriname");
add(
  "NL",
  "col",
  "Netherlands Antilles",
  "Colonie de Curaçao et dépendances",
  "Curaçao et dépendances",
);
add(
  "DK",
  "col",
  "United States Virgin Islands",
  "Colonie danoise jusqu’en 1917",
  "Antilles danoises",
);
add("DK", "part", "Islande", "Autonomie interne sous la Couronne danoise");
add("RU", "part", "Grand Duchy of Finland", "Grand-duché autonome");
add(
  "RU",
  "part",
  "Géorgie|Azerbaïdjan|Arménie",
  "Caucase russe. Découpage moderne indicatif, sans État distinct en 1914.",
);
add(
  "RU",
  "part",
  "Sakhalin (RU)",
  "Partie septentrionale de l’île",
  "Sakhaline du Nord",
);
add("CN", "part", "Xinjiang", "Province chinoise");
add("CL", "part", "Rapa Nui", "Île annexée par le Chili en 1888");
const uncertain = {
  "Papouasie-Nouvelle-Guinée":
    "Partage entre le nord-est allemand et le sud-est administré par l’Australie",
  "British Protectorate":
    "Statuts distincts autour d’Aden, des États de la Trêve et d’Oman",
  "Saint Martin": "Île partagée entre la France et les Pays-Bas",
  Timor: "Partage entre le Portugal et les Pays-Bas",
  Qatar: "Présence ottomane. Le traité de protection britannique date de 1916.",
  Koweït: "Accord avec Londres et revendications ottomanes",
  Tibet: "Autonomie de fait, souveraineté contestée",
  Mongolie: "Indépendance proclamée, statut contesté",
};
// Localiser sans inventer des frontières absentes du fond.
const sites = [
  [
    "JP",
    "admin",
    "Port-Arthur",
    121.26,
    38.81,
    "Territoire du Guandong, bail japonais en Chine",
  ],
  [
    "DE",
    "admin",
    "Qingdao",
    120.32,
    36.07,
    "Territoire à bail allemand de la baie de Jiaozhou",
  ],
  [
    "GB",
    "admin",
    "Weihaiwei",
    122.12,
    37.5,
    "Territoire à bail britannique en Chine",
  ],
  [
    "US",
    "occ",
    "Veracruz",
    -96.134,
    19.193,
    "Occupation américaine du port mexicain, d’avril à novembre 1914",
  ],
  [
    "IT",
    "occ",
    "Rhodes",
    28.224,
    36.443,
    "Occupation italienne dans le Dodécanèse depuis 1912",
  ],
  [
    "US",
    "admin",
    "Zone du canal de Panama",
    -79.58,
    8.98,
    "Zone administrée par les États-Unis, distincte de la république du Panama",
  ],
  ["US", "admin", "Guam", 144.75, 13.47, "Administration navale américaine"],
  ["PT", "col", "Dili", 125.57, -8.56, "Timor portugais"],
  ["NL", "col", "Kupang", 123.6, -10.16, "Partie néerlandaise de Timor"],
  ["DE", "pro", "Rabaul", 152.17, -4.2, "Nouvelle-Guinée allemande"],
  ["DE", "pro", "Madang", 145.79, -5.22, "Terre de l’Empereur-Guillaume"],
  [
    "GB",
    "admin",
    "Port Moresby",
    147.18,
    -9.47,
    "Papouasie administrée par l’Australie",
  ],
  [
    "GB",
    "col",
    "Aden",
    45.03,
    12.79,
    "Établissement rattaché à l’Inde britannique",
  ],
  [
    "GB",
    "pro",
    "Zanzibar",
    39.19,
    -6.16,
    "Sultanat sous protection britannique",
  ],
  ["GB", "col", "Singapour", 103.85, 1.29, "Établissements des détroits"],
  ["GB", "col", "Gibraltar", -5.35, 36.14, "Colonie de la Couronne"],
  ["PT", "col", "Goa", 73.83, 15.49, "Inde portugaise"],
  ["PT", "admin", "Macao", 113.54, 22.19, "Administration portugaise"],
  ["FR", "col", "Pondichéry", 79.83, 11.93, "Établissement français de l’Inde"],
  ["FR", "col", "Nouméa", 166.46, -22.27, "Nouvelle-Calédonie"],
  [
    "FR",
    "col",
    "Papeete",
    -149.57,
    -17.54,
    "Établissements français de l’Océanie",
  ],
  ["FR", "col", "Saint-Denis", 55.45, -20.88, "La Réunion"],
  ["FR", "col", "Saint-Pierre", -56.18, 46.78, "Saint-Pierre-et-Miquelon"],
  [
    "AT",
    "part",
    "Sarajevo",
    18.41,
    43.86,
    "Bosnie-Herzégovine annexée en 1908, administration commune",
  ],
  ["TR", "part", "Beyrouth", 35.5, 33.89, "Chef-lieu du vilayet de Beyrouth"],
  ["TR", "part", "Bagdad", 44.37, 33.32, "Chef-lieu du vilayet de Bagdad"],
];
// Ne séparer que des polygones entiers. Les indices concernent les parties
// du MultiPolygon d’origine, contrôlées dans le test du millésime.
const splits = {
  "Empire du Japon": [
    [
      [0],
      "JP",
      "admin",
      "Karafuto",
      142.6,
      47.5,
      "Sakhaline du Sud, sous administration japonaise depuis 1905",
    ],
    [[6], "JP", "col", "Taïwan", 120.9, 23.7, "Colonie japonaise depuis 1895"],
    [
      Array.from({ length: 18 }, (_, i) => i + 8),
      "JP",
      "col",
      "Corée",
      127.6,
      37.8,
      "Annexée en 1910, administrée par un gouverneur général japonais",
    ],
  ],
  "Royaume-Uni": [
    [
      [0],
      "GB",
      "admin",
      "Chypre",
      33.3,
      35,
      "Administration britannique sous souveraineté ottomane jusqu’en novembre 1914",
    ],
    [[4], "GB", "col", "Trinité", -61.3, 10.45, "Colonie de Trinité-et-Tobago"],
    [[27], "GB", "col", "Jamaïque", -77.3, 18.1],
    [
      Array.from({ length: 35 }, (_, i) => i + 5).filter((i) => i !== 27),
      "GB",
      "col",
      "Bahamas et îles Turques-et-Caïques",
      -77.5,
      25,
      "Colonies et dépendances britanniques",
    ],
  ],
  "États-Unis": [
    [
      [6, 7, 8],
      "US",
      "admin",
      "Hawaï",
      -155.5,
      19.65,
      "Territoire américain depuis 1900",
    ],
    [
      [1, 2, 3, 4, 5, 9, 10, 11, 12, 13, 14],
      "US",
      "admin",
      "Alaska",
      -150,
      64,
      "Territoire américain organisé en 1912",
    ],
  ],
  Danemark: [[[7, 8, 9], "DK", "col", "Groenland", -42, 73]],
  "Royaume d’Italie": [
    [[2], "FR", "part", "Corse", 9.1, 42.15, "Département français"],
  ],
  Malaisie: [
    [
      [1],
      "GB",
      "pro",
      "Bornéo britannique",
      116,
      5.5,
      "Sarawak et Bornéo du Nord sous protection britannique",
    ],
  ],
  "Indes néerlandaises": [
    [[11], "", "mix", "Timor", 125, -9.2, uncertain.Timor],
  ],
};
const centers = {
  "Empire du Japon": [138.2, 36.1],
  Danemark: [9.6, 56.2],
  "Royaume d’Italie": [12.5, 43.2],
  "Dominion of Newfoundland": [-56, 48.6],
  "Spanish Morocco": [-4.3, 35.1],
};
export function politicalData(data) {
  const areas = [],
    labels = [],
    groups = {},
    points = [];
  const seen = new Set();
  function properties(id, title, info, center, point = false) {
    const { key = "", role = "local", status = "" } = info;
    if (key) {
      groups[key] ??= {
        key,
        name: palette[key][0],
        color: palette[key][1],
        items: [],
      };
      const group = groups[key];
      if (!group.items.some((item) => item.title === title))
        group.items.push({ title, center, status, role, point });
    }
    return {
      idx: id,
      name: title,
      key,
      role,
      status,
      color: palette[key]?.[1] || "#89959e",
      alpha: key ? roles[role][1] : 0.07,
    };
  }
  function area(parts, title, info, center, radius) {
    if (!parts.length) return;
    const id = areas.length;
    areas.push({
      id,
      type: "Feature",
      properties: properties(id, title, info, center),
      geometry: { type: "MultiPolygon", coordinates: parts },
    });
    if (radius >= 0.08)
      labels.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: center },
        properties: {
          name: title,
          priority: -radius,
          rank: radius >= 5 ? 2 : radius >= 1.5 ? 1 : 0,
          min: Math.max(
            0,
            Math.ceil(Math.log2((title.length > 20 ? 16 : 9) / radius)),
          ),
        },
      });
  }
  data.areas.forEach((f, i) => {
    const [raw, x, y, radius] = data.origins[i];
    seen.add(raw);
    const parts = f.geometry.coordinates,
      used = new Set();
    for (const [ids, key, role, title, a, b, status = roles[role][0]] of splits[
      raw
    ] || []) {
      const selected = ids.map((j) => {
        if (!parts[j] || used.has(j)) throw Error(`Découpage inattendu ${raw}`);
        used.add(j);
        return parts[j];
      });
      area(
        selected,
        title,
        { key, role, status },
        [a, b],
        title === "Corée" ? 2 : 0.8,
      );
    }
    const info = links.get(raw) || {
      status:
        uncertain[raw] || "Aucun rattachement indiqué dans cette sélection",
    };
    const title =
      info.title ||
      {
        "British Protectorate": "Arabie du Sud et du Sud-Est",
        "Papouasie-Nouvelle-Guinée": "Nouvelle-Guinée orientale",
        Chine: "République de Chine",
        "Rattanakosin Kingdom": "Siam",
        "Arabia (Nejd)": x > 55 ? "Moussandam" : "Nedjd",
      }[raw] ||
      f.properties.name;
    area(
      parts.filter((_, j) => !used.has(j)),
      title,
      info,
      centers[raw] || [x, y],
      radius,
    );
  });
  for (const key of links.keys())
    if (!seen.has(key)) throw Error(`Territoire absent ${key}`);
  for (const [key, role, title, x, y, status] of sites) {
    const id = points.length,
      center = [x, y];
    points.push({
      type: "Feature",
      id,
      geometry: { type: "Point", coordinates: center },
      properties: properties(id, title, { key, role, status }, center, true),
    });
  }
  for (const g of Object.values(groups))
    g.items.sort(
      (a, b) =>
        Number(b.role === "core") - Number(a.role === "core") ||
        a.title.localeCompare(b.title, "fr"),
    );
  return { ...data, areas, labels, points, groups };
}
const fc = (features) => ({ type: "FeatureCollection", features });
export function activate(map, data, notify) {
  const land = "epoch-land",
    pins = "ties-sites",
    layers = [];
  const groups = Object.values(data.groups).sort((a, b) =>
    a.name.localeCompare(b.name, "fr"),
  );
  let pinned = "",
    active = "",
    last = "",
    disposed = false;
  const selected = ["boolean", ["feature-state", "lit"], false];
  const dim = ["boolean", ["feature-state", "dim"], false];
  const tint = ["to-color", ["get", "color"], "transparent"];
  const byGroup = new Map();
  for (const [source, items] of [
    [land, data.areas],
    [pins, data.points],
  ]) {
    for (const {
      id,
      properties: { key },
    } of items)
      if (key) {
        if (!byGroup.has(key)) byGroup.set(key, []);
        byGroup.get(key).push({ source, id });
      }
  }
  function light(key) {
    if (active === key) return;
    for (const [k, targets] of byGroup) {
      if (active && key && k !== active && k !== key) continue;
      for (const t of targets)
        map.setFeatureState(t, { lit: k === key, dim: !!key && k !== key });
    }
    active = key;
  }
  function pin(key) {
    if (disposed) return;
    pinned = key;
    last = "";
    light(key);
    notify({ groups, group: data.groups[key], pin, visit, css });
  }
  function visit(item) {
    if (disposed) return;
    map.easeTo({
      center: item.center,
      zoom: item.point ? 5 : 3.5,
      duration: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : 750,
    });
  }
  function layer(id, type, paint, filter, source = land) {
    map.addLayer({
      id,
      source,
      type,
      slot: source === land ? "middle" : "top",
      paint,
      ...(filter ? { filter } : {}),
    });
    layers.push(id);
  }
  const border = "epoch-border";
  function dispose() {
    disposed = true;
    light("");
    for (const id of layers.reverse())
      if (map.getLayer(id)) map.removeLayer(id);
    if (map.getSource(pins)) map.removeSource(pins);
    if (map.getSource(land)) map.removeFeatureState({ source: land });
  }
  try {
    map.addSource(pins, { type: "geojson", data: fc(data.points) });
    map.setPaintProperty("epoch-area", "fill-color", tint);
    map.setPaintProperty("epoch-area", "fill-opacity", [
      "case",
      selected,
      0.88,
      dim,
      0.13,
      ["number", ["get", "alpha"]],
    ]);
    map.setPaintProperty(border, "line-opacity", ["case", dim, 0.23, 0.55]);
    map.setPaintProperty("epoch-shadow", "line-opacity", [
      "case",
      dim,
      0.13,
      0.48,
    ]);
    layer("ties-glow", "line", {
      "line-color": "#ffdc90",
      "line-width": 8,
      "line-blur": 6,
      "line-opacity": ["case", selected, 0.93, 0],
    });
    layer("ties-lit", "line", {
      "line-color": "#ffedbe",
      "line-width": 2.1,
      "line-opacity": ["case", selected, 1, 0],
    });
    for (const [role, dashes, color] of [
      ["pro", [3, 2], "#fff3ce"],
      ["dom", [1, 2], "#fff3ce"],
      ["occ", [5, 1, 1, 1], "#ffbd68"],
    ]) {
      layer(
        `ties-${role}`,
        "line",
        {
          "line-color": color,
          "line-width": role === "occ" ? 2.9 : 1.75,
          "line-dasharray": dashes,
          "line-opacity": ["case", dim, 0.1, 0.97],
        },
        ["==", ["get", "role"], role],
      );
    }
    layer(
      "ties-sites",
      "circle",
      {
        "circle-color": tint,
        "circle-radius": [
          "case",
          selected,
          7,
          ["==", ["get", "role"], "occ"],
          6,
          4,
        ],
        "circle-stroke-width": 1.8,
        "circle-stroke-color": [
          "case",
          ["==", ["get", "role"], "occ"],
          "#ffbd68",
          "#fff3ce",
        ],
        "circle-opacity": ["case", dim, 0.17, 1],
        "circle-stroke-opacity": ["case", dim, 0.17, 1],
      },
      null,
      pins,
    );
    pin("");
  } catch (e) {
    dispose();
    throw e;
  }
  function hit(point) {
    return (
      map.queryRenderedFeatures(point, { layers: [pins] })[0] ||
      map.queryRenderedFeatures(point, { layers: ["epoch-area"] })[0]
    );
  }
  return {
    dispose,
    leave() {
      last = "";
      light(pinned);
    },
    click(point) {
      const key = hit(point)?.properties.key;
      if (!key) return false;
      pin(key === pinned ? "" : key);
      return true;
    },
    move(point, modern, tip) {
      const feature = hit(point),
        p = feature?.properties;
      const over = p?.key || "";
      light(pinned || over);
      const id = [feature?.source, p?.idx, modern?.id, pinned].join("/");
      if (last !== id) {
        last = id;
        tip.replaceChildren();
        tip.hidden = !p && !modern;
        const row = (tag, str) => {
          const el = document.createElement(tag);
          el.textContent = str;
          tip.append(el);
          return el;
        };
        if (p) {
          row(
            "small",
            `1ᵉʳ JUILLET 1914${feature.source === pins ? " · REPÈRE LOCAL" : ""}`,
          );
          row("b", p.name);
          if (over)
            row(
              "strong",
              roles[p.role][0] +
                (p.role === "core" ? "" : ` · ${palette[over][0]}`),
            ).style.borderColor = p.color;
          if (p.status !== roles[p.role][0]) row("span", p.status);
        }
        if (modern) row("span", `Aujourd’hui · ${modern.n}`);
        if (over)
          row(
            "em",
            pinned === over
              ? "Clic pour libérer"
              : "Clic pour fixer · Maj + clic pour le pays actuel",
          );
      }
      const { x, y } = point,
        w = tip.offsetWidth,
        h = tip.offsetHeight;
      tip.style.left = `${Math.max(6, x + w + 22 > innerWidth ? x - w - 15 : x + 15)}px`;
      tip.style.top = `${Math.max(6, Math.min(innerHeight - h - 8, y + 16))}px`;
      map.getCanvas().style.cursor = over || modern ? "pointer" : "";
    },
  };
}
const css = `
#tip.tiesTip{width:max-content;max-width:282px;line-height:1.45;box-shadow:0 10px 24px #0003;z-index:5;font-size:12px;padding:14px 16px}
#tip.tiesTip>*{display:block}
#tip.tiesTip small,.tiesPanel small{color:var(--accent);font:600 10px "Inter Variable";letter-spacing:.11em}
#tip.tiesTip b{font:500 21px SerifOrbis;margin:6px 0}
#tip.tiesTip strong{border-left:3px solid;padding-left:8px}
#tip.tiesTip span,#tip.tiesTip em,.tiesPanel p{color:var(--sub);margin:7px 0 0;display:block}
#tip.tiesTip em{border-top:1px solid var(--line);font-size:11px;padding-top:7px;font-style:normal}
.tiesPanel{left:32px;top:104px;width:283px;max-height:calc(100vh - 211px);overflow:auto;padding:16px;font-size:12px;scrollbar-width:thin}
.tiesPanel .row button{padding:3px;color:var(--sub)}
.tiesPanel h3{font:500 22px SerifOrbis;margin:8px 0}
.tiesPanel p{line-height:1.5;font-size:11px}
.tiesPanel a{color:var(--accent)}
.tiesList{display:grid;gap:2px;margin:10px 0;padding-top:8px;border-block:1px solid var(--line);padding-bottom:8px}
.tiesList button{justify-content:flex-start;gap:10px;text-align:left;font-size:12px;padding:7px}
.tiesList button:hover,.tiesPanel button:focus-visible{background:var(--wash);color:var(--accent)}
.tiesList i{height:10px;width:10px;border-radius:50%;flex:none;box-shadow:inset 0 0 0 1px #fff3}
.tiesList span{display:block;font-weight:400;color:var(--sub);font-size:11px;margin-top:3px}
.tiesPanel .active{color:var(--accent);background:var(--wash);width:100%;margin-top:5px;font-size:12px}
.tiesPanel summary{color:var(--accent);cursor:pointer}
.tiesPanel details{border:0;margin:8px 0;padding:0}
`;
