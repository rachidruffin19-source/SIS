require('dotenv').config();
const Groq = require('groq-sdk');
const axios = require('axios');
const cheerio = require('cheerio');
const profile = require('./user_profile');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Tags disponibles — l'IA choisit le plus pertinent
const VALID_TAGS = ['IA', 'Dev', 'Startup', 'OSS', 'Hardware', 'Sécurité', 'Divers'];

/**
 * Tente de scraper le contenu textuel d'un article.
 * Retourne null si le site est bloqué ou inaccessible (fallback sur le titre).
 */
async function fetchArticleContent(url) {
    try {
        const res = await axios.get(url, {
            timeout: 8000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; SmartInfoScout/1.0; +https://github.com)'
            }
        });

        const $ = cheerio.load(res.data);

        // Nettoyage : supprimer les éléments non-textuels
        $('script, style, nav, footer, header, aside, .ad, [class*="comment"], [class*="sidebar"]').remove();

        // Extraction des paragraphes significatifs (> 50 chars)
        const text = $('p')
            .map((_, el) => $(el).text().trim())
            .get()
            .filter(p => p.length > 50)
            .join('\n')
            .slice(0, 2500); // ~500 tokens — assez pour l'IA, pas trop cher

        return text.length > 100 ? text : null;
    } catch (e) {
        return null; // Fallback silencieux
    }
}

/**
 * Analyse un article avec l'IA.
 * Utilise le contenu complet si disponible, sinon le titre seul.
 */
async function analyzeArticle(title, url) {
    const content = await fetchArticleContent(url);

    const inputText = content
        ? `Titre : "${title}"\n\nContenu :\n${content}`
        : `Titre : "${title}"`;

    // Log discret (pas de console.log pour ne pas polluer)
    if (!content) process.stdout.write(' [titre seul]');

    const systemPrompt = `Tu es un assistant de veille technologique pour : ${profile.role}.

Intérêts à privilégier : ${profile.interests.join(', ')}.
Sujets à ignorer / pénaliser : ${profile.dislikes.join(', ')}.

Analyse l'article et réponds UNIQUEMENT en JSON valide :
{
    "score": <entier 0 à 100>,
    "summary": "<résumé factuel, 1-2 phrases MAX, en ${profile.language}>",
    "tag": "<un seul parmi : ${VALID_TAGS.join(', ')}>"
}

Barème strict :
- 90-100 : Impact majeur, à ne pas manquer
- 70-89  : Intéressant, pertinent pour le profil
- 40-69  : Passable ou hors sujet partiel
- 0-39   : Spam, hors sujet, ou trop généraliste`.trim();

    try {
        const resp = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: inputText }
            ],
            model: 'llama-3.3-70b-versatile',
            response_format: { type: 'json_object' },
            temperature: 0.3 // Plus déterministe pour être cohérent
        });

        const result = JSON.parse(resp.choices[0].message.content);

        // Validation du tag
        if (!VALID_TAGS.includes(result.tag)) result.tag = 'Divers';
        // Validation du score
        result.score = Math.max(0, Math.min(100, parseInt(result.score) || 0));

        return result;
    } catch (e) {
        console.error('\n[IA] Erreur:', e.message);
        return { score: 0, summary: "Erreur d'analyse.", tag: 'Divers' };
    }
}

module.exports = { analyzeArticle };
