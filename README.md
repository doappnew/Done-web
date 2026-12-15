# DONE WEB — site vitrine & plateforme de prospects

*Your Vision. Our Digital Expertise.* — Next.js 16 · TypeScript · Tailwind CSS 4 · PostgreSQL · FR/EN

## Démarrage local
```bash
npm install
cp .env.example .env.local      # puis renseigner DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD…
npm run dev                     # http://localhost:3000  → redirige vers /fr ou /en
```
Au premier lancement, les tables sont créées automatiquement, les 6 prestations et 3 projets sont semés, et le compte
administrateur est créé depuis `ADMIN_EMAIL` / `ADMIN_PASSWORD` (12 caractères minimum). Administration : `/admin`.

Régénérer logos, illustrations, favicons et visuel social : `npm run assets`.

## Structure
- `src/app/(site)/[lang]/…` pages publiques bilingues (URLs : `/fr/realisations`, `/en/portfolio`, `/fr/devis`, `/en/quote`…)
- `src/proxy.ts` routage de langue + URLs localisées (aucun cookie)
- `src/app/admin/…` administration · `src/app/api/…` API (devis, contact, admin)
- `src/lib/dictionaries/{fr,en}.ts` tous les textes · `src/lib/db.ts` schéma + amorçage
- `scripts/assets/…` sources des logos et illustrations (SVG générés)

## Déploiement
1. **Base PostgreSQL** (Render, Supabase, Neon…) → `DATABASE_URL`, et `DATABASE_SSL=true` si exigé.
2. **Variables d'environnement** (voir `.env.example`) : `SITE_URL` (https, sans slash final), `ADMIN_EMAIL`, `ADMIN_PASSWORD`,
   `IP_HASH_SALT` (chaîne aléatoire longue), SMTP (`SMTP_HOST/PORT/USER/PASSWORD`, `MAIL_FROM`, `NOTIFY_EMAIL`).
3. **Build / démarrage** : `npm ci && npm run build` puis `npm start` (Node 20+). Sur Render : Web Service, build `npm ci && npm run build`, start `npm start`.
4. **HTTPS obligatoire** : fourni par l'hébergeur ; HSTS est envoyé par l'application. Derrière un proxy, celui-ci doit transmettre `X-Forwarded-For` et `X-Forwarded-Host`.
5. Après la première connexion : renseignez e-mail, WhatsApp, réseaux et horaires dans **Coordonnées & réglages** ; vérifiez le statut réel et l'adresse de chaque projet dans **Réalisations**.
6. Search Console (facultatif) : soumettez `https://votre-domaine/sitemap.xml`.

### E-mails
Sans SMTP, les notifications/accusés sont enregistrés (table `outbox`) mais **non envoyés** ; le tableau de bord l'indique. Tout fournisseur SMTP convient.

### Anti-spam
Champ piège, délai minimal de remplissage, limitation de débit en base (5 devis/heure/IP), validation serveur. Option : Cloudflare Turnstile
(`NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY`).

### Sauvegardes
Tout (demandes, pièces jointes, images) est dans PostgreSQL : `DATABASE_URL=… ./scripts/backup.sh` (à planifier) et activez les sauvegardes
automatiques de votre fournisseur. Mot de passe perdu : `ADMIN_EMAIL=… NEW_PASSWORD=… DATABASE_URL=… npm run admin:reset-password`.

## Administration
Tableau de bord · demandes de devis (recherche, statuts, notes privées, pièces jointes, suppression) · messages · réalisations ·
prestations · avis (publiés uniquement s'ils sont **vérifiés**) · textes FR/EN · coordonnées, réseaux, photo du fondateur, mot de passe.

## Sécurité (résumé)
Mots de passe scrypt · sessions en base (cookie httpOnly, SameSite=Strict, `__Host-` en production, 8 h) · CSRF + contrôle d'origine sur toute
écriture · limitation des tentatives de connexion · requêtes SQL paramétrées · validation Zod côté serveur · fichiers : extension + signature
binaire, jamais servis publiquement · CSP, HSTS, X-Frame-Options, nosniff · aucun secret côté client.

## Points à valider par le propriétaire
- Statut réel et URL de Learning Local, Bati Market et DoneStudio (par défaut « En développement »).
- Textes légaux (confidentialité, conditions) : modèles génériques à faire relire par un juriste selon votre pays d'exercice.
- Coordonnées, horaires et fuseau horaire (par défaut `WAT (UTC+1)`).
