import pool from '../db.js';

//Grab the edible and nonedible inventory items that are out of stock
export async function getOutOfStock(){
    const result = await pool.query('SELECT name FROM inv_edible WHERE amount_servings <= 0 UNION ALL SELECT name FROM inv_nonedible WHERE amount <= 0');
    return result.rows;
}

//Grab the edible and nonedible inventory items that are running low (Determined as <=150)
export async function getRunningLow(){
    const result = await pool.query('SELECT name FROM inv_edible WHERE amount_servings <= 150 UNION ALL SELECT name FROM inv_nonedible WHERE amount <= 150');
    return result.rows;
}

