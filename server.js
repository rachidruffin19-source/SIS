const express = require('express');
const { setupDatabase, getAllPosts, getStats } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

let db;
(async () => { db = await setupDatabase(); })();

app.use(express.static('public'));

app.get('/api/posts', async (req, res) => {
    try { res.json(await getAllPosts(db)); }
    catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/stats', async (req, res) => {
    try { res.json(await getStats(db)); }
    catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/telegram-status', async (req, res) => {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!token || !chatId) return res.json({ connected: false, reason: 'Variables non configurées' });
    try {
        const r = await fetch(`https://api.telegram.org/bot${token}/getMe`);
        const data = await r.json();
        res.json({ connected: data.ok, botName: data.result?.first_name, chatId });
    } catch (e) {
        res.json({ connected: false, reason: e.message });
    }
});

app.post('/api/scan', (req, res) => {
    res.json({ message: 'Scan lancé en arrière-plan.' });
    const { runCycle } = require('./scanner');
    runCycle().catch(console.error);
});

app.listen(PORT, () => {
    console.log(`[Dashboard] http://localhost:${PORT}`);
});
