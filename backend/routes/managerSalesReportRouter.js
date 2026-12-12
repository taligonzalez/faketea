import { Router } from 'express'
import * as q from '../queries/reports.js'

const router = Router();

// Get the Drink and Toppings Sales Report
router.get('/drinksAndToppingsSalesReport', async (req, res) => {
    try {
        const {
            startDate = '',
            endDate = '',
        } = req.query;
        const result = await q.getDrinksAndToppingsSalesReport(startDate, endDate);
        res.json(result);
    }
    catch (err) {
        console.error('GET /drinksAndToppingsSalesReport failed:', err);
        res.status(500).json({ error: 'Failed to fetch drinks and toppings sales report.' });
    }
});

// Get the Edible Inventory Sales Report
router.get('/edibleInvSalesReport', async (req, res) => {
    try {
        const {
            startDate = '',
            endDate = '',
        } = req.query;
        const result = await q.getEdibleInvSalesReport(startDate, endDate);
        res.json(result);
    }
    catch (err) {
        console.error('GET /edibleInvSalesReport failed:', err);
        res.status(500).json({ error: 'Failed to fetch edible inventory sales report.' });
    }
});

// Get the Non-edible Inventory Sales Report
router.get('/nonedibleInvSalesReport', async (req, res) => {
    try {
        const {
            startDate = '',
            endDate = '',
        } = req.query;
        const result = await q.getNonedibleInvSalesReport(startDate, endDate);
        res.json(result);
    }
    catch (err) {
        console.error('GET /nonedibleInvSalesReport failed:', err);
        res.status(500).json({ error: 'Failed to fetch non-edible inventory sales report.' });
    }
});

export default router;