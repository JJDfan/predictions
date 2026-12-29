# Suivi Jutge Dredd : passation

## But
Répertorier les annonces sportives publiques du compte X @JoelJutgeDredd, vérifier les faits et suivre les échéances.
Site statique interactif, sans PHP, sans Node, sans code côté serveur. En ligne sur GitHub Pages : https://jjdfan.github.io/predictions/ Le Raspberry Pi reste possible.

## Fichiers
- `site/index.html`, `site/style.css`, `site/app.js` : la page, sans dépendance ni étape de build.
- `site/annonces.json` : toutes les données.
- `deploy/` : nginx en lecture seule derrière Traefik. Jamais testé : domaine, chemins et réseau à adapter.
- `.github/workflows/pages.yml` : publie `site/` sur GitHub Pages à chaque envoi sur `main`. Pas de filtre `paths` : un amend envoyé en force ne déclenchait pas la publication.
- `README.md` : installation et mise à jour.

Lancer en local : `python3 -m http.server 8000 --bind 127.0.0.1 -d site`
(le site ne marche pas en ouvrant le fichier directement, à cause du `fetch`).

## Format d'une annonce
- `id` stable, `titre`, `sport`, `type`, `url`, `origine`, `constat`, `sources` : `[["Nom", "https://..."]]`
- `verdict` : realise, partiel, exact, faux, attente, averifier, inverifiable, humour (plaisanterie probable)
- `annonce`, `evenement`, `echeance` : AAAA, AAAA-MM, AAAA-MM-JJ ou null

## Règles
- `annonce` ne reçoit une date que si un tweet daté la prouve. Sinon null.
- La date d'un tweet se calcule depuis son numéro : `(id >> 22) + 1288834974657` ms.
- Un fait ne compte comme anticipé que si le tweet le précède.
- Chaque constat s'appuie sur une source ouverte et lue. Dire ce qui n'a pas été trouvé.
- S'en tenir à ses positions sur le sport : rien sur son identité ou sa vie privée, y compris dans l'adresse des sources (anciens pseudos).
- Le dépôt est destiné à être public : ne rien y écrire de privé, commits compris (adresse e-mail masquée de GitHub).
- Garder la CSP stricte, dans `site/index.html` (GitHub Pages) et `deploy/nginx.conf` : pas de script en ligne ni de ressource externe.
- Échapper toute valeur venue du JSON avant de l'insérer dans la page (`esc`).

## État au 29/12/2026
13 entrées : 1 réalisée, 2 en partie, 2 exactes, 0 démentie, 7 en attente, 0 à vérifier, 0 invérifiable, 1 humour.
Toutes les entrées ont un tweet daté.
Recherche des tweets d'origine terminée sur X, connecté. Aller lentement, dans un seul onglet : trois onglets à la fois ont provoqué une page « Une erreur s'est produite ».

## À faire
1. Répertorier de nouvelles annonces : `from:JoelJutgeDredd -filter:replies`, seulement survolé (16/12/2026). Pistes vues : tournoi des Lions britanniques et irlandais, qualifications mondiales du Mondial de rugby, matchs du Mondial 2031 à Montréal, Mondial de rugby 2035 en Espagne.
2. Retrouver le tweet du visuel de la bannière (tournoi des Amériques, deux poules, Final 4).
3. Revoir : UEFA (avril 2027), propositions de réforme de l'UCI (mi-2027), vote EPCR (2027), villes du Mondial de rugby 2031 (début 2028).
