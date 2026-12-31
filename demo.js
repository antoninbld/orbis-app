import { pack } from "./core.ts";
import N from "./assets/N.jpg?inline";
import M from "./assets/M.jpg?inline";
import F from "./assets/F.jpg?inline";
const archives =
  "https://www.archives.gov/milestone-documents/treaty-of-guadalupe-hidalgo";
const texas = "https://www.tshaonline.org/handbook/entries/texas-revolution";
const war = "https://history.state.gov/milestones/1830-1860/texas-annexation";
export function demo() {
  const files = {};
  for (const [k, v] of Object.entries({ N, M, F }))
    files[`medias/${k}.jpg`] = v.split(",")[1];
  function note(id, title, start, end, img, summary, body, related) {
    files[`fiches/${id}.md`] = pack({
      schema: 1,
      id,
      title,
      start,
      end,
      countries: ["MX", "US"],
      periods: ["XIXe siècle"],
      tags: ["Texas"],
      summary,
      cover: `../medias/${img}.jpg`,
      related: [related],
      body,
    });
  }
  note(
    "guerre-americano-mexicaine-1846",
    "La guerre américano-mexicaine",
    "1846",
    "1848",
    "N",
    "Entre le Nueces et le Rio Grande, deux frontières rivales précipitent un conflit continental.",
    `## Deux fleuves pour une frontière

Quand les États-Unis annexent le Texas en 1845, ils héritent d’une querelle territoriale. Pour les Texans, la frontière suit le **Rio Grande**. Pour le Mexique, qui conteste encore la séparation du Texas, la limite revendiquée remonte au **Nueces**, plus au nord.

En envoyant les soldats de Zachary Taylor vers le Rio Grande, le président James K. Polk place l’armée américaine dans la bande disputée. Après un accrochage, il présente au Congrès le combat comme une attaque sur le sol américain.

> [!tip] Une question de géographie
> En 1847, Abraham Lincoln demande à Polk de désigner l’endroit exact où le sang a coulé. Ces « Spot Resolutions » mettent en cause toute la justification territoriale de la guerre.

## Déroulement

- 1846-05-08 — Bataille de Palo Alto, dans l’actuel Texas.
- 1847-03 — Débarquement de Winfield Scott à Veracruz.
- 1847-09 — Les troupes américaines entrent dans Mexico.
- 1848-02-02 — Signature du traité de Guadalupe Hidalgo.

## La carte en 1847

![Carte du Mexique en 1847 · Archives nationales américaines](../medias/M.jpg)

## Conséquences

La défaite mexicaine ouvre aux États-Unis un immense espace jusqu’au Pacifique. Elle relance une question qui déchire l’Union. L’esclavage sera-t-il autorisé dans les territoires gagnés ?

## Questions de rappel

> [!question]- Pourquoi la position des troupes de Taylor est-elle décisive ?
> Elles se trouvent entre deux frontières revendiquées. Le lieu de l’affrontement détermine qui peut se dire agressé.

## Sources

[Office of the Historian](${war}) · [National Archives](${archives}) · [Palo Alto](https://www.nps.gov/paal/index.htm) · [Lincoln, Spot Resolutions](https://www.archives.gov/education/lessons/lincoln-resolutions)`,
    "guadalupe-hidalgo",
  );
  note(
    "texas",
    "La révolution texane",
    "1835",
    "1836",
    "F",
    "De la révolte contre le centralisme de Santa Anna à la naissance d’une république.",
    `## Une rupture progressive

Au Texas mexicain, des colons venus des États-Unis et des **Tejanos** s’opposent au renforcement du pouvoir central. Le fédéralisme, les règles d’immigration et la défense de l’esclavage par de nombreux colons se mêlent dans la crise.

## Déroulement

- 1835-10-02 — Affrontement de Gonzales.
- 1836-03-02 — Déclaration d’indépendance.
- 1836-03-06 — Chute d’Alamo.
- 1836-04-21 — Victoire de Sam Houston à San Jacinto.

## Une souveraineté contestée

La capture de Santa Anna permet aux Texans d’obtenir un retrait militaire. Le gouvernement mexicain refuse de reconnaître la nouvelle république. La question resurgit lors de son annexion en 1845.

> [!question]- Quelle victoire permet de capturer Santa Anna ?
> San Jacinto, en avril 1836. Santa Anna est capturé le lendemain de la bataille.

## Sources

[Texas State Historical Association](${texas})`,
    "guerre-americano-mexicaine-1846",
  );
  note(
    "guadalupe-hidalgo",
    "Le traité de Guadalupe Hidalgo",
    "1848-02-02",
    "",
    "M",
    "Une signature redessine la frontière et change le destin des habitants du Sud-Ouest.",
    `## La frontière se déplace

Le 2 février 1848, les négociateurs concluent la paix près de Mexico. Le Mexique accepte le Rio Grande comme frontière du Texas et cède de vastes territoires, dont la Californie et le Nouveau-Mexique actuels. Les États-Unis s’engagent à verser **15 millions de dollars**.

## Rester ou partir ?

Les articles VIII et IX traitent des droits des Mexicains établis dans les territoires cédés. Une famille peut ainsi changer de souveraineté sans quitter sa maison.

> [!question]- Quel fleuve marque désormais la frontière du Texas avec le Mexique ?
> Le Rio Grande, appelé Río Bravo au Mexique.

## Sources

[Texte du traité et commentaire des Archives nationales américaines](${archives})`,
    "guerre-americano-mexicaine-1846",
  );
  const feat = (type, label, id, coordinates, date) => ({
    type: "Feature",
    properties: {
      type,
      label,
      id,
      date,
      source: war,
      schema: type !== "bataille",
    },
    geometry: {
      type: type === "bataille" ? "Point" : "LineString",
      coordinates,
    },
  });
  files["geo/guerre-americano-mexicaine-1846.geojson"] = JSON.stringify({
    type: "FeatureCollection",
    camps: { MX: 1, US: 2 },
    features: [
      feat("bataille", "Palo Alto", "US", [-97.48, 26.02], "8 mai 1846"),
      feat(
        "mouvement",
        "Veracruz → Mexico",
        "MX",
        [
          [-96.13, 19.18],
          [-97.9, 19.05],
          [-99.13, 19.43],
        ],
        "1847",
      ),
      feat(
        "relation",
        "Washington ↔ Mexico",
        "MX",
        [
          [-77, 38.9],
          [-99.13, 19.43],
        ],
        "1846–1848",
      ),
    ],
  });
  return files;
}
