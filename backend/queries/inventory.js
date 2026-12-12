// Handles all queries relating to the edible and non-edible inventories.
import pool from '../db.js';

export async function getAllInvEdible() {
    const result = await pool.query(`SELECT * FROM inv_edible ORDER BY id_edible`);
    return result.rows;
}

export async function getAllInvNonedible() {
    const result = await pool.query(`SELECT * FROM inv_nonedible ORDER BY id_nonedible`);
    return result.rows;
}

export async function getEdibleByID(id_edible) {
    const result = await pool.query(`SELECT * FROM inv_edible WHERE id_edible = $1`, [id_edible]);
    return result.rows;
}

export async function getNonedibleByID(id_nonedible) {
    const result = await pool.query(`SELECT * FROM inv_nonedible WHERE id_nonedible = $1`, [id_nonedible]);
    return result.rows;
}

export async function getEdibleByName(name) {
    const result = await pool.query(`SELECT * FROM inv_edible WHERE name ILIKE $1`, [name]);
    return result.rows;
}

export async function getNonedibleByName(name) {
    const result = await pool.query(`SELECT * FROM inv_nonedible WHERE name ILIKE $1`, [name]);
    return result.rows;
}

// Adding edible items to inv_edible is safe from asynchronicity, because id_edible is atomic.
export async function addEdible(fields){
    const {name, amount_servings} = fields;
    const client = await pool.connect();
    try {
        // Initiate a transaction on the current client.
        await client.query('BEGIN');

        // Only add this item if it is not already in the database.
        const rows = await getEdibleByName(name);
        if (rows.length === 0) {
            const sql = `INSERT INTO inv_edible (name, amount_servings) VALUES ($1, $2)`;
            await client.query(sql, [name, amount_servings]);
        } else {
            console.log(`${name} already exists`);
        }
        // End the transaction on the current client.
        await client.query('COMMIT');
    } catch (err) {
        // Undo incomplete transaction.
        await client.query('ROLLBACK');
        throw err;
    } finally {
        // No matter what, ensure this client continues and isn't paused indefinitely.
        client.release();
    }
}

// Adding nonedible items to inv_nonedible is safe from asynchronicity, because id_nonedible is atomic.
export async function addNonedible(fields){
    const {name, amount} = fields;
    const client = await pool.connect();
    try {
        // Initiate a transaction on the current client.
        await client.query('BEGIN');

        // Only add this item if it is not already in the database.
        const rows = await getNonedibleByName(name);
        if (rows.length === 0) {
            const sql = `INSERT INTO inv_nonedible (name, amount) VALUES ($1, $2)`;
            await client.query(sql, [name, amount]);
        } else {
            console.log(`${name} already exists`);
        }
        // End the transaction on the current client.
        await client.query('COMMIT');
    } catch (err) {
        // Undo incomplete transaction.
        await client.query('ROLLBACK');
        throw err;
    } finally {
        // No matter what, ensure this client continues and isn't paused indefinitely.
        client.release();
    }
}

// Update an edible item's amount of servings in the edible inventory.
export async function updateEdibleAmount (id_edible, fields) {
    const {amount_servings} = fields;
    await pool.query(`UPDATE inv_edible SET amount_servings = $2 WHERE id_edible = $1`, [id_edible, amount_servings]);
}

export async function updateEdibleAmountByName (name, fields) {
    const {amount_servings} = fields;
    await pool.query(`UPDATE inv_edible SET amount_servings = $2 WHERE name = $1`, [name, amount_servings]);
}

// Update a nonedible item's amount in the nonedible inventory.
export async function updateNonedibleAmount (id_nonedible, fields) {
    const {amount} = fields;
    await pool.query(`UPDATE inv_nonedible SET amount = $2 WHERE id_nonedible = $1`, [id_nonedible, amount]);
}

export async function updateNonedibleAmountByName (name, fields) {
    const {amount} = fields;
    await pool.query(`UPDATE inv_nonedible SET amount = $2 WHERE name = $1`, [name, amount]);
}

// Default PostgreSQL behavior makes this safe from asynchronicity.
export async function deleteEdible(id_edible)  {
    await pool.query(`DELETE FROM inv_edible WHERE id_edible = $1`, [id_edible]);
}

// Default PostgreSQL behavior makes this safe from asynchronicity.
export async function deleteNonedible(id_nonedible)  {
    await pool.query(`DELETE FROM inv_nonedible WHERE id_nonedible = $1`, [id_nonedible]);
}

// Required items are checked by name, and include: Lids, Cups, Straws, Lid Covers.
// All these items must be greater than 0. If so, return true. If not, return false.
export async function checkRequiredNonedibleItemsAvailable() {
    const sql = `SELECT bool_and(amount > 0) AS all_in_stock, count(*) AS in_table_count FROM inv_nonedible 
                        WHERE name IN ('Lids', 'Cups', 'Straws', 'Lid Covers');`
    const result = await pool.query(sql);
    const {all_in_stock, in_table_count} = result.rows[0];
    return all_in_stock === true && Number(in_table_count) === 4;
}

export async function getOutOfStockInvEdible() {
    const result = await pool.query(`SELECT * FROM inv_edible WHERE amount_servings = 0`);
    return result.rows;
}

export async function getOutOfStockInvNonEdible() {
    const result = await pool.query(`SELECT * FROM inv_nonedible WHERE amount = 0`);
    return result.rows;
}

export async function getRunningLowInvEdible(largestAmountServingsLow) {
    const result = await pool.query(`SELECT * FROM inv_edible WHERE amount_servings > 0 AND amount_servings <= $1 
                         ORDER BY amount_servings`, [largestAmountServingsLow]);
    return result.rows;
}

export async function getRunningLowInvNonEdible(largestAmountLow) {
    const result = await pool.query(`SELECT * FROM inv_nonedible WHERE amount > 0 AND amount <= $1 
                         ORDER BY amount`, [largestAmountLow]);
    return result.rows;
}