// Routes for orders, communicates with the queries and handles any errors that may occur
import { Router } from 'express';
import { createOrder, getPendingOrders, completeOrder } from '../queries/orders.js';


const router = Router();

router.post('/', async (req, res) => {
    const { items, tipPercent = 0 } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Order has no items' });
    }
    res.status(201).json(await createOrder(items, Number(tipPercent)));
})

// Pending Orders
// Append '/pending-orders' to the server's path to retrieve this function.  (/api/orders/pending-orders)
router.get('/pending-orders', async (req,res)=> {
    res.json(await getPendingOrders());
});


// Complete Order
// Append '/complete-order' to the server's path to retrieve this function.  (/api/orders/complete-order)
router.patch('/complete-order', async (req,res)=> {
    const {ordIds} = req.body;
    if(!Array.isArray(ordIds) || ordIds.length === 0){
         return res.status(400).json({ error: 'No order to complete' });
    }
    res.json(await completeOrder(ordIds));
});

export default router;
