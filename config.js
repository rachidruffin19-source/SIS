const fs = require('fs');
const CONFIG_PATH = './runtime_config.json';

/**
 * Lit la configuration runtime (modifiée par /seuil etc.)
 * Les valeurs ici surchargent user_profile.js
 */
function getConfig() {
    try {
        return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
    } catch (e) {
        return {};
    }
}

/**
 * Persiste une clé de configuration.
 */
function setConfig(key, value) {
    const config = getConfig();
    config[key] = value;
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}

module.exports = { getConfig, setConfig };
