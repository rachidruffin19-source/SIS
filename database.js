const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

// En local : ./database.db | Sur Fly.io : /data/database.db (volume persistant)
const DB_PATH = process.env.DB_PATH || './database.db';

let _db = null;

async function setupDatabase() {
    if (_db) return _db;

    _db = await open({
        filename: DB_PATH,
        driver: sqlite3.Database
    });

    await _db.exec(`
        CREATE TABLE IF NOT EXISTS seen_posts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            post_id TEXT UNIQUE,
            title TEXT,
            source TEXT DEFAULT 'Inconnu',
            score INTEGER DEFAULT 0,
            summary TEXT DEFAULT '',
            tag TEXT DEFAULT 'Divers',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Migrations douces (DB existante)
    const migrations = [
        `ALTER TABLE seen_posts ADD COLUMN source TEXT DEFAULT 'Inconnu'`,
        `ALTER TABLE seen_posts ADD COLUMN tag TEXT DEFAULT 'Divers'`
    ];
    for (const sql of migrations) {
        try { await _db.exec(sql); } catch (e) { /* colonne déjà présente */ }
    }

    return _db;
}

async function getAllPosts(db) {
    return db.all('SELECT * FROM seen_posts ORDER BY created_at DESC');
}

async function getStats(db) {
    const profile = require('./user_profile');
    const { getConfig } = require('./config');
    const threshold = getConfig().scoreThreshold ?? profile.scoreThreshold;

    const total = await db.get('SELECT COUNT(*) as count FROM seen_posts');
    const highScore = await db.get('SELECT COUNT(*) as count FROM seen_posts WHERE score >= ?', [threshold]);
    const avgScore = await db.get('SELECT ROUND(AVG(score), 1) as avg FROM seen_posts');
    const sources = await db.all('SELECT source, COUNT(*) as count FROM seen_posts GROUP BY source ORDER BY count DESC');
    const tags = await db.all('SELECT tag, COUNT(*) as count FROM seen_posts GROUP BY tag ORDER BY count DESC');
    const nextScan = require('./user_profile').scanHours;

    return {
        total: total.count,
        highScore: highScore.count,
        avgScore: avgScore.avg || 0,
        threshold,
        sources,
        tags,
        nextScanHours: nextScan
    };
}

module.exports = { setupDatabase, getAllPosts, getStats };
