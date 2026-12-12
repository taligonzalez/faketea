import { Router } from 'express'
// import * as q from '../queries/orders.js'
import * as q from '../queries/reports.js';

const router = Router();


// router.get('/', async (req, res) => res.json(await q.getOrders()));
// router.post('/', async (req, res) => res.json(await q.createOrder(req.body)));
// router.patch('/:id/complete', async (req, res) => res.json(await q.completeOrder(req.params.id)));
// router.delete('/:id', async (req, res) => res.json(await q.cancelOrder(req.params.id)));

// view orders
// router.get('/orders', async (req, res) => res.json(await q.getOrders(req.query.limit))); //not tested

// Order History reporting
router.get('/history', async (req, res) => {
   try {
       const {
           sort = 'id_order_asc',
           time = 'all_time',
           cursor,
           limit,
       } = req.query;

       const result = await q.getOrderHistory(sort, time, cursor, limit);

       // result = { data, nextCursor, hasMore }
       res.json(result);
   }
   catch (err) {
       console.error('GET /history failed:', err);
       res.status(500).json({ error: 'Failed to fetch order history.' });
   }
});

// update order's status
// Append '/updateOrderStatus' to the server's path to retrieve this function.
router.patch('/updateOrderStatus/:id', async (req, res) => {
    res.json(await q.updateOrderStatus(req.params.id, req.body));
});

export default router;