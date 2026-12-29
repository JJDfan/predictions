# Suivi Jutge Dredd

- `site/` : le site complet. Aucun service externe, aucun code côté serveur.
- `site/annonces.json` : toutes les données.
- `deploy/` : conteneur nginx en lecture seule, sans port publié, derrière Traefik.

## Publier sur GitHub Pages
1. Créer un dépôt GitHub public et y envoyer la branche `main`.
2. Dans le dépôt : Settings > Pages > Source : « GitHub Actions ».
3. Onglet Actions : lancer « Publier le site » si le premier envoi a eu lieu avant ce réglage.

Seul `site/` est mis en ligne, mais tout le dépôt est lisible. Chaque envoi sur `main` republie la page.

## Installer sur un Raspberry Pi (autre possibilité)
1. Copier le dossier dans `/srv/suivi` sur le Raspberry Pi (64 bits conseillé).
2. Adapter le domaine et le réseau Traefik dans `deploy/docker-compose.yml`.
3. Créer la stack dans Portainer avec ce fichier, ou lancer `docker compose up -d` dans `deploy/`.

Essai sans Docker : `python3 -m http.server 8000 --bind 127.0.0.1 -d site`

## Mettre à jour
Ajouter ou modifier dans la page, « Copier le JSON », puis remplacer `site/annonces.json`. Pas de redémarrage.
Ensuite, « Abandonner mes brouillons » : les brouillons priment sur le fichier en ligne.
Les visiteurs ne peuvent rien changer sur le serveur : leurs ajouts restent dans leur navigateur.
