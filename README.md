# Orbis · Atlas personnel d’histoire

[Télécharger Orbis.html](distribution/Orbis.html?raw=true) · [Cahier des charges](SPEC.md) · [Modèle de fiche](templates/Orbis-Modele.md)

![Aperçu du globe Orbis](distribution/Orbis-Apercu.png)

La version autonome de ce dossier est un instantané. Après une modification du code, exécuter `npm run build` puis copier `dist/index.html` dans `distribution/Orbis.html` pour la mettre à jour.

## Carte Mapbox sur le Worker privé

Dans les paramètres de production du Worker, ajouter le secret facultatif `MAPBOX_TOKEN` et déployer. Utiliser uniquement un jeton public Mapbox dédié (`pk.`) autorisé pour l’adresse HTTPS du Worker. Au chargement, le navigateur authentifié interroge `/api/mapbox` sans mise en cache. Ce jeton reste visible dans les requêtes Mapbox du navigateur. Il est absent des fiches et des exports. Ne jamais utiliser un jeton secret Mapbox ou le jeton GitHub dans ce champ.

Par défaut le jeton Cloudflare est prioritaire. S’il est absent ou mal formé, Orbis reprend le jeton local éventuel. Le menu Cartographie permet de choisir un autre jeton pour le navigateur, de revenir au globe local ou de réactiver le jeton Cloudflare.

## Synchronisation GitHub

Sur la version privée, cliquer sur l’indicateur à côté du logo pour afficher la date et l’heure du dernier échange réussi de la session et vérifier la bibliothèque. Vérification automatique à l’ouverture, au retour au premier plan et à la reconnexion. L’éditeur signale un brouillon tant qu’il reste ouvert. Une écriture non confirmée nécessite de vérifier la fiche puis de réessayer si nécessaire. Conserver l’onglet ouvert en cas de coupure. Aucune file d’attente hors ligne. Pour tester avec une API simulée, lancer `npm run build` puis `node sync-test.mjs` et `node cache-test.mjs`.

### Changement d’ordinateur

Sur l’ancien ordinateur, enregistrer les brouillons et vérifier que GitHub a confirmé la synchronisation. Sur le nouveau, ouvrir la même adresse du Worker et se connecter avec le compte autorisé. Les fiches, les favoris, les profils de pays et la géographie sont relus depuis le dépôt privé. Les illustrations apparaissent à mesure de la consultation. Le jeton Mapbox du Worker reste disponible. Les réglages du navigateur et les brouillons non enregistrés ne sont pas transférés.

### Sur cet ordinateur

Le panneau de synchronisation permet de désactiver et vider la copie IndexedDB, activée par défaut, ou de la reconstruire. Le navigateur conserve les textes validés et jusqu’à 128 Mio de médias, en retirant d’abord les moins récemment consultés. L’espace indiqué estime les données utiles hors surcharge du navigateur. Les médias peuvent être retéléchargés. Les exports ZIP complets nécessitent une connexion si des médias manquent.

Sur un profil partagé, désactiver la copie locale et fermer la session. La copie n’est pas chiffrée par Orbis. Le navigateur peut la supprimer. Seules les sauvegardes confirmées sur GitHub permettent de retrouver les informations sur un autre appareil. Une reconstruction ne remplace la copie qu’après la validation des textes téléchargés.

## Carte Mapbox avec un jeton local

Dans le menu en haut à droite, choisir **Cartographie Mapbox** ou utiliser le bouton en forme de carte au-dessus du bouton de vue mondiale. Créer un jeton public dédié sur https://console.mapbox.com/account/access-tokens/ avec les autorisations publiques par défaut. Pour la version GitHub Pages limiter les URL à `https://antoninbld.github.io`. Coller le jeton commençant par `pk.` dans Orbis puis choisir **Activer Mapbox**. Ne jamais déposer de jeton dans le code ou les commits.

Ce réglage est propre au navigateur et persiste dans le stockage local de cette origine, accessible aux autres pages de la même origine. Le même panneau permet d’effacer le jeton. L’activation de Mapbox nécessite une connexion et les chargements sont comptés sur le compte du propriétaire du jeton, selon https://www.mapbox.com/pricing . Le mode local reste utilisable sans jeton. Une restriction GitHub Pages ne permet pas l’utilisation de ce même jeton depuis file://.

Mapbox GL JS utilise le style Standard, la projection globe, des libellés français et les polygones de Mapbox Countries v1 (worldview US et all). Les entités dont le code ISO est absent du référentiel Orbis ne sont pas sélectionnables via ce fond. Le zoom atténue les aplats de couleur pour préserver les détails de la carte. La limite des polygones de pays peut différer du littoral détaillé. Les données commerciales sont fournies par Mapbox selon ses conditions. Le test `node check-map.mjs` après `npm run build:pages` utilise Chromium et une tuile synthétique locale, sans requête réelle au service. Définir CHROME si nécessaire.

## GitHub Pages

Pour une publication publique, dans Settings → Pages, choisir Deploy from a branch, main et /docs. Ne pas sélectionner la racine. GitHub Pages ne fournit pas le serveur privé. Les trois exemples font partie du site. Les fiches ajoutées ensuite restent dans la mémoire du navigateur (IndexedDB) et ne se synchronisent pas avec GitHub. Les autres sites publiés sur le même domaine peuvent partager cette origine. Éviter les informations confidentielles. Exporter le ZIP avant de changer de navigateur ou d’adresse.

Pour actualiser la version Pages après une modification, exécuter `npm ci` puis `npm run build:pages` et versionner docs/index.html. Le mode privé du Worker reste distinct.

## Premier essai sous Windows

Ouvrir Orbis.html avec Chrome ou Edge, depuis un dossier stable. Activer l’accélération graphique pour la Terre en 3D. Tout est intégré, y compris les exemples. Ctrl + K puis « Mexique » et Entrée ouvre le pays. Dans la deuxième fiche, déplier « Voir les lieux », activer « bataille », puis choisir Palo Alto. Échap remonte les niveaux de lecture.

La molette règle le zoom, le glisser fait tourner la Terre. Le bouton du bas ouvre les filtres par année. Le menu en haut à droite regroupe bibliothèque, quiz, favoris, historique local, anniversaires et sauvegarde. Les cartes des pays peu renseignés sont à compléter. Le globe représente les frontières contemporaines, avec les conventions de Natural Earth.

Le HTML local et le serveur de développement utilisent IndexedDB dans le navigateur. Les trois exemples font partie du jeu local initial. Le fichier HTML ne se réécrit pas. Les données peuvent disparaître si le navigateur est réinitialisé ou si le fichier change d’emplacement. Éviter les fenêtres privées et les éditions simultanées dans plusieurs onglets.

**Sauvegarde.** Menu → Exporter la bibliothèque. Conserver le ZIP en dehors du navigateur avant chaque changement de machine ou mise à jour. Pour restaurer, Menu → Importer → choisir le ZIP. Les collisions sont ignorées par défaut. Choisir Remplacer pour les fichiers souhaités. Les fiches absentes de l’archive restent en place. Ne charger que des archives de confiance, au maximum 24 Mo décompressés et 8 Mo par élément. Les images et PDF restent dans medias/ et ne sont pas supprimés avec une fiche.

## Personnaliser un pays

Sur le globe, sélectionner le pays puis cliquer sur le crayon à côté de son nom pour modifier ses repères. Survoler le bandeau et choisir **Modifier la couverture** pour importer un JPEG, PNG ou WebP de 8 Mo maximum ou choisir une image parmi les fiches du pays. Le curseur règle le cadrage vertical. **Enregistrer** applique les deux onglets. **Retirer la couverture** rétablit la carte sans supprimer le fichier image. La bibliothèque privée synchronise les présentations et les images avec GitHub. La version Pages les enregistre dans le navigateur.

## Créer sa première fiche

1. Dans **Bibliothèque**, choisir **Créer**. Depuis un pays, la création présélectionne ce pays.
2. Dans **Rédaction**, donner un titre à la fiche. Ajouter une description et une couverture si souhaité. Pour démarrer avec quatre sections modifiables, cliquer sur **Insérer un plan historique** avant de saisir le corps du texte.
3. Dans **Repères**, rechercher un ou plusieurs pays par leur nom. Sélectionner une suggestion ou appuyer sur Entrée. L’année suffit pour une date approximative. Les périodes, mots-clés et fiches liées sont facultatifs.
4. Dans **Rédaction**, ajouter des blocs et les déplacer avec les flèches. Le bouton **Markdown** affiche le texte source. Un bloc **Question** alimente le quiz.
5. Pour ajouter un point, ouvrir **Lieux**, choisir **Placer un lieu**, cliquer sur le globe puis nommer le repère.
6. Cliquer sur **Enregistrer** ou utiliser Ctrl + S. Pour corriger une fiche, ouvrir la fiche et choisir le crayon **Modifier**. Son identifiant reste stable après un changement de titre.

Sur GitHub Pages, sauvegarder régulièrement la bibliothèque avec le menu d’export. La synchronisation privée décrite plus bas nécessite un hébergement distinct.

## Sources et exécution

Le dossier extrait contient les sources. Ouvrir PowerShell dans ce dossier avec Node.js 24 et npm installés.

```powershell
npm ci
npm run dev
```

Ouvrir l’adresse locale indiquée. Pour produire soi-même le HTML autonome et lancer les vérifications, exécuter les commandes suivantes.

```powershell
npm run check
npm run lint
npm test
npm run build
Copy-Item dist/index.html Orbis.html
$env:CHROME = "C:\Program Files\Google\Chrome\Application\chrome.exe"
node browser.mjs
node smoke.mjs
```

Adapter CHROME au chemin de son navigateur Chromium. Le script browser écrit des captures dans le dossier temporaire. Le contrôle TypeScript concerne les modules TS, l’interface utilise JSX et JavaScript. Le fichier de production ouvert par HTTP attend le Worker privé. Pour la démonstration utiliser le double-clic local ou npm run dev.

## Connaissances

Utiliser templates/Orbis-Modele.md et templates/Prompt-ChatGPT.txt. Un identifiant stable par note, avec lettres minuscules ASCII, chiffres, tirets ou soulignement. Schéma 1, title et countries obligatoires avec id. Pays actuels en ISO alpha-2, plus XK pour le Kosovo, XS pour le Somaliland, XC pour Chypre du Nord et XG pour Siachen. Les dépendances australiennes identifiées AU sont regroupées. L’échelle 1:50 millions limite le pointage de petits territoires. La recherche par nom ou code complète le pointage.

Les dates sont entre guillemets, par exemple "1846", "1846-05", "1846-05-08", "-44". Pas d’année zéro. Sans end, seule l’année de début est retenue par le filtre. Les fiches non datées sont visibles sans filtre. Les périodes, tags et related sont des listes. Pour les quiz, écrire une ligne « > [!question]- Pourquoi ? » puis « > Réponse ». La frise de lecture reprend la liste de la section Déroulement.

- fiches/identifiant.md contient le texte avec en-tête YAML. Utiliser [[identifiant|titre]] pour un lien interne. Depuis Obsidian, conserver le nom correspondant à l’id et des liens relatifs vers ../medias/.
- medias/ contient photos JPG, PNG, WebP et PDF. Utiliser des noms simples sans sous-dossier. Les PDF sont proposés au téléchargement.
- geo/identifiant.geojson contient une FeatureCollection. Chaque feature contient geometry de type Point ou LineString, coordonnées [longitude, latitude] et properties comprenant type, label, id du pays, date, source et schema (booléen pour un tracé schématique). Types prévus bataille, mouvement (ordre du tracé), relation, route. La propriété camps à la racine associe les pays à 1 ou 2. Voir l’export de la fiche de guerre et exemples/route.geojson, tracé fictif hors index. Renommer ce dernier selon l’id avant import. Les tracés complexes doivent être découpés et densifiés.
- pays/MX.json contient les repères et le cadrage du pays (objet JSON de schéma 1). Les anciennes présentations sous forme de chaîne JSON restent lisibles. etat/favoris.json contient un tableau des identifiants. Historique et thème restent dans le navigateur.

## GitHub privé et Obsidian

Aucun compte distant n’est nécessaire pour l’essai. Pour préparer la synchronisation, créer deux dépôts privés avec branche main. Le dépôt orbis-app reçoit les sources sans node_modules, dist, secrets ou notes. Initialiser orbis-histoire avec un README puis le cloner séparément. N’y mettre que les données Orbis. Pour partir des exemples, extraire le ZIP exporté dans orbis-histoire. Le serveur lit uniquement les chemins prévus ci-dessus.

Ouvrir orbis-histoire comme coffre Obsidian autonome. Autre possibilité, le cloner dans un sous-dossier exclu du Git du coffre parent et des autres mécanismes de synchronisation. Ignorer .obsidian/ et .trash/. Avant de modifier puis après avoir terminé dans Obsidian, depuis le dépôt des fiches, utiliser GitHub Desktop ou les commandes suivantes.

```powershell
git pull --ff-only
# Après édition, vérifier le contenu
git status
git add -A
git diff --cached --stat
git commit -m "Mise à jour des fiches"
git push origin main
```

Si le pull ou le push échoue, garder les versions locales, comparer les changements distants et résoudre les conflits avant de pousser. Ne pas forcer. Le navigateur vérifie la révision au retour de focus. En cas de conflit, sauvegarder le ZIP proposé et réimporter sélectivement le brouillon. Une modification locale non poussée n’est pas visible sur le web.

## Mise en ligne privée facultative

Le Worker fourni est une intégration à valider sur comptes réels. Ne pas utiliser GitHub Pages pour exposer les notes. Ne pas joindre le dépôt des notes à la compilation. Prévoir un jeton GitHub restreint au dépôt orbis-histoire, autorisation Contents en lecture et écriture. Aucun secret dans le code ou les variables VITE_.

1. Installer Wrangler avec npm, puis se connecter avec `npx wrangler login`. Vérifier le nom du Worker dans wrangler.toml. Lancer `npm run build` puis, uniquement si la mise en ligne est décidée, `npx wrangler deploy`. Sans secrets configurés, le Worker refuse l’accès. Garder run_worker_first actif.
2. Dans Cloudflare, protéger le Worker entier par Access, y compris /api. Restreindre la politique à une adresse électronique unique. Désactiver les prévisualisations et toute URL de contournement. Relever l’URL d’émetteur Access sans barre finale et l’audience de l’application.
3. Définir les cinq secrets côté Worker via le tableau de bord ou `npx wrangler secret put NOM`. ISSUER contient l’URL https://nom.cloudflareaccess.com, AUD l’audience Access, EMAIL l’adresse autorisée, REPO la valeur propriétaire/orbis-histoire et TOKEN le jeton limité. Les tests de signature en local ne remplacent pas une validation du domaine.
4. Vérifier en navigation privée le refus sans session et avec une autre adresse. Vérifier ensuite avec le bon compte la lecture, la création, le commit dans main, la synchronisation Obsidian puis la gestion d’une modification concurrente. Tester d’abord sur un jeu de données jetable. Pour des déploiements ultérieurs, connecter seulement orbis-app à Workers Builds avec npm run build et npx wrangler deploy.
5. Contrôler les plafonds du forfait avant déploiement, notamment taille des ressources statiques, minutes de build, requêtes, mémoire, durée CPU, sous-requêtes par invocation et limites API GitHub. À chaque révision modifiée, Orbis compare les identifiants Git des fichiers et récupère les textes modifiés par lots de 16. Les médias absents de la copie locale sont vérifiés dans l’arbre Git de la révision affichée et chargés à la demande. Aucune garantie de gratuité à toute échelle.

## Crédits

Natural Earth, données du domaine public sur https://www.naturalearthdata.com/ . Raster NE2_50M_SR_W, pays et villes 50m, couleurs et relief adaptés. Pour les régénérer, lancer `python -m pip install pyshp Pillow numpy` puis `python atlas.py` depuis la racine. Les fichiers sont déjà intégrés. Illustrations anciennes du domaine public redimensionnées, disponibles sur Wikimedia Commons.

- [Carl Nebel, entrée de Scott à Mexico](https://commons.wikimedia.org/wiki/File:Nebel_Mexican_War_12_Scott_in_Mexico_City_(cropped).jpg)
- [Robert Jenkins Onderdonk, The Fall of the Alamo](https://commons.wikimedia.org/wiki/File:FalloftheAlamo.jpg)
- [Carte de 1847](https://commons.wikimedia.org/wiki/File:Map_of_Mexico_1847.jpg)

Polices Inter et Source Serif 4, SIL Open Font License. Composants et bibliothèques selon leurs licences npm. Le cahier des charges original est dans SPEC.md. Les illustrations historiques remplacent les photographies dans les deux portraits d’exemple. Les autres pays disposent d’un cadrage de la carte. Ni IA, ni évolution des frontières ne sont activées.
