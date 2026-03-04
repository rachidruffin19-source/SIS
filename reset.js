const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'database.db');

async function reset() {
    if (fs.existsSync(DB_PATH)) {
        fs.unlinkSync(DB_PATH);
        console.log("🗑️ Fichier database.db supprimé !");
    } else {
        console.log("⚠️ Aucun fichier database.db trouvé.");
    }
    console.log("🔄 La prochaine exécution recréera une table toute neuve.");
}

reset();