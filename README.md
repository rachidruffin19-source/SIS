# Smart Info Scout 🕵️

Un agent de **veille technologique autonome** alimenté par l'IA. Il scrape les meilleures sources tech, analyse chaque article avec Groq (Llama 3), et te notifie sur Telegram — avec un dashboard web pour tout visualiser.

---

## Fonctionnalités

- **Scraping multi-sources** — Hacker News, Lobste.rs, Ars Technica, TechCrunch
- **Analyse IA complète** — lit le contenu des articles (pas juste le titre), donne un score /100, un résumé et un tag
- **Notifications Telegram** — seulement les articles qui dépassent ton seuil de score
- **Bot Telegram interactif** — `/scan`, `/stats`, `/top`, `/sources`, `/seuil`, `/aide`
- **Dashboard web** — filtres par score, source et tag ; bouton scan manuel ; statut Telegram en temps réel
- **Cycle planifié** — scans quotidiens à 8h et 20h (Algérie, UTC+3)
- **Hébergement prêt** — Dockerfile inclus pour Fly.io ou Railway

---

## Stack technique

| Composant | Technologie |
|---|---|
| Runtime | Node.js 20+ |
| IA | [Groq](https://groq.com) — Llama 3.3 70B |
| Scraping | axios + cheerio |
| Base de données | SQLite (sqlite + sqlite3) |
| Serveur | Express.js |
| Scheduler | node-cron |
| Telegram | API native (pas de librairie) |

---

## Installation

### 1. Cloner et installer
```bash
git clone https://github.com/ton-username/smart-info-scout.git
cd smart-info-scout
npm install
```

### 2. Configurer les variables d'environnement
```bash
cp .env.example .env
```

Édite `.env` :
```env
GROQ_API_KEY=ta_cle_groq
TELEGRAM_BOT_TOKEN=token_de_ton_bot
TELEGRAM_CHAT_ID=ton_chat_id
```

> **Obtenir une clé Groq** : [console.groq.com](https://console.groq.com)  
> **Créer un bot Telegram** : parle à [@BotFather](https://t.me/BotFather) et envoie `/newbot`  
> **Trouver ton Chat ID** : lance `node get_chat_id.js` après avoir envoyé un message à ton bot

### 3. Lancer
```bash
node index.js
```

Dashboard : [http://localhost:3000](http://localhost:3000)

---

## Commandes Telegram

| Commande | Action |
|---|---|
| `/scan` | Lance un scan immédiat |
| `/stats` | Statistiques globales |
| `/top` | 5 meilleurs articles |
| `/sources` | Sources actives |
| `/seuil [n]` | Modifier le seuil (ex : `/seuil 75`) |
| `/aide` | Aide |

---

## Architecture

```
smart-info-scout/
├── index.js          # Point d'entrée — orchestre tout
├── scanner.js        # Logique de scan RSS + IA
├── ai.js             # Scraping + analyse Groq
├── bot.js            # Bot Telegram (commandes)
├── telegram.js       # Envoi de notifications
├── server.js         # API + serveur Express
├── database.js       # SQLite (setup + requêtes)
├── user_profile.js   # Ton profil — centres d'intérêt, seuils, heures
├── config.js         # Config runtime persistée
├── sources.json      # Sources RSS (activer/désactiver)
├── public/           # Dashboard HTML/CSS/JS
│   ├── index.html
│   └── style.css
├── get_chat_id.js    # Utilitaire — trouver ton Chat ID
├── reset.js          # Réinitialise la base de données
└── Dockerfile        # Pour hébergement cloud
```

---

## Personnalisation

Ouvre `user_profile.js` pour modifier :
- **Tes intérêts** — ce que l'IA va privilégier
- **Tes exclusions** — sujets à filtrer
- **`scoreThreshold`** — seuil minimum pour Telegram (défaut : 70)
- **`maxArticlesPerSource`** — nombre d'articles analysés par scan (défaut : 20)
- **`scanHours`** — heures de scan quotidien (défaut : `[8, 20]`)

Ouvre `sources.json` pour activer/désactiver des sources.

---

## Hébergement cloud (Fly.io)

Le projet inclut un `Dockerfile` prêt à l'emploi.

```bash
# Installer la CLI Fly.io
curl -L https://fly.io/install.sh | sh

# Login et déploiement
fly auth login
fly launch
fly secrets set GROQ_API_KEY=... TELEGRAM_BOT_TOKEN=... TELEGRAM_CHAT_ID=...
fly deploy
```

> ⚠️ SQLite en production nécessite un **volume persistant** : `fly volumes create data --size 1`

---

## Reset

```bash
node reset.js
```

Supprime la base de données. Le prochain scan repart de zéro.

---

## Licence

MIT
