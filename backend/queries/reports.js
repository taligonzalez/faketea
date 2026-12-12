// Handles all queries related to manager-exclusive reports.
import pool from '../db.js';
import { DateTime } from 'luxon'

export async function getSalesTotal() {
    const result = await pool.query(`SELECT SUM(total_spent) AS sum_total FROM orders where status = $1`,
                                    ["completed"]);
    // console.log("RAW DB ROWS:", result.rows); 
    return result.rows;
}

// You must pass a string formatted "YYYY-MM-DD"
export async function getSalesTotalDate(dateInput) {
    // Parse initial date string
    const originalDate = new Date(`${dateInput}T00:00:00`); // Changed to force to midnight for the input day, fixes next_day additive

    // create date for the current time
    // Format current date to 'YYYY-MM-DD'
    

    // Add exactly 1 day
    const incrementedDate = new Date(originalDate);
    incrementedDate.setDate(incrementedDate.getDate() + 1);

    // Format back to 'YYYY-MM-DD'
    // 'en-CA' gives 'YYYY-MM-DD'.
    const nextDay = incrementedDate.toLocaleDateString('en-CA');

    const result = await pool.query(`SELECT SUM(total_spent) AS sum_total FROM orders where status = $1 
                                    AND time_created_at >= $2 AND time_created_at < $3`,
        ["completed", dateInput, nextDay]);
    // console.log("RAW DB ROWS:", result); 
    // console.log("DATE INPUT:", date_input);
    // console.log("NEXT DAY:", next_day);
    return result.rows;
}

export async function getDrinkName(drinkID) {
    const result = await pool.query(`SELECT name FROM menu_drinks where id_drink = $1`, [drinkID]);
    return result.rows;
}

export async function getToppingName(toppingID) {
    const result = await pool.query(`SELECT name FROM menu_toppings where id_topping = $1`, [toppingID]);
    return result.rows;
}

export async function getToppingNames(toppingIDs) {
    const result = await pool.query(`SELECT name FROM menu_toppings WHERE id_topping = ANY($1)`, [toppingIDs]);
    return result.rows;
}

// Update an order's status.
export async function updateOrderStatus (id_order, fields) {
    const { status } = fields;
    await pool.query(`UPDATE orders SET status = $2 WHERE id_order = $1`, [id_order, status]);
}

export async function getXreportData(dateInput) {
    // Date_input is in format 'YYYY-MM-DD'.

    const zone = 'America/Chicago';

    // Parse the date string as a calendar day in Central Time
    const day = DateTime.fromISO(dateInput, { zone });

    const tempStart= day.startOf('day'); // midnight Central
    const tempEnd = tempStart.plus({ days: 1 }); // midnight next day Central

    // .toJSDate() gives a native Date (absolute instant) for the pg driver
    const start = tempStart.toJSDate();
    const end = tempEnd.toJSDate();

    const sql = `
                        SELECT
                            date_trunc('hour', time_created_at, 'America/Chicago') AS sales_hour,
                            COUNT(*) FILTER (WHERE status = 'completed') AS completed,
                            COUNT(*) FILTER (WHERE status = 'void')      AS void,
                            COUNT(*) FILTER (WHERE status = 'discard')   AS discard
                        FROM orders
                        WHERE time_created_at >= $1 AND time_created_at < $2
                        GROUP BY sales_hour
                        ORDER BY sales_hour;
    `;
    const result = await pool.query(sql, [start, end]);
    console.log(result.rows);
    return result.rows;
}

// Helper function
// Encode an opaque cursor (base64 of JSON).
// Simply put, this cursor can be used to store a position.
// The position will be encoded. In a sense, it's like hashing database row position.
// Needed for pagination where there is no consistent "indexing" term to work with.
function encodeCursor(obj) {
    return Buffer.from(JSON.stringify(obj)).toString('base64url');
}

// Helper function
// Decode an opaque cursor (base64 of JSON).
function decodeCursor(cursor) {
    // Returning null indicates "start from the beginning."
    if (!cursor) {
        return null;
    }
    try {
        const obj = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));

        // Validate against the shape encodeCursor produces.
        if (!obj || typeof obj !== 'object' || typeof obj.sortChoice !== 'string' || typeof obj.timeChoice !== 'string'
            || !obj.lastValues || typeof obj.lastValues !== 'object')
        {
            return null;
        }
        return obj;
    }
    catch {
        // Catch a malformed cursor.
        return null;
    }
}

// Whitelisted sorting map.
const SORT_MAP = {
    id_order_asc: {col: 'id_order', dir: 'ASC'},
    id_order_desc: {col: 'id_order', dir: 'DESC'},
    time_asc: {col: 'time_created_at', dir: 'ASC'},
    time_desc: {col: 'time_created_at', dir: 'DESC'},
    total_asc: {col: 'total_spent', dir: 'ASC'},
    total_desc: {col: 'total_spent', dir: 'DESC'},
};

// Whitelisted time (ranges) map.
// These are actual PostgreSQL expressions. Relative ranges, fast filtering. Nice!
const TIME_MAP = {
    all_time: () => null,
    last_24hr: () => "NOW() - INTERVAL '24 hours'",
    last_7d: () => "NOW() - INTERVAL '7 days'",
    last_30d: () => "NOW() - INTERVAL '30 days'",
};

export async function getOrderHistory(sortChoice, timeChoice, cursor, limit=25) {
    // Validate sortChoice against its whitelist.
    const sort = SORT_MAP[sortChoice];
    if (!sort) {
        throw new Error(`Invalid sortChoice: ${sortChoice}`);
    }
    const { col, dir } = sort;

    // Validate timeChoice against its whitelist.
    if(!(timeChoice in TIME_MAP)) {
        throw new Error(`Invalid timeChoice: ${timeChoice}`);
    }

    // Clamp pageSize to a range between 1 and 100.
    // Default to 25 if limit is invalid.
    const pageSize = Math.min(Math.max(Number(limit) || 25, 1), 100);
    const fetchLimit = pageSize + 1;

    // Resolve cursor.
    // Cursor resets if sortChoice or timeChoice have changed since a previous pagination.
    let decoded = cursor ? decodeCursor(cursor) : null;
    if (decoded && (decoded.sortChoice !== sortChoice || decoded.timeChoice !== timeChoice)) {
        // Set decoded cursor to null to indicate cursor must be reset.
        decoded = null;
    }

    const op = dir === 'ASC' ? '>' : '<';

    // Build query dynamically.
    const params = [];
    const whereClauses = [];

    // Time filter
    const lowerBoundExpr = TIME_MAP[timeChoice]();
    if (lowerBoundExpr !== null) {
        // Time filtering uses the SQL interval expression form.
        whereClauses.push(`time_created_at >= ${lowerBoundExpr} AND time_created_at <= NOW()`);
    }

    // Keyset predicate (used when there is a valid cursor)
    if (decoded && decoded.lastValues) {
        const { col: lastCol, id_order: lastId } = decoded.lastValues;
        params.push(lastCol, lastId);
        whereClauses.push(`(${col}, id_order) ${op} ($${params.length - 1}, $${params.length})`);
    }

    const whereSql = whereClauses.length ? `WHERE ${whereClauses.join(' AND ')}` : '';
    params.push(fetchLimit);

    const sql = `
           SELECT id_order,
                  status,
                  ticket_number,
                  total_spent,
                  time_created_at,
                  
                  id_drink,
                  id_toppings
           FROM orders o
           ${whereSql}
           ORDER BY o.${col} ${dir}, o.id_order ${dir}
           LIMIT $${params.length}
    `;

    console.log('--- ORDER HISTORY SQL ---');
    console.log(sql);
    console.log('params:', params);

    const result = await pool.query(sql, params);

    const rows = await Promise.all(
        result.rows.map(async (row)=> {
            const drinkRows = await getDrinkName(row.id_drink);
            const toppingRows = await getToppingNames(row.id_toppings);

            const drinkName= drinkRows[0]?.name ?? 'Unknown drink';
            const toppingNames = toppingRows.map(r => r.name); // array of strings

            const name= `${drinkName}`
                + (toppingNames.length ? `\n ${toppingNames.join(', ')}` : '');

            return { ...row, name };
        })
    );

    // Compute hasMore, which indicates if there are further pages to be retrieved.
    const hasMore = rows.length > pageSize;
    const data = hasMore ? rows.slice(0, pageSize) : rows;

    // Build nextCursor from the row just returned.
    let nextCursor = null;
    if (hasMore && data.length > 0) {
        const lastRow = data[data.length - 1];
        nextCursor = encodeCursor({
            sortChoice,
            timeChoice,
            lastValues: { col: lastRow[col], id_order: lastRow.id_order }
        });
    }

    return { data, nextCursor, hasMore };
}

export async function getDrinksAndToppingsSalesReport(startDate, endDate) {
    // Date_input is in format 'YYYY-MM-DD'.
    const zone = 'America/Chicago';

    // Parse the date string as a calendar day in Central Time
    const tempStart = DateTime.fromISO(startDate, { zone });
    const tempEnd = DateTime.fromISO(endDate, { zone });

    if (tempStart > tempEnd) {
        throw new Error(`Invalid date input: ${startDate}`);
    }

    // .toJSDate() gives a native Date (absolute instant) for the pg driver
    const start = tempStart.startOf('day').toJSDate();
    const end = tempEnd.endOf('day').toJSDate();

    const sql = `(
        SELECT
            d.id_drink AS id,
            d.name || ' [Drink]' AS name,
            COUNT(o.id_order) AS total_sold,
            COALESCE(SUM(o.total_spent), 0) AS sales_derived_from,
            0 AS sort_group
        FROM menu_drinks d
        LEFT JOIN orders o
            ON o.id_drink = d.id_drink
                AND o.time_created_at >= $1
                AND o.time_created_at <  $2
        GROUP BY d.id_drink, d.name
    )
    UNION ALL
    (
        SELECT
            t.id_topping AS id,
        t.name || ' [Topping]' AS name,
        COUNT(oe.id_order) AS total_sold,
        COALESCE(SUM(oe.total_spent), 0) AS sales_derived_from,
        1 AS sort_group
        FROM menu_toppings t
        LEFT JOIN (
            SELECT o.id_order, o.total_spent, tid AS id_topping
            FROM orders o, unnest(o.id_toppings) AS tid
                WHERE o.time_created_at >= $1
                    AND o.time_created_at <  $2
        ) oe ON oe.id_topping = t.id_topping
    GROUP BY t.id_topping, t.name
    )
    ORDER BY sort_group, total_sold DESC;
    `;

    const result = await pool.query(sql, [start, end]);
    return result.rows;
}

export async function getEdibleInvSalesReport(startDate, endDate) {
    // Date_input is in format 'YYYY-MM-DD'.
    const zone = 'America/Chicago';

    // Parse the date string as a calendar day in Central Time
    const tempStart = DateTime.fromISO(startDate, { zone });
    const tempEnd = DateTime.fromISO(endDate, { zone });

    if (tempStart > tempEnd) {
        throw new Error(`Invalid date input: ${startDate}`);
    }

    // .toJSDate() gives a native Date (absolute instant) for the pg driver
    const start = tempStart.startOf('day').toJSDate();
    const end = tempEnd.endOf('day').toJSDate();

    const sql = `
        SELECT
            e.id_edible,
            e.name,
            COUNT(usage.id_edible) AS servings_consumed
        FROM inv_edible e
        LEFT JOIN (
        -- DRINK SIDE: each order's drink -> all linked edibles (+1 each)
            SELECT dj.id_edible
            FROM orders o
            JOIN join_menu_drinks_and_inv_edible dj
              ON dj.id_drink = o.id_drink          -- NULL id_drink simply won't match
            WHERE o.time_created_at >= $1
              AND o.time_created_at <  $2

        UNION ALL

        -- TOPPING SIDE: each topping in the order's array -> its one edible (+1 each)
        SELECT tj.id_edible
        FROM orders o
        CROSS JOIN LATERAL unnest(o.id_toppings) AS ot(id_topping)
        JOIN join_menu_toppings_and_inv_edible tj
          ON tj.id_topping = ot.id_topping
        WHERE o.time_created_at >= $1
          AND o.time_created_at <  $2
        ) AS usage
          ON usage.id_edible = e.id_edible
          GROUP BY e.id_edible, e.name
          ORDER BY e.name;
    `;

    const result = await pool.query(sql, [start, end]);
    return result.rows;
}

export async function getNonedibleInvSalesReport(startDate, endDate) {
    // Date_input is in format 'YYYY-MM-DD'.
    const zone = 'America/Chicago';

    // Parse the date string as a calendar day in Central Time
    const tempStart = DateTime.fromISO(startDate, { zone });
    const tempEnd = DateTime.fromISO(endDate, { zone });

    if (tempStart > tempEnd) {
        throw new Error(`Invalid date input: ${startDate}`);
    }

    // .toJSDate() gives a native Date (absolute instant) for the pg driver
    const start = tempStart.startOf('day').toJSDate();
    const end = tempEnd.endOf('day').toJSDate();

    const sql = `
        SELECT
            n.id_nonedible,
            n.name,
            COUNT(o.id_order) AS total_used
        FROM inv_nonedible n
                 LEFT JOIN orders o
                           ON n.name IN ('Lids', 'Cups', 'Straws', 'Lid Covers')
                               AND o.time_created_at >= $1
                               AND o.time_created_at <  $2
        GROUP BY n.id_nonedible, n.name
        ORDER BY n.name;
    `;

    const result = await pool.query(sql, [start, end]);
    return result.rows;
}