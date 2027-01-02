# Essai des frontières historiques

Sur le Worker privé avec Mapbox, ouvrir **Toutes les périodes** et choisir 1800, 1815, 1914, 1945 ou 1960. Utiliser les flèches pour comparer les cartes au même endroit. Le filtre des fiches reste indépendant de la date de la carte. Le bouton **Monde actuel** enlève les couches et libère les données historiques. Chaque nouvelle ouverture commence sur le globe contemporain.

Dans **Cartographie Mapbox**, **Masquer l’essai des frontières historiques** rétablit l’interface de la frise sans les dates historiques sur ce navigateur. Ce choix ne modifie ni les fiches ni leur cache. Pour retirer l’essai du code, annuler le seul commit de l’essai avec git revert, puis publier le résultat sur main. Le point de comparaison est la branche sauvegarde/avant-frontieres-historiques, révision 4802bb1e2c661d538937983c4b96fc564a64320d. Conserver les changements ultérieurs.

## Ce que montre la carte

Les cinq cartes proviennent de Historical Basemaps. La notice, la licence et le générateur se trouvent dans public/epochs. Les limites sont approximatives et les toponymes partiellement traduits. Les tracés et les noms peuvent être anachroniques, surtout dans les territoires coloniaux. Le relief et les infrastructures du fond restent contemporains. Les zones non documentées restent sans délimitation propre. Les tracés identiques sont mutualisés sur des intervalles de millésimes observés. Aucune frontière intermédiaire n’est interpolée.

Les fiches sont toujours indexées par pays actuels. Le survol compare le territoire historique au pays actuel et le clic ouvre le pays actuel. En Progression, chaque point de référence national est rattaché au premier territoire historique qui le contient. Une fiche est comptée une seule fois par polygone. Un point sans correspondance ne colore aucun territoire. Ce rapprochement géographique ne prouve aucune souveraineté. En Connaissances les marqueurs gardent leurs coordonnées actuelles.

## Vérification

Après npm run build, lancer CHROME=/chemin/vers/chromium node epoch-test.mjs. Le test utilise Mapbox GL JS avec un style et des tuiles simulés. Il vérifie les téléchargements, les millésimes, la caméra, le retour au présent, une panne et le masquage de l’essai. Vérifier également le rendu sur le style Standard réel et la machine cible.
