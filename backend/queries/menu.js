// Handles all queries related to the menu, including drinks and toppings.
import pool from '../db.js';

// Get all drinks from the drinks menu.
export async function getDrinks() {
    const result = await pool.query(`SELECT * FROM menu_drinks ORDER BY id_drink`);
    // console.log(result.rows);
    return result.rows;
}

export async function getDrinkNamesByCategory(category)  {
    const result = await pool.query(`SELECT name FROM menu_drinks WHERE category = $1 ORDER BY id_drink`, [category]);
    return result.rows;
}

export async function getSoldOutDrinkNamesByCategory(category) {
    const sql = `SELECT d.name FROM menu_drinks d WHERE d.category = $1 AND EXISTS (SELECT 1 FROM 
                        join_menu_drinks_and_inv_edible j JOIN inv_edible i on i.id_edible = j.id_edible
                        WHERE j.id_drink = d.id_drink AND i.amount_servings <= 0) ORDER BY d.id_drink`;
    const result = await pool.query(sql, [category]);
    return result.rows;
}

export async function getSoldOutToppingNames() {
    const sql = `SELECT t.name FROM menu_toppings t WHERE EXISTS (SELECT 1 FROM 
                        join_menu_toppings_and_inv_edible j JOIN inv_edible i on i.id_edible = j.id_edible
                        WHERE j.id_topping = t.id_topping AND i.amount_servings <= 0) ORDER BY t.id_topping`;
    const result = await pool.query(sql);
    return result.rows;
}

export async function getToppings() {
    const result = await pool.query(`SELECT * FROM menu_toppings ORDER BY id_topping`);
    return result.rows;
}

export async function getIngredientsByDrinkName(drinkName) {
    const result = await pool.query(
        `SELECT ie.name AS ingredient FROM menu_drinks AS d JOIN join_menu_drinks_and_inv_edible AS j ON 
        d.id_drink = j.id_drink JOIN inv_edible AS ie ON j.id_edible = ie.id_edible WHERE d.name = $1;`, [drinkName]
    );
    return result.rows;
}

export async function getIngredientIdsByDrinkId(id_drink) {
    const result = await pool.query(
        `SELECT id_edible FROM join_menu_drinks_and_inv_edible WHERE id_drink = $1 ORDER BY id_edible`,
        [id_drink]
    );
    return result.rows.map((row) => row.id_edible);
}

// Get the price for a drink by its name.
export async function getDrinkPriceByName(drink_name) {
    const result = await pool.query(`SELECT PRICE FROM menu_drinks WHERE name = $1`, [drink_name]);
    return result.rows;
}

// Get the price for a topping by its name.
export async function getToppingPriceByName(topping_name) {
    const result = await pool.query(`SELECT PRICE FROM menu_toppings WHERE name = $1`, [topping_name]);
    return result.rows;
}

export async function checkHotAvailableForDrinkName(drink_name) {
    const sql = `SELECT hot_available FROM menu_drinks WHERE name = $1`
    const result = await pool.query(sql, [drink_name]);
    return result.rows[0]['hot_available'] === true;
}

function normalizeIngredientIds(ingredients) {
    if (!Array.isArray(ingredients)) {
        throw new TypeError('ingredients must be an array of inventory ingredient IDs');
    }

    const ids = ingredients.map(Number);
    if (!ids.every((id) => Number.isSafeInteger(id) && id > 0)) {
        throw new TypeError('ingredients must contain valid inventory ingredient IDs');
    }
    return [...new Set(ids)];
}

async function insertDrinkIngredients(client, id_drink, ingredients) {
    if (ingredients.length === 0) return;
    await client.query('SELECT pg_advisory_xact_lock(6682, 1)');
    await client.query(
        `SELECT setval(
             pg_get_serial_sequence(
                 'join_menu_drinks_and_inv_edible',
                 'id_join_menu_drinks_and_inv_edible'
             ),
             COALESCE(MAX(id_join_menu_drinks_and_inv_edible), 1),
             MAX(id_join_menu_drinks_and_inv_edible) IS NOT NULL
         )
         FROM join_menu_drinks_and_inv_edible`,
    );
    await client.query(
        `INSERT INTO join_menu_drinks_and_inv_edible (id_drink, id_edible)
         SELECT $1, selected.id_edible
         FROM unnest($2::int[]) AS selected(id_edible)`,
        [id_drink, ingredients]
    );
}

// Adding drinks to the drink menu is safe from asynchronicity, because id_drink is atomic.
export async function addDrink(fields){
    // ingredients: array of id_edible values from inv_edible that this drink uses.
    const {name, price, hot_available, is_non_caffeinated, category, image_url} = fields;
    const ingredients = normalizeIngredientIds(fields.ingredients ?? []);
    const client = await pool.connect();
    try {
        // Initiate a transaction on the current client.
        await client.query('BEGIN');
        const sql = `INSERT INTO menu_drinks (name, price, hot_available, is_non_caffeinated, category,
                            image_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_drink`;
        const result = await client.query(sql, [name, price, hot_available, is_non_caffeinated, category, image_url]);
        const id_drink = result.rows[0].id_drink;
        await insertDrinkIngredients(client, id_drink, ingredients);
        // End the transaction on the current client.
        await client.query('COMMIT');
        // Send the new id back so the Add Drink screen can save the drink's Spanish name.
        return { id_drink };
    } catch (err) {
        // Undo incomplete transaction.
        await client.query('ROLLBACK');
        throw err;
    } finally {
        // No matter what, ensure this client continues and isn't paused indefinitely.
        client.release();
    }
}

// Adding toppings to the toppings menu is safe from asynchronicity, because id_topping is atomic.
export async function addTopping(fields){
    const {name, price, image_url} = fields;
    const client = await pool.connect();
    try {
        // Initiate a transaction on the current client.
        await client.query('BEGIN');
        const sql = `INSERT INTO menu_toppings (name, price, image_url) VALUES ($1, $2, $3) RETURNING id_topping`;
        const result = await client.query(sql, [name, price, image_url]);

        // End the transaction on the current client.
        await client.query('COMMIT');
        // Send the new id back so the Add Topping screen can save the topping's Spanish name.
        return { id_topping: result.rows[0].id_topping };
    } catch (err) {
        // Undo incomplete transaction.
        await client.query('ROLLBACK');
        throw err;
    } finally {
        // No matter what, ensure this client continues and isn't paused indefinitely.
        client.release();
    }
}

// Update a drink in the drink menu. For any attribute not provided, the existing attribute remains unchanged.
// No drink attribute can take the value NULL.
export async function updateDrink (id_drink, fields) {
    const {name, price, hot_available, is_non_caffeinated, category, image_url} = fields;
    const drinkId = Number(id_drink);

    if (!Number.isSafeInteger(drinkId)) {
        throw new TypeError('id_drink must be a valid drink ID');
    }

    const updateIngredients = fields.ingredients !== undefined;
    const ingredients = updateIngredients ? normalizeIngredientIds(fields.ingredients) : [];
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const sql = `UPDATE menu_drinks SET name = COALESCE($2, name), price = COALESCE($3, price), 
                     hot_available = COALESCE($4, hot_available), is_non_caffeinated = COALESCE($5, is_non_caffeinated), 
                     category = COALESCE($6, category), image_url = COALESCE($7, image_url) WHERE id_drink = $1`;
        const result = await client.query(sql, [drinkId, name ?? null, price ?? null, hot_available ?? null, is_non_caffeinated ?? null,
            category ?? null, image_url ?? null]);
        if (result.rowCount === 0) {
            throw new Error(`Drink ${drinkId} does not exist`);
        }

        if (updateIngredients) {
            await client.query(`DELETE FROM join_menu_drinks_and_inv_edible WHERE id_drink = $1`, [drinkId]);
            await insertDrinkIngredients(client, drinkId, ingredients);
        }
        await client.query('COMMIT');
    }
    catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}

// Update a topping in the toppings menu. For any attribute not provided, the existing attribute remains unchanged.
// No topping attribute can take the value NULL.
export async function updateTopping (id_topping, fields) {
    const {name, price, image_url} = fields;

    if (Number.isNaN(id_topping)) {
        return;
    }

    try {
        const sql = `UPDATE menu_toppings SET name = COALESCE($2, name), price = COALESCE($3, price), 
                            image_url = COALESCE($4, image_url) WHERE id_topping = $1`;
        await pool.query(sql, [id_topping, name ?? null, price ?? null, image_url ?? null]);
    }
    catch (err) {
        throw err;
    }
}

// Default PostgreSQL behavior makes this safe from asynchronicity.
// Also removes the drink's ingredient links and translations in the same transaction.
export async function deleteDrink(id_drink)  {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        await client.query(`DELETE FROM join_menu_drinks_and_inv_edible WHERE id_drink = $1`, [id_drink]);
        await client.query(`DELETE FROM translation_drinks WHERE id_drink = $1`, [id_drink]);
        await client.query(`DELETE FROM menu_drinks WHERE id_drink = $1`, [id_drink]);
        await client.query('COMMIT');
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}

// Default PostgreSQL behavior makes this safe from asynchronicity.
// Also removes the topping's translations, in the same transaction, so no orphan rows are left behind.
export async function deleteTopping(id_topping)  {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        await client.query(`DELETE FROM translation_toppings WHERE id_topping = $1`, [id_topping]);
        await client.query(`DELETE FROM menu_toppings WHERE id_topping = $1`, [id_topping]);
        await client.query('COMMIT');
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}

export async function getCategories() {
    const result = await pool.query(`SELECT DISTINCT category FROM menu_drinks ORDER BY category`);
    return result.rows;
}


// Names come back in the requested language (from the translation tables), falling back to English when a
// drink or topping has no saved translation, so the chatbot repeats the same names the kiosk shows.
export async function getMenuForChatbot(lang = 'en') {
    const drinksSql = `
        SELECT COALESCE(tr.name, d.name) AS name, d.category, d.price, d.hot_available, d.is_non_caffeinated,
               COALESCE(array_agg(ie.name ORDER BY ie.name) FILTER (WHERE ie.name IS NOT NULL), '{}') AS ingredients,
               COALESCE(bool_or(ie.amount_servings <= 0), false) AS sold_out
        FROM menu_drinks d
        LEFT JOIN join_menu_drinks_and_inv_edible j ON j.id_drink = d.id_drink
        LEFT JOIN inv_edible ie ON ie.id_edible = j.id_edible
        LEFT JOIN translation_drinks tr ON tr.id_drink = d.id_drink AND tr.lang = $1
        GROUP BY d.id_drink, tr.name
        ORDER BY d.category, d.id_drink`;

    const toppingsSql = `
        SELECT COALESCE(tr.name, t.name) AS name, t.price,
               COALESCE(bool_or(ie.amount_servings <= 0), false) AS sold_out
        FROM menu_toppings t
        LEFT JOIN join_menu_toppings_and_inv_edible j ON j.id_topping = t.id_topping
        LEFT JOIN inv_edible ie ON ie.id_edible = j.id_edible
        LEFT JOIN translation_toppings tr ON tr.id_topping = t.id_topping AND tr.lang = $1
        GROUP BY t.id_topping, tr.name
        ORDER BY t.id_topping`;

    // Run both queries at the same time.
    const [drinks, toppings] = await Promise.all([pool.query(drinksSql, [lang]), pool.query(toppingsSql, [lang])]);
    return { drinks: drinks.rows, toppings: toppings.rows };
}