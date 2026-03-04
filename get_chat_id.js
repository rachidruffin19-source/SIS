/**
 * Utilitaire de configuration — récupère ton Chat ID Telegram.
 * Utilisation : node get_chat_id.js
 *
 * Étapes :
 *   1. Assure-toi que TELEGRAM_BOT_TOKEN est bien défini dans ton .env
 *   2. Envoie un message à ton bot sur Telegram
 *   3. Lance ce script : node get_chat_id.js
 *   4. Copie le Chat ID affiché et mets-le dans ton .env
 */
require('dotenv').config();

const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
    console.error('❌ TELEGRAM_BOT_TOKEN manquant dans le fichier .env');
    process.exit(1);
}

async function getUpdates() {
    try {
        const response = await fetch(`https://api.telegram.org/bot${token}/getUpdates`);
        const data = await response.json();

        if (data.ok && data.result.length > 0) {
            console.log('✅ Messages trouvés !\n');
            data.result.forEach(update => {
                if (update.message) {
                    const { from, chat, text } = update.message;
                    console.log(`De      : ${from.first_name} (@${from.username || 'N/A'})`);
                    console.log(`Chat ID : ${chat.id}  ← copie cette valeur dans .env`);
                    console.log(`Message : ${text}`);
                    console.log('---');
                }
            });
        } else {
            console.log('❌ Aucun message trouvé.');
            console.log('→ Envoie un message à ton bot sur Telegram, puis relance ce script.');
        }
    } catch (error) {
        console.error('Erreur réseau :', error.message);
    }
}

getUpdates();
