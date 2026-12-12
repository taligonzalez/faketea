// Handles all queries related to orders, including creating new orders and retrieving order information.
import pool from '../db.js';
import Decimal from 'decimal.js';

const ICE_LEVELS = { 'No Ice': 0, 'Light Ice': 1, 'Regular Ice': 2, 'Make Hot': 0 };
const CUP_INVENTORY = { Small: 'Small Cups', Medium: 'Medium Cups', Large: 'Large Cups' };

export async function getOrders(limit) {
    if (!limit) {
        limit = 1000;
    }
    const client = await pool.connect();
    try {
        const result = await client.query('SELECT * FROM orders ORDER BY id_order DESC LIMIT $1', [limit]);
        return result.rows;
    } catch{
        console.error('Error fetching orders');
    }
    finally {
        client.release();
    }
}

export async function createOrder(items, tipPercent) {
    const client = await pool.connect();
    try {
        // Initiate a transaction on the current client.
        await client.query('BEGIN');

        // Stops two orders from getting the same ticket or id
        // pg_advisory_xact is a transactional lock, and will release after a transaction is completed.
        await client.query('SELECT pg_advisory_xact_lock(666)');
        // await client.query('LOCK TABLE orders IN SHARE ROW EXCLUSIVE MODE');

        const latest = await client.query(
            'SELECT ticket_number FROM orders ORDER BY id_order DESC LIMIT 1'
        );

        const ticketNumber = (latest.rows[0]?.ticket_number ?? 0) + 1;
        const timeCreated = (await client.query('SELECT now() AS now')).rows[0].now;
        const tip = tipPercent / 100;

        for (const item of items) {
            const cupSize = item.cupSize ?? 'Medium';
            const cupInventoryName = Object.hasOwn(CUP_INVENTORY, cupSize) ? CUP_INVENTORY[cupSize] : null;
            if (!cupInventoryName) {
                throw new Error(`Invalid cup size: ${cupSize}`);
            }

            // Use decimal.js to work with numeric values. Floating point error occurs with standard JS Numeric.
            // const totalSpent = (Decimal(item.price) * Decimal((1 + tip)).toFixed(2));
            const totalSpent = new Decimal(item.price).times(new Decimal(1).plus(tip)).toFixed(2);
            await client.query(
                `INSERT INTO orders (ticket_number, status, time_created_at, total_spent,
                                     id_employee, tip, id_drink, id_toppings, ice_level, sugar_level, hot_chosen, cup_size)
                 VALUES ($1, 'pending', $2, $3, NULL, $4, $5, $6, $7, $8, $9, $10)`,
                [ticketNumber, timeCreated, totalSpent, tip, item.idDrink, item.idToppings,
                 ICE_LEVELS[item.ice], item.sugar ? parseInt(item.sugar) / 25 : null, item.ice === 'Make Hot', cupSize]
            );

            // Use up 1 serving of each ingredient in this drink.
            // Runs in the same transaction, so a failed order rolls back the inventory change too.
            // GREATEST keeps stock from going below 0.
            await client.query(
                `UPDATE inv_edible
                 SET amount_servings = GREATEST(amount_servings - 1, 0)
                 WHERE id_edible IN (
                     SELECT id_edible FROM join_menu_drinks_and_inv_edible WHERE id_drink = $1
                 )`,
                [item.idDrink]
            );

            // Use up 1 serving of each ingredient per topping on this drink.
            // If two toppings share an ingredient, it's deducted once for each topping.
            if (item.idToppings?.length) {
                await client.query(
                    `UPDATE inv_edible i
                     SET amount_servings = GREATEST(i.amount_servings - used.count, 0)
                     FROM (
                         SELECT j.id_edible, COUNT(*) AS count
                         FROM unnest($1::int[]) AS t(id_topping)
                         JOIN join_menu_toppings_and_inv_edible j ON j.id_topping = t.id_topping
                         GROUP BY j.id_edible
                     ) AS used
                     WHERE i.id_edible = used.id_edible`,
                    [item.idToppings]
                );
            }

            // Every drink uses its selected cup size, 1 lid, and 1 straw.
            await client.query(
                `UPDATE inv_nonedible
                 SET amount = GREATEST(amount - 1, 0)
                 WHERE name IN ($1, 'Lids', 'Straws')`,
                [cupInventoryName]
            );
        }
        // End the transaction on the current client.
        // This also releases the transactional lock.
        await client.query('COMMIT');
        return { ticketNumber, timeCreated };
    } catch (err) {
        // Undo incomplete transaction.
        await client.query('ROLLBACK');
        throw err;
    } finally {
        // No matter what, ensure this client continues and isn't paused indefinitely.
        client.release();
    }
}

//Grabs pending orders from database and sorts them by time created and their order id
export async function getPendingOrders(){
    const result = await pool.query(
        `SELECT ord.id_order, ord.ticket_number, ord.time_created_at, ord.ice_level, ord.sugar_level, ord.hot_chosen, ord.cup_size, ord.id_toppings, drink.name AS drink_name FROM orders ord
        LEFT JOIN menu_drinks drink ON drink.id_drink = ord.id_drink WHERE ord.status = 'pending'
        ORDER BY ord.time_created_at, ord.id_order`
    );
    return result.rows;
}

//Updates given order's drink rows to status complete
export async function completeOrder(ordIds){
    const result = await pool.query(
        `UPDATE orders SET status = 'completed' WHERE id_order = ANY($1) AND status='pending'`,[ordIds]
    );
    return true;
}
