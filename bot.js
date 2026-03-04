require('dotenv').config();
const { setupDatabase, getStats } = require('./database');
const { getConfig, setConfig } = require('./config');
const profile = require('./user_profile');
const fs = require('fs');

const TELEGRAM_API = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}`;

// Seul le chat configuré peut utiliser le bot
const ALLOWED_CHAT = String(process.env.TELEGRAM_CHAT_ID);

async function sendReply(chatId, html) {
    try {
        await fetch(`${TELEGRAM_API}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: html,
                parse_mode: 'HTML',
                disable_web_page_preview: true
            })
        });
    } catch (e) {
        console.error('[Bot] Erreur envoi:', e.message);
    }
}

async function handleCommand(chatId, text) {
    if (String(chatId) !== ALLOWED_CHAT) return; // Sécurité

    const parts = text.trim().split(/\s+/);
    const cmd = parts[0].toLowerCase().split('@')[0]; // enlève @nomdubot si présent
    const db = await setupDatabase();
    const threshold = getConfig().scoreThreshold ?? profile.scoreThreshold;

    switch (cmd) {
        case '/scan': {
            await sendReply(chatId, 'Scan en cours... (peut prendre quelques minutes)');
            // Import dynamique pour éviter les dépendances circulaires
            const { runCycle } = require('./scanner');
            await runCycle();
            await sendReply(chatId, 'Scan terminé.');
            break;
        }

        case '/stats': {
            const s = await getStats(db);
            const sourceList = s.sources.map(src => `  ${src.source} (${src.count})`).join('\n');
            await sendReply(chatId,
                `<b>Smart Info Scout — Statistiques</b>\n\n` +
                `Articles analysés : <b>${s.total}</b>\n` +
                `Score ≥ ${s.threshold} : <b>${s.highScore}</b>\n` +
                `Score moyen : <b>${s.avgScore}/100</b>\n\n` +
                `<b>Par source :</b>\n${sourceList}`
            );
            break;
        }

        case '/top': {
            const posts = await db.all(
                'SELECT * FROM seen_posts WHERE score >= ? ORDER BY score DESC LIMIT 5',
                [threshold]
            );
            if (posts.length === 0) {
                await sendReply(chatId, `Aucun article avec un score ≥ ${threshold} pour le moment.`);
            } else {
                const intro = `<b>Top ${posts.length} articles (score ≥ ${threshold})</b>\n\n`;
                const lines = posts.map((p, i) =>
                    `${i + 1}. <b>${p.title}</b>\n` +
                    `   ${p.source} · ${p.tag} · ${p.score}/100\n` +
                    `   ${p.summary}\n` +
                    `   <a href="${p.post_id}">Lire</a>`
                ).join('\n\n');
                await sendReply(chatId, intro + lines);
            }
            break;
        }

        case '/sources': {
            const sources = JSON.parse(fs.readFileSync('./sources.json', 'utf8'));
            const list = sources.map(s => `  ${s.enabled ? '●' : '○'} ${s.name}`).join('\n');
            await sendReply(chatId, `<b>Sources configurées</b>\n\n${list}`);
            break;
        }

        case '/seuil': {
            const val = parseInt(parts[1]);
            if (isNaN(val) || val < 0 || val > 100) {
                await sendReply(chatId, 'Format : /seuil [0-100]\nExemple : /seuil 75');
            } else {
                setConfig('scoreThreshold', val);
                await sendReply(chatId, `Seuil de notification mis à jour : <b>${val}/100</b>`);
            }
            break;
        }

        case '/aide':
        case '/start':
        case '/help': {
            await sendReply(chatId,
                `<b>Smart Info Scout — Commandes</b>\n\n` +
                `/scan — Lancer un scan maintenant\n` +
                `/stats — Statistiques globales\n` +
                `/top — 5 meilleurs articles\n` +
                `/sources — Sources actives\n` +
                `/seuil [n] — Modifier le seuil (ex : /seuil 75)\n` +
                `/aide — Cette aide`
            );
            break;
        }
    }
}

async function getUpdates(offset) {
    try {
        const res = await fetch(
            `${TELEGRAM_API}/getUpdates?offset=${offset}&timeout=10&allowed_updates=["message"]`
        );
        const data = await res.json();
        return data.ok ? data.result : [];
    } catch (e) {
        return [];
    }
}

async function startBot() {
    if (!process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_CHAT_ID) {
        console.log('[Bot] Variables Telegram manquantes — bot désactivé.');
        return;
    }

    console.log('[Bot] En écoute des commandes Telegram...');
    let offset = 0;

    while (true) {
        const updates = await getUpdates(offset);
        for (const update of updates) {
            offset = update.update_id + 1;
            if (update.message?.text) {
                await handleCommand(update.message.chat.id, update.message.text)
                    .catch(e => console.error('[Bot] Erreur commande:', e.message));
            }
        }
        await new Promise(r => setTimeout(r, 2000)); // Polling toutes les 2 secondes
    }
}

module.exports = { startBot };
