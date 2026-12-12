import { Router } from 'express'
import * as q from '../queries/inventory.js'

const router = Router();


// router.get('/', async (req, res) => res.json(await q.getOrders()));
// router.post('/', async (req, res) => res.json(await q.createOrder(req.body)));
// router.patch('/:id/complete', async (req, res) => res.json(await q.completeOrder(req.params.id)));
// router.delete('/:id', async (req, res) => res.json(await q.cancelOrder(req.params.id)));
// changeitem

// inv edible view
// Append '/ediblels' to the server's path to retrieve this function.
router.get('/ediblels', async (req, res) => {
    res.json(await q.getAllInvEdible())
});

// inv nonedible view
// Append '/nonediblels' to the server's path to retrieve this function.
router.get('/nonediblels', async (req, res) => {
    res.json(await q.getAllInvNonedible())
});

// add Edible item
// Append '/addEdible' to the server's path to retrieve this function.
router.post('/addEdible', async (req, res) => {
    res.json(await q.addEdible(req.body));
});

// add Nonedible item
// Append '/addNonedible' to the server's path to retrieve this function.
router.post('/addNonedible', async (req, res) => {
    res.json(await q.addNonedible(req.body));
});

// update Edible item's amount
// Append '/updateEdible' to the server's path to retrieve this function.
router.patch('/updateEdible/:name', async (req, res) => {
    res.json(await q.updateEdibleAmountByName(req.params.name, req.body));
});

// update Nonedible item's amount
// Append '/updateNonedible' to the server's path to retrieve this function.
router.patch('/updateNonedible/:name', async (req, res) => {
    res.json(await q.updateNonedibleAmountByName(req.params.name, req.body));
});

// delete Edible item
// Append '/deleteEdible/:id' to the server's path to retrieve this function.
router.delete('/deleteEdible/:id', async (req, res) => {
    res.json(await q.deleteEdible(req.params.id));
});

// delete Nonedible item
// Append '/deleteNonEdible/:id' to the server's path to retrieve this function.
router.delete('/deleteNonEdible/:id', async (req, res) => {
    res.json(await q.deleteNonedible(req.params.id));
});


export default router;