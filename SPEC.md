# Orbis — Prompt maître pour Codex

Tu es responsable du design produit, du développement full-stack et de la qualité cartographique d’Orbis. Travaille dans le dépôt GitHub connecté. Livre une application fonctionnelle, en français, pour ordinateur, destinée à une seule personne. Le sujet est exclusivement l’histoire.

## Mission et expérience de référence

Je lis un roman sur le Texas. J’ouvre Orbis, je fais pivoter la Terre, je survole le Mexique et je vois son nom et le nombre de fiches. Je clique. La Terre se déplace doucement vers la gauche. À droite, je découvre le pays et ses cartes illustrées. J’ouvre « La guerre américano-mexicaine ». Les États-Unis et le Mexique s’éclairent ensemble. Je peux suivre un lieu du récit, agrandir le texte, ouvrir une carte historique et revenir exactement à ma position de lecture. En passant par les États-Unis, je retrouve la même fiche et mes modifications. Ce parcours est le premier test de réussite.

Inspecte d’abord le dépôt, ses instructions et ses scripts. Préserve l’existant. Écris un plan bref dans le dépôt puis implémente-le sans attendre une validation intermédiaire. Si le dépôt est vide, initialise-le. Livre du code exécuté et testé. Continue jusqu’à couvrir tous les lots ci-dessous. Si un service externe manque, fais fonctionner le parcours complet en local et précise les vérifications distantes restantes. Ne publie rien et ne crée aucun service payant de ta propre initiative.

## Direction artistique

Combine la précision des interactions d’Apple, la sobriété de Linear et la qualité éditoriale de National Geographic. Crée une identité originale. La Terre et les images historiques portent l’essentiel du visuel.

- À 1440 × 900, plein écran utile, globe centré occupant environ 78 % de la hauteur. Pas de page marketing ni de tableau de bord au démarrage. Premier cadrage sur l’Atlantique, Europe et Amériques visibles autant que possible. Aucun mouvement automatique au repos.
- En haut à gauche, signature typographique Orbis. Au centre, recherche compacte (Ctrl/Cmd + K). À droite, bibliothèque, thème et plein écran. Range favoris, historique, quiz, découverte et import dans une navigation secondaire accessible. En bas à droite, vue mondiale et zoom. En bas, frise repliable. Masque les commandes secondaires pendant la lecture immersive.
- Fond spatial bleu noir avec quelques étoiles petites et fixes. Atmosphère fine. Thème sombre par défaut (#090F19, surfaces #141D29, texte #F2F4F6). Thème clair ivoire (#F7F5EF, texte #172332), en conservant l’espace derrière le globe. Accent cuivre clair en sombre, bronze foncé en clair. Vérifie le contraste. Mémorise le thème.
- Typographie sans sérif pour les commandes, sérif éditoriale pour les titres et la lecture, par exemple Inter et Source Serif 4 hébergées localement. Icônes cohérentes, filets fins, transparence légère sur les commandes, surfaces opaques pour lire. Évite les reflets excessifs et les dégradés décoratifs.
- Animation coordonnée de caméra et panneau en 500 à 800 ms, transitions courtes pour les boutons. Interruption possible à tout instant. Respecte la réduction des animations. Navigation clavier, focus visible, infobulles, Échap pour remonter d’un niveau. Teste aussi 1280 × 720 et 1920 × 1080.

## Globe et sélection

Utilise une véritable sphère WebGL avec texture physique naturelle, relief ombré, océans profonds et frontières contemporaines fines. Privilégie React, TypeScript strict, Vite et Three.js avec React Three Fiber, ou une pile déjà présente qui assure la même qualité. Choisis des données redistribuables, par exemple Natural Earth pour le relief, les pays et les villes. Fournis les ressources nécessaires, leurs licences, leurs crédits et une commande reproductible de préparation. Aucun jeton cartographique payant. Vérifie la concordance entre texture, polygones, pointage et marqueurs.

- Rotation libre à la souris avec inertie amortie, zoom progressif à la molette, survol avec contour et libellé français. Distingue glissement et clic. Ne sélectionne jamais à travers la Terre. Gère îles, trous, multipolygones, antiméridien et territoires éloignés. Prévois une sélection par recherche pour les petits États.
- Affiche d’abord les grands pays, puis les autres, les capitales et les villes selon le zoom. Évite chevauchement, scintillement et textes au dos du globe. La vue mondiale réinitialise la caméra. Le plein écran utilise l’API du navigateur.
- À chaque ouverture, Exploration conserve la carte naturelle, sans coloration au survol. Progression colore les pays sur 16 paliers de 1 à 200 fiches et plus, avec légende. Le survol souligne les pays documentés sans modifier leur teinte et colore en turquoise les pays sans fiche sur la période. Connaissances affiche des cercles lumineux de taille et de couleur graduées qui disparaissent au fort zoom. Le changement de mode se fait en fondu sans modifier la caméra. Le survol indique le nombre exact de fiches distinctes après filtrage temporel.
- Au clic, cadre le territoire principal dans l’espace libre à gauche, sans déformer la sphère. Le panneau occupe environ 40 % de la largeur. Conserve orientation, zoom, filtres et défilement dans l’historique de navigation.
- Règle essentielle : toute exploration géographique part du pays actuel. Une recherche de lieu ou une fiche ouverte depuis la bibliothèque sélectionne d’abord le pays contemporain de rattachement. Affiche ses contours et son nom avant de révéler le lieu précis. Ne zoome sur la bataille ou la ville qu’à la demande. Pour un événement multinational, montre tous les pays concernés et propose « Voir les lieux ». Conserve le pays d’entrée lorsqu’il est connu.
- Dans une fiche, superpose au choix lignes de relation, aplats par alliance, flèches de déplacements militaires, marqueurs de batailles et tracés commerciaux ou d’exploration. Affiche légende, libellés, dates et sources. Distingue les liaisons schématiques des trajets documentés. Ne déduis aucun mouvement réel des centres de pays. Masque les couches absentes. Restaure le mode du globe à la fermeture. Mentionne « Frontières actuelles » sans ambiguïté.

## Pays et lecture

En tête du panneau pays, photo créditée, drapeau, nom français, continent, capitale, nombre de fiches et de périodes distinctes. Population avec année, superficie en km², langues, court résumé historique et sources dans une section compacte. Utilise des données locales documentées. En cas de manque, affiche une couverture cartographique et omets les champs inconnus. Prévois une commande pour compléter les données éditoriales. Un pays vide reste accessible avec « Ajouter une fiche » et « Importer ».

Affiche des repères historiques chronologiques tirés des fiches, puis des cartes illustrées avec dates, titre, description courte et favori. Un repère ouvre sa carte. Distingue le total du pays et le nombre filtré. Évite les doublons.

La fiche s’ouvre dans le même panneau, extensible en fenêtre centrée sur fond atténué puis en lecture plein écran. Largeur de lecture de 65 à 75 caractères, sommaire pour les textes longs, retour avec position préservée. Rends le texte enrichi, citations, images légendées, photographies, cartes historiques agrandissables, PDF privés avec lien de secours, liens externes et internes, anecdotes, frises, notes personnelles et bibliographie. Les sections sont facultatives, réordonnables et renommables. Ne montre aucun bloc vide.

## Bibliothèque et apprentissage

- Recherche universelle au clavier, insensible à la casse et aux accents, par pays, lieu, personne, date, titre et contenu. Résultats groupés avec contexte. Propose un accès textuel si WebGL est indisponible.
- Frise mondiale rétractable avec curseurs et saisie directe pour année, décennie, siècle ou intervalle personnalisé. Filtre par chevauchement inclusif, y compris les événements commencés avant la sélection. Gère les années avant notre ère sans année zéro, les dates partielles et les fiches non datées. Actualise globe, compteurs, cartes et bibliothèque ensemble. Offre une réinitialisation évidente.
- Bibliothèque indépendante du globe, tri chronologique ou alphabétique, favoris, historique effaçable et découverte aléatoire sur la sélection courante. « Ce jour dans l’histoire » compare jour et mois locaux aux dates complètes des fiches et jalons, sans transformer une année seule en 1er janvier.
- Quiz sans IA. Utilise les blocs de rappel des fiches, cache la réponse, puis propose une autoévaluation et un bilan avec retour aux fiches. Explique comment ajouter une question si aucune n’est disponible. Conserve historique de lecture et préférences localement, favoris synchronisés séparément.

## Contrat de données et édition

Le contenu de référence est en Markdown UTF-8 avec en-tête YAML compatible avec Obsidian. Crée un modèle réutilisable dans templates/ hors index. Si Orbis-Modele.md est fourni, reprends-le. Sinon utilise ce contrat minimal.

```markdown
---
schema: 1
id: guerre-americano-mexicaine-1846
title: "La guerre américano-mexicaine"
start: "1846"
end: "1848"
countries: [MX, US]
periods: ["XIXe siècle"]
tags: [guerre, expansion-territoriale]
summary: "Comment un conflit frontalier a-t-il redessiné la carte de l’Amérique du Nord ?"
cover: ""
related: []
---

## En bref
## Contexte historique
## Protagonistes
## Causes
## Déroulement
## Conséquences
## Anecdotes à retenir
## Chiffres clés
## Pour aller plus loin
## Fiches associées
## Questions de rappel
## Notes personnelles
## Sources
```

- Une fiche par fichier fiches/<id>.md. Identifiant stable unique, titre et au moins un pays contemporain ISO alpha-2 obligatoires. Dates sous forme de chaînes année, année-mois ou année-mois-jour. Une date de début seule désigne la période indiquée. Documente la représentation des années négatives. Établis une table de correspondance explicite pour les exceptions cartographiques.
- Médias relatifs dans medias/, données pays dans pays/, favoris dans etat/. Accepte les liens Markdown relatifs et [[id|libellé]], les intégrations Obsidian usuelles et les encadrés [!tip] et [!question]- avec réponse dans la suite de la citation. Transforme les puces « date — texte » du déroulement en frise. Préserve les métadonnées inconnues, liens et blocs non interprétés lors des modifications.
- Géographie détaillée facultative dans geo/<id>.geojson, coordonnées longitude puis latitude, propriétés documentées pour type, pays de rattachement, camp, date, source, libellé, direction et caractère schématique. Fournis des exemples valides pour chaque couche et un moyen d’importer ces données. Le Markdown reste lisible seul.
- Création depuis un pays prérempli ou la bibliothèque, édition avec formulaire de métadonnées, barre de formatage Markdown et aperçu fidèle, ajout de médias, duplication avec nouvel identifiant, suppression confirmée signalant les liens entrants, favoris. Préserve les médias partagés. Avertis avant de perdre un brouillon.
- Import multiple de fichiers .md produits par ChatGPT ou Obsidian et d’archives ZIP. Prévisualisation, validation par fichier, erreurs actionnables, détection des collisions par id, choix explicite entre ignorer, remplacer ou dupliquer. Aucun écrasement silencieux. Export individuel .md ou ZIP avec dépendances, export ZIP complet réimportable avec médias, géographie et favoris. Fournis un court prompt ChatGPT pour produire des fiches conformes, sourcées et sans références inventées.

## Accès privé, GitHub et Obsidian

Propose deux dépôts GitHub privés distincts, orbis-app pour le code et orbis-histoire pour les seules connaissances d’Orbis. Ne transfère aucun autre contenu de mon coffre. Le second dépôt peut être cloné dans un sous-dossier dédié du coffre Obsidian, ou ouvert comme coffre autonome. Si le coffre parent utilise déjà Git, documente la configuration pour éviter une double synchronisation. Explique sous Windows comment récupérer les changements avant édition, valider et pousser après édition avec Git ou un outil compatible. N’annonce aucune synchronisation instantanée des fichiers locaux sans client actif.

- Prévois un déploiement depuis GitHub vers Cloudflare Workers avec ressources statiques et API de même origine, protégé par Cloudflare Access pour une seule adresse autorisée. Vise les offres gratuites et documente les quotas à vérifier. Pas de GitHub Pages public. Protège aussi les prévisualisations ou désactive-les.
- Vérifie côté serveur le jeton Access signé, l’émetteur, l’audience, l’expiration et l’identité autorisée avant toute lecture ou écriture privée. Refuse par défaut si configuration absente. Aucun secret GitHub dans le navigateur, le dépôt, les journaux ou les variables publiques. Identifiant d’accès GitHub limité au contenu du dépôt dédié, stocké en secret serveur. Aucun contenu personnel dans la compilation publique, les caches partagés ou les jeux de démonstration.
- Limite l’API aux chemins et formats autorisés. Contrôle origine des écritures, taille des fichiers et extraction ZIP. Neutralise HTML actif, scripts et URL dangereuses. Sers les médias privés après authentification. Sépare strictement démonstration et production.
- Utilise un adaptateur GitHub côté serveur. Charge un index dérivé, actualisable à partir de la révision Git, sans requête GitHub à chaque survol. Au retour dans l’application et sur actualisation, vérifie les changements distants. Enregistre une modification avec contrôle de la version lue. En cas de conflit, garde le brouillon, affiche les deux versions et propose une résolution. Regroupe les changements liés en un commit cohérent. Affiche clairement « Enregistré », « En attente » ou « Conflit ».
- Crée un adaptateur local persistant pour travailler sans secrets, avec données de démonstration isolées. Interdis tout contournement d’authentification de développement en production. Fournis .env.example sans valeur réelle et un guide de mise en service détaillé. N’active jamais une option payante implicitement.

## Ordre de réalisation

1. Livre une tranche complète en local, du globe physique à la lecture et au retour. Prépare des exemples courts en français sur la révolution texane, la guerre américano-mexicaine et le traité de Guadalupe Hidalgo, avec sources vérifiées, images autorisées et crédits. Les données de test fictives doivent rester clairement isolées. Vérifie le rendu visuel avant d’ajouter les outils.
2. Implémente le modèle Markdown, l’édition, la persistance, les médias, l’import et l’export, puis le stockage GitHub et les contrôles d’accès.
3. Ajoute la frise, la recherche, la progression, les couches géographiques, les favoris, l’historique, la découverte, le quiz et les anniversaires. Termine tous les lots. Réserve à une évolution ultérieure la génération par IA et les frontières historiques dynamiques. Pas de panneaux factices ou de boutons sans action.

## Vérification et livraison

Exécute le contrôle de types, le lint, les tests unitaires, la compilation de production et les parcours navigateur automatisés. Inspecte les captures des deux thèmes sur les trois tailles d’écran. Corrige les défauts observés. Évite de recharger les textures à chaque interaction, limite la densité de pixels, suspends les rendus inutiles et mesure les performances sur l’environnement disponible.

Critères de recette à automatiser autant que possible :

- Une rotation ne déclenche aucun clic. Le Mexique reste visible à gauche du panneau. Un retour depuis une fiche restaure le cadrage. Une île, un petit État et un pays traversant l’antiméridien restent accessibles.
- La fiche 1846–1848 est présente au Mexique et aux États-Unis, unique dans la bibliothèque. Le filtre 1847 la retient, 1850 l’exclut. Les compteurs et la légende suivent. Un lieu précis apparaît après le pays. Le changement de thème ne réinitialise rien.
- Importer deux fichiers valides et un invalide, corriger l’erreur, traiter un doublon, éditer, recharger, exporter puis réimporter sans perte de liens, accents, images, PDF ou métadonnées. Tester aussi le quiz et les dates partielles.
- Simuler une modification concurrente depuis Obsidian. Vérifier la préservation des deux versions. Vérifier le refus d’accès anonyme aux notes et médias et le rejet d’une identité différente. Distinguer les tests simulés des vérifications réelles.
- Fournir README en français, commandes exactes d’installation, démarrage, tests et déploiement, schémas de données, modèle, exemples, crédits et guide de sauvegarde/restauration. Terminer par un bilan des fonctionnalités réellement testées, des limites, des captures disponibles et des seules actions externes nécessaires à la mise en ligne privée.
