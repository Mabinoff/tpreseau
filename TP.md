# TP fil rouge — Infra hybride

**TP noté** (infra + soutenance). Barème : `[bareme.md](./bareme.md)`.

## Mise en situation

Vous intégrez l’équipe **Ops / plateforme** de **DodoSzenberg Industries**, une PME industrielle fictive.

L’équipe de développement (lead : **Doriane Szenberg**) a livré une petite application interne, **MémoAtelier** : un carnet de notes partagé pour les chefs d’atelier (consignes, alertes, suivis). Le code applicatif est **prêt** ; il n’est **pas** destiné au grand public, uniquement aux usages internes… avec une contrainte importante.

**Décision d’architecture (comité IT, validée par la DSI *fictif* Eva Salsik) :**

- Le **front** sera hébergé **en conteneurs Docker** sur un **serveur dédié** interne (dans ce TP : votre machine = ce serveur), derrière un **reverse proxy**.
- L’**API** et la **base de données** doivent rester **en cloud** : une **autre application** (mobile terrain, gérée par un prestataire externe — *JulSolere Apps*) consommera la **même API**. Vous ne gérez pas cette appli ; vous devez donc exposer une API cloud stable, documentée par les endpoints fournis.
- Conséquence : front « on-prem / dédié », API + BDD « cloud », le tout formant un seul système.

**Votre mission :** assurer le **déploiement**, la **sécurité** et la **continuité de service** de MémoAtelier. Concrètement, cela implique de mettre en place l’hébergement du front, le déploiement cloud de l’API et de la BDD, une **chaîne CI/CD** avec des **contrôles de sécurité**, et du **monitoring** — pour détecter les incidents avant que l’atelier ne les voie.

Le code ci-dessous est ce que Doriane vous a remis. L’infra, c’est **vous**.

---

## Ce qui est fourni


| Élément                   | Chemin                |
| ------------------------- | --------------------- |
| Front du site             | `front/public/`       |
| API du site               | `api/`                |
| Schéma de base de données | `supabase/schema.sql` |
| Seed de la base           | `supabase/seed.sql`   |


C’est tout. Pas de Docker Compose tout prêt, pas de workflow CI, pas de stack monitoring fournie.

---

## Ce que vous devez avoir mis en place


| Brique         | Contrainte                                                           | Liberté                                                          |
| -------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------- |
| **Front**      | Tourne **en local**, en **conteneur**, derrière un **reverse proxy** | Image, Compose, ports… à vous                                    |
| **API**        | Déployée **en cloud** (serverless ou équivalent gratuit)             | Vercel, autre PaaS/serverless gratuit…                           |
| **BDD**        | Hébergée **en cloud**                                                | Supabase ou autre Postgres / BaaS gratuit                        |
| **CI/CD**      | Pipeline automatisé avec **au moins un scan de sécurité**            | GitHub Actions, autre CI ; scan en cloud **ou** en job conteneur |
| **Monitoring** | Observable (métriques et/ou logs)                                    | Stack en **conteneurs** locaux **ou** service **cloud** gratuit  |


Schéma cible (exemple) :

```text
Navigateur ──► reverse proxy local ──► front (conteneur)
                     │
                     └──► API (cloud) ──► BDD (cloud)

CI/CD ──► tests + scan(s) sécu (+ deploy API)
Monitoring ──► front / API / infra (cloud ou conteneurs)
```

---

## Indications (pas une recette pas à pas)

### Base de données (cloud)

- Créez un projet gratuit, appliquez `schema.sql` puis `seed.sql`.
- Récupérez l’URL et la clé d’API **anon** (ou équivalent) pour l’API.
- Ne committez **jamais** les secrets.

### API (cloud)

- Le code dans `api/` parle à Supabase via `SUPABASE_URL` et `SUPABASE_ANON_KEY` (voir `api/.env.example`).
- Déployez ce dossier sur une plateforme serverless / PaaS gratuite.
- Endpoints attendus : `GET /api/health`, `GET|POST /api/notes`.
- Branchez les variables d’environnement **sur la plateforme**, pas dans Git.

### Front (local + conteneur + reverse proxy)

- Conteneurisez `front/public/` (Dockerfile + éventuellement Compose : à écrire).
- Placez un **reverse proxy** (ex. Nginx) devant le conteneur front.
- Le front appelle l’API cloud : renseignez `window.FIL_ROUGE_API_BASE` dans `front/public/config.js` (ou injectez l’URL au build).
- Critère de succès : depuis le navigateur via le reverse proxy, lister / ajouter une note qui apparaît en BDD.

### CI/CD + scans

- Écrivez **vous-mêmes** le pipeline (ex. `.github/workflows/…`).
- Au minimum : tests utiles sur `api/` **et** un scan sécu (secrets, dépendances, image Docker, SAST… — cloud ou conteneur).
- Enchaînez idéalement un **déploiement** de l’API si le pipeline est vert.
- Secrets de deploy uniquement dans le coffre de la CI.

### Monitoring

- Choisissez une approche **conteneur** (Prometheus/Grafana, etc.) **ou** **cloud** (ex. logs/métriques de la plateforme, Uptime, …).
- Vous devez pouvoir **montrer** pendant la soutenance qu’une métrique ou un log reflète l’activité du système (ex. trafic front, santé API, erreurs).


