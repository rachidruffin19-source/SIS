require('dotenv').config();

const TELEGRAM_API = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}`;

/**
 * Envoie un article analysé sur Telegram.
 * Format sobre et lisible — HTML uniquement, un seul emoji.
 */
async function sendArticleToTelegram(article) {
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!chatId || !process.env.TELEGRAM_BOT_TOKEN) {
        console.log('   [Telegram] Non configuré, envoi ignoré.');
        return;
    }

    const message =
        `<b>SMART INFO SCOUT</b>\n\n` +
        `<b>${article.title}</b>\n\n` +
        `${article.source} · ${article.tag} · Score: ${article.score}/100\n` +
        `${article.summary}\n\n` +
        `<a href="${article.link}">→ Lire l'article</a>`;

    try {
        const response = await fetch(`${TELEGRAM_API}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: message,
                parse_mode: 'HTML',
                disable_web_page_preview: false
            })
        });

        const data = await response.json();

        if (data.ok) {
            console.log('   [Telegram] Envoyé.');
        } else {
            console.error('   [Telegram] Erreur:', data.description);
        }
    } catch (error) {
        console.error('   [Telegram] Erreur réseau:', error.message);
    }
}

module.exports = { sendArticleToTelegram };

