import { Router } from 'express'
import * as queryInv from '../queries/inventory.js'
import { getSalesTotal, getSalesTotalDate } from '../queries/reports.js'
import { getRunningLowInvEdible, getRunningLowInvNonEdible, getOutOfStockInvEdible, getOutOfStockInvNonEdible } from '../queries/inventory.js'

const router = Router();


// router.get('/', async (req, res) => res.json(await q.getOrders()));
// router.post('/', async (req, res) => res.json(await q.createOrder(req.body)));
// router.patch('/:id/complete', async (req, res) => res.json(await q.completeOrder(req.params.id)));
// router.delete('/:id', async (req, res) => res.json(await q.cancelOrder(req.params.id)));


// out of stock view
// Append '/edibleout' to the server's path to retrieve this function.
router.get('/edibleout', async (req, res) => {
    res.json(await queryInv.getOutOfStockInvEdible())
});
// Append '/nonedibleout' to the server's path to retrieve this function.
router.get('/nonedibleout', async (req, res) => {
    res.json(await queryInv.getOutOfStockInvNonEdible())
});

// running low view
// Append '/ediblelow' to the server's path to retrieve this function
router.get('/ediblelow', async (req, res) => {
    res.json(await queryInv.getRunningLowInvEdible(400))
});
// Append '/nonediblelow' to the server's path to retrieve this function
router.get('/nonediblelow', async (req, res) => {
    res.json(await queryInv.getRunningLowInvNonEdible(400))
});

// today's sales
// Append '/todaysales' to the server's path to retrieve this function
router.get('/todaysales', async (req, res) => {
    const today = new Date().toLocaleDateString('en-CA');
    res.json({ total: (await getSalesTotalDate(today))[0]?.sum_total ? parseFloat((await getSalesTotalDate(today))[0].sum_total) : 0 });
});

// all sales
// Append '/totalsales' to the server's path to retrieve this function
router.get('/totalsales', async (req, res) => {
    res.json({ total: (await getSalesTotal())[0]?.sum_total ? parseFloat((await getSalesTotal())[0].sum_total) : 0 });
});

export default router;