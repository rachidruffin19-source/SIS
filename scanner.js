const Parser = require('rss-parser');
const { setupDatabase } = require('./database');
const { analyzeArticle } = require('./ai');
const { sendArticleToTelegram } = require('./telegram');
const { getConfig } = require('./config');
const profile = require('./user_profile');
const fs = require('fs');

const parser = new Parser();

function loadSources() {
    try {
        const sources = JSON.parse(fs.readFileSync('./sources.json', 'utf8')).filter(s => s.enabled);
        if (sources.length === 0) console.warn('[Scout] Aucune source active dans sources.json !');
        return sources;
    } catch (e) {
        console.error('[Scout] Erreur sources.json:', e.message);
        return [];
    }
}

async function scout(source, db) {
    const threshold = getConfig().scoreThreshold ?? profile.scoreThreshold;
    const limit = profile.maxArticlesPerSource;

    console.log(`\n[Scout] ${source.name} — ${limit} articles max`);

    try {
        const feed = await parser.parseURL(source.url);
        const items = feed.items.slice(0, limit);
        let newCount = 0;

        for (const item of items) {
            const existing = await db.get('SELECT id FROM seen_posts WHERE post_id = ?', [item.link]);
            if (existing) continue;

            process.stdout.write(`  + ${item.title.slice(0, 60)}...`);
            const analysis = await analyzeArticle(item.title, item.link);
            console.log(` → ${analysis.score}/100 [${analysis.tag}]`);

            await db.run(
                'INSERT INTO seen_posts (post_id, title, source, score, summary, tag) VALUES (?, ?, ?, ?, ?, ?)',
                [item.link, item.title, source.name, analysis.score, analysis.summary, analysis.tag]
            );

            if (analysis.score >= threshold) {
                await sendArticleToTelegram({
                    title: item.title,
                    link: item.link,
                    source: source.name,
                    score: analysis.score,
                    summary: analysis.summary,
                    tag: analysis.tag
                });
            }
            newCount++;
        }

        console.log(`  → ${newCount} nouveaux articles traités.`);
    } catch (e) {
        console.error(`  [Erreur] ${source.name}: ${e.message}`);
    }
}

async function runCycle() {
    const now = new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Algiers' });
    console.log(`\n════════════════════════════════`);
    console.log(`[Scan] ${now}`);
    console.log(`════════════════════════════════`);

    const db = await setupDatabase();
    const sources = loadSources();
    if (sources.length === 0) return;

    for (const source of sources) {
        await scout(source, db);
    }

    console.log(`\n[Scan] Cycle terminé.`);
}

module.exports = { runCycle };
