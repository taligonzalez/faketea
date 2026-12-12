
import pool from '../db.js';


// id_reward | name | description | point_cost | type | total_discount | id_drinks

export async function addReward(fields){

    const {id_reward, name, description, point_cost, type, total_discount, id_drinks = []} = fields;
    const client = await pool.connect();
    try {
        // Initiate a transaction on the current client.
        await client.query('BEGIN');
        const sql = `INSERT INTO rewards_options 
        (name, description, point_cost, type, total_discount, id_drinks) 
        VALUES($1, $2, $3, $4, $5, $6);`
        // `INSERT INTO menu_drinks (name, price, hot_available, is_non_caffeinated, category,
        //                     image_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_drink`;
        await client.query(sql, [name, description, point_cost, type, total_discount, id_drinks]);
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

export async function updateReward (id_reward, fields) {
    const {name, description, point_cost, type, total_discount, id_drinks = []} = fields;

    if (Number.isNaN(id_reward)) {
        return;
    }

    try {
        const sql = `UPDATE rewards_options SET name = COALESCE($2, name), description = COALESCE($3, description), 
                     point_cost = COALESCE($4, point_cost), type = COALESCE($5, type), total_discount = COALESCE($6, total_discount), 
                     id_drinks = COALESCE($7, id_drinks) WHERE id_reward = $1`;
        await pool.query(sql, [id_reward, name ?? null, description ?? null, point_cost ?? null, type ?? null,
            total_discount ?? null, id_drinks ?? null]);
    }
    catch (err) {
        throw err;
    }
}


export async function getRewardCostByID(id){
    const result = await pool.query(`SELECT point_cost FROM rewards_options where id_reward = $1`,
                                    [id]);
    // console.log("RAW DB ROWS:", result.rows); 
    return result.rows;
}

export async function getRewardCostByName(name){
    const result = await pool.query(`SELECT point_cost FROM rewards_options where name = $1`,
                                    [name]);
    // console.log("RAW DB ROWS:", result.rows); 
    return result.rows;
}

export async function getAllRewards(){
    const result = await pool.query(`SELECT * FROM rewards_options`);
    return result.rows;
}

export async function deleteReward(id_reward){
    if (Number.isNaN(id_reward)) {
        error("Invalid id_reward provided for deletion.");
        return;
    }
    await pool.query(`DELETE FROM rewards_options WHERE id_reward = $1`, [id_reward]);
}


// ########################

// ########################

// END OF REWARD FUNCTIONS
// START OF PROFILE FUNCTIONS

// ########################

// ########################


export async function addNewProfile(phone_number){
    // ingredients: array of id_edible values from inv_edible that this drink uses.
    // const {phone_number, reward_points} = fields;
    const client = await pool.connect();
    try {
        // Initiate a transaction on the current client.
        await client.query('BEGIN');
        const sql =`INSERT INTO rewards_profiles 
        (phone_number, reward_points) 
        VALUES($1, 0);`
        // `INSERT INTO menu_drinks (name, price, hot_available, is_non_caffeinated, category,
        //                     image_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_drink`;
        await client.query(sql, [phone_number]);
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

export async function updateProfile (id_profile, fields) {
    const {phone_number, reward_points} = fields;
    
    if (Number.isNaN(id_profile)) {
        return;
    }

    try {
        const sql = `UPDATE rewards_profiles 
                    SET phone_number = COALESCE($2, phone_number), reward_points = COALESCE($3, reward_points)
                    WHERE id_profile = $1`;
        await pool.query(sql, [id_profile, phone_number ?? null, reward_points ?? null]);
    }
    catch (err) {
        throw err;
    }
}


export async function addPoints(phone_number, drink_count, topping_count){
    // ingredients: array of id_edible values from inv_edible that this drink uses.
    // const {phone_number, reward_points} = fields;
    const client = await pool.connect();
    const reward_pointsToAdd = drink_count * 2 + topping_count;

    const id_profile = await getProfileIDByPhone(phone_number).then((result) => {
        return result[0].id_profile;
    });

    try {
        // Initiate a transaction on the current client.
        await client.query('BEGIN');
        const sql = `UPDATE rewards_profiles 
        SET reward_points = COALESCE($2, reward_points) 
        WHERE id_profile = $1`;
        await pool.query(sql, [id_profile, reward_pointsToAdd ?? null]);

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

export async function getProfilePointTotal(phone_number){
    const result = await pool.query(`SELECT reward_points FROM rewards_profiles where phone_number = $1`,
                                    [phone_number]);
    // console.log("RAW DB ROWS:", result.rows); 
    return result.rows;
}

export async function getProfileIDByPhone(phone_number){
    const result = await pool.query(`SELECT id_profile FROM rewards_profiles where phone_number = $1`,
                                    [phone_number]);
    // console.log("RAW DB ROWS:", result.rows); 
    return result.rows;
}

export async function getProfileByPhone(phone_number){
    const result = await pool.query(`SELECT * FROM rewards_profiles where phone_number = $1`,
                                    [phone_number]);
    // console.log("RAW DB ROWS:", result.rows); 
    return result.rows;
}

export async function getAllProfiles(){
    const result = await pool.query(`SELECT * FROM rewards_profiles`);
    return result.rows;
}


// export async function deleteEmployee(id_employee)  {
//     await pool.query(`DELETE FROM employees WHERE id_employee = $1`, [id_employee]);
// }

// delete profile
export async function deleteProfile(id_profile){
    if (Number.isNaN(id_profile)) {
        error("Invalid id_profile provided for deletion.");
        return;
    }
    await pool.query(`DELETE FROM rewards_profiles WHERE id_profile = $1`, [id_profile]);
}