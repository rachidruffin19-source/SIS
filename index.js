require('dotenv').config();
const cron = require('node-cron');
const profile = require('./user_profile');
const { runCycle } = require('./scanner');
const { startBot } = require('./bot');

// Démarrage du serveur Dashboard
require('./server');

// Pattern cron depuis le profil : [8, 20] → '0 8,20 * * *'
const cronPattern = `0 ${profile.scanHours.join(',')} * * *`;
const scanLabel = profile.scanHours.map(h => `${h}h00`).join(' et ');

console.log(`\n════════════════════════════════════════`);
console.log(` SMART INFO SCOUT`);
console.log(` Scans planifiés : ${scanLabel} (Africa/Algiers)`);
console.log(`════════════════════════════════════════\n`);

// Démarrage du bot Telegram en arrière-plan
startBot().catch(err => console.error('[Bot] Erreur fatale:', err.message));

// Planification du scan
cron.schedule(cronPattern, runCycle, { timezone: 'Africa/Algiers' });

console.log('[Scout] En attente du prochain scan planifié.');
console.log('[Scout] Utilisez /scan sur Telegram ou le bouton Dashboard pour lancer manuellement.\n');
