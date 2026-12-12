import pool from '../db.js';

// returns drink by id.
export async function getDrinkTranslations(lang) {
    const result = await pool.query(
        'SELECT id_drink, name FROM translation_drinks WHERE lang = $1',
        [lang]
    );
    return Object.fromEntries(result.rows.map(r => [r.id_drink, r.name]));
}

export async function getToppingTranslations(lang) {
    const result = await pool.query(
        'SELECT id_topping, name FROM translation_toppings WHERE lang = $1',
        [lang]
    );
    return Object.fromEntries(result.rows.map(r => [r.id_topping, r.name]));
}

export async function getHeadingTranslations(lang) {
    const result = await pool.query(
        'SELECT heading_key, name FROM translation_headings WHERE lang = $1',
        [lang]
    );
    return Object.fromEntries(result.rows.map(r => [r.heading_key, r.name]));
}

// translation query
export async function getTranslationLookup(lang) {
    const result = await pool.query(
        `SELECT d.name AS en, t.name AS translated
           FROM menu_drinks d JOIN translation_drinks t ON t.id_drink = d.id_drink
          WHERE t.lang = $1
         UNION ALL
         SELECT tp.name, t.name
           FROM menu_toppings tp JOIN translation_toppings t ON t.id_topping = tp.id_topping
          WHERE t.lang = $1
         UNION ALL
         SELECT e.name, t.name
           FROM translation_headings e
           JOIN translation_headings t ON t.heading_key = e.heading_key AND t.lang = $1
          WHERE e.lang = 'en'`,
        [lang]
    );
    return Object.fromEntries(result.rows.map(r => [r.en, r.translated]));
}


// Saves (or removes) one language's name for a drink. Blank removes it so Google handles that drink.
export async function saveDrinkTranslation(idDrink, lang, name) {
    if (!name || !name.trim()) {
        await pool.query('DELETE FROM translation_drinks WHERE id_drink = $1 AND lang = $2', [idDrink, lang]);
        return;
    }
    await pool.query(
        `INSERT INTO translation_drinks (id_drink, lang, name) VALUES ($1, $2, $3)
         ON CONFLICT (id_drink, lang) DO UPDATE SET name = EXCLUDED.name`,
        [idDrink, lang, name.trim()]
    );
}

// Same as above, for toppings.
export async function saveToppingTranslation(idTopping, lang, name) {
    if (!name || !name.trim()) {
        await pool.query('DELETE FROM translation_toppings WHERE id_topping = $1 AND lang = $2', [idTopping, lang]);
        return;
    }
    await pool.query(
        `INSERT INTO translation_toppings (id_topping, lang, name) VALUES ($1, $2, $3)
         ON CONFLICT (id_topping, lang) DO UPDATE SET name = EXCLUDED.name`,
        [idTopping, lang, name.trim()]
    );
}