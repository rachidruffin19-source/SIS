/**
 * PROFIL UTILISATEUR — Le cerveau du Scout.
 * Modifie ce fichier pour personnaliser toute la veille.
 */
module.exports = {

    // --- Identité ---
    role: "Développeur Fullstack & Passionné d'IA",

    // Ce qui t'intéresse — l'IA priorise ces sujets
    interests: [
        "JavaScript / Node.js / React",
        "Intelligence Artificielle & LLMs",
        "Architecture Logicielle",
        "Outils de productivité pour développeurs",
        "Startups & SaaS",
        "Open Source"
    ],

    // Ce que tu veux filtrer — l'IA pénalise ces sujets
    dislikes: [
        "Cryptomonnaies & NFT spéculatifs",
        "Politique sans lien avec la tech",
        "Faits divers & people"
    ],

    // Langue des résumés IA
    language: "français",

    // --- Paramètres du Scout ---

    // Score minimum (0-100) pour recevoir une notification Telegram
    scoreThreshold: 70,

    // Nombre d'articles analysés par source à chaque cycle
    // Tous sont stockés en DB et visibles sur le dashboard
    maxArticlesPerSource: 20,

    // Heures de scan quotidien (timezone: Africa/Algiers, UTC+3)
    // Ex: [8, 20] = scan à 8h00 et 20h00
    scanHours: [8, 20]
};
