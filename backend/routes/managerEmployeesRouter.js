// Routes for employee (cashier)-related endpoints, communicates with queries.
import { Router } from 'express';
import * as queries from '../queries/employees.js';

const router = Router();

// Append '/all' to the server's path to retrieve all employees.
router.get('/all', async (req, res) => {
    res.json(await queries.getAllEmployees());
});

// Append '/by:id' to the server's path to retrieve the employee with the chosen id.
router.get('/by:id', async (req, res) => {
    res.json(await queries.getEmployeeByID(req.params.id));
});

// Append '/add' to the server's path to add an employee, whose attributes you must provide.
router.post('/add', async (req, res) => {
    res.json(await queries.addEmployee(req.body));
});

// Append '/update/:id' to the server's path to update the employee with the chosen id.
// Used by the frontend's updateEmployee() in api.js.
router.put('/update/:id', async (req, res) => {
    try {
        await queries.updateEmployee(req.params.id, req.body);
        res.json({ success: true });
    } catch (err) {
        console.error('Error updating employee:', err);
        res.status(500).json({ error: 'Failed to update employee' });
    }
});

// Append '/delete:id' to the server's path to remove the employee with the chosen id   .
router.delete('/delete:id', async (req, res) => {
    res.json(await queries.deleteEmployee(req.params.id));
});

export default router;