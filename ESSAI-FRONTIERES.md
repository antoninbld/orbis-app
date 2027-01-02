# Essai des frontières historiques

Sur le Worker privé avec Mapbox, ouvrir **Toutes les périodes** et choisir une des vingt dates de 1000 à 1994. Utiliser les flèches pour comparer les cartes au même endroit. Le filtre des fiches reste indépendant de la date de la carte. Le bouton **Monde actuel** enlève les couches et libère les données historiques. Chaque nouvelle ouverture commence sur le globe contemporain.

Dans **Cartographie Mapbox**, **Masquer l’essai des frontières historiques** rétablit l’interface de la frise sans les dates historiques sur ce navigateur. Ce choix ne modifie ni les fiches ni leur cache. Pour retirer les améliorations A, C et D, annuler leur commit avec git revert. Pour retirer aussi la première version, annuler ensuite 1c8b34aeda34ff05ddb72c531b18c63e29e0b12e. Le point de comparaison est la branche sauvegarde/avant-frontieres-historiques, révision 4802bb1e2c661d538937983c4b96fc564a64320d. Conserver les changements ultérieurs.

## Accès depuis une fiche

Le bouton « Voir le monde à cette époque » propose la carte la plus proche du milieu de la période. À égalité, la plus ancienne est retenue. Le décalage est indiqué par rapport au début ou à la fin de la fiche si la carte sort de la période. Les fiches sans date ou entièrement hors de 1000–1994 ne proposent pas de carte. L’ouverture de la fiche seule ne déclenche aucun téléchargement historique. Les quinze nouveaux millésimes se chargent individuellement.

## Ce que montre la carte

Les vingt cartes proviennent de Historical Basemaps. La notice, la licence et le générateur se trouvent dans public/epochs. Les limites sont approximatives et les toponymes partiellement traduits. Les tracés et les noms peuvent être anachroniques, surtout dans les territoires coloniaux. Le relief et les infrastructures du fond restent contemporains. Les zones non documentées restent sans délimitation propre. Dans les cinq cartes initiales, les tracés identiques sont mutualisés sur des intervalles de millésimes observés. Aucune frontière intermédiaire n’est interpolée.

Les fiches sont toujours indexées par pays actuels. Le survol compare le territoire historique au pays actuel et le clic ouvre le pays actuel. En Progression, chaque point de référence national est rattaché au premier territoire historique qui le contient. Une fiche est comptée une seule fois par polygone. Un point sans correspondance ne colore aucun territoire. Ce rapprochement géographique ne prouve aucune souveraineté. En Connaissances les marqueurs gardent leurs coordonnées actuelles.

## Vérification

Après npm run build, lancer CHROME=/chemin/vers/chromium node epoch-test.mjs. Le test utilise Mapbox GL JS avec un style et des tuiles simulés. Il vérifie les téléchargements, les millésimes, la caméra, le retour au présent, une panne et le masquage de l’essai. Vérifier également le rendu sur le style Standard réel et la machine cible.
