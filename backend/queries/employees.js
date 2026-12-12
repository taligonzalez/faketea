// Handles all queries relating to employees, managing all employee records.
import pool from '../db.js';

export async function getAllEmployees() {
    const result = await pool.query(`SELECT * FROM employees ORDER BY id_employee ASC`);
    return result.rows;
}

export async function getEmployeeByID(id_employee) {
    const result = await pool.query(`SELECT * FROM employees WHERE id_employee = $1`, [id_employee]);
    return result.rows;
}

// Adding employees is safe from asynchronicity, because id_employee is atomic.
export async function addEmployee(fields){
    const {name, position, phone_number, current_pay_rate, hours_worked_for_week} = fields;
    //convert fields from strings into appropriate types
    const current_pay_rate_num = Number(current_pay_rate);
    const hours_worked_for_week_num = Number(hours_worked_for_week);
    
    const client = await pool.connect();
    try {
        // Initiate a transaction on the current client.
        await client.query('BEGIN');

        // const sql1 = `SELECT setval(
        //                 pg_get_serial_sequence('employees', 'id_employee'),
        //                 COALESCE((SELECT MAX(id_employee) FROM employees), 0) + 1,
        //                 false)`;

        // await client.query(sql1);

        const sql2 = `INSERT INTO employees (name, position, phone_number, current_pay_rate, 
                            hours_worked_for_week) VALUES ($1, $2, $3, $4, $5)`;

        await client.query(sql2, [name, position, phone_number, current_pay_rate_num, hours_worked_for_week_num]);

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

// Update an employee in the table. For any attribute not provided, the existing attribute remains unchanged.
// No employee attribute can take the value NULL.
export async function updateEmployee (id_employee, fields) {
    const {name, position, phone_number, current_pay_rate, hours_worked_for_week} = fields;

    if (Number.isNaN(id_employee)) {
        return;
    }

    try {
        const sql = `UPDATE employees SET name = COALESCE($2, name), position = COALESCE($3, position), 
                     phone_number = COALESCE($4, phone_number), current_pay_rate = COALESCE($5, current_pay_rate), 
                     hours_worked_for_week = COALESCE($6, hours_worked_for_week) WHERE id_employee = $1`;
        await pool.query(sql, [id_employee, name ?? null, position ?? null, phone_number ?? null,
            current_pay_rate ?? null, hours_worked_for_week ?? null]);
    }
    catch (err) {
        throw err;
    }
}

// Default PostgreSQL behavior makes this safe from asynchronicity.
export async function deleteEmployee(id_employee)  {
    await pool.query(`DELETE FROM employees WHERE id_employee = $1`, [id_employee]);
}