import { Router } from 'express'
import * as queries from '../queries/menu.js'

const router = Router();


// router.get('/', async (req, res) => res.json(await q.getOrders()));
// router.post('/', async (req, res) => res.json(await q.createOrder(req.body)));
// router.patch('/:id/complete', async (req, res) => res.json(await q.completeOrder(req.params.id)));
// router.delete('/:id', async (req, res) => res.json(await q.cancelOrder(req.params.id)));

// add drink
router.post('/adddrink', async (req, res) => res.json(await queries.addDrink(req.body)));

// add topping
router.post('/addtopping', async (req, res) => res.json(await queries.addTopping(req.body)));

router.get('/getdrinks', async (req, res) => {
    res.json(await queries.getDrinks());
});
router.get('/gettoppings', async (req, res) => {
    res.json(await queries.getToppings());
});
router.get('/getingredientsbydrinkname', async (req, res) => {
    res.json(await queries.getIngredientsByDrinkName());
});

// update drink
router.put('/updatedrink/:id', async (req, res) => {    
    try {
        await queries.updateDrink(req.params.id, req.body);
        res.json({ success: true });
    } catch (err) {
        console.error('Error updating drink:', err);
        res.status(500).json({ error: 'Failed to update drink' });
    }
});

// update topping
router.put('/updatetopping/:id', async (req, res) => {    
    try {
        await queries.updateTopping(req.params.id, req.body);
        res.json({ success: true });
    } catch (err) {
        console.error('Error updating topping:', err);
        res.status(500).json({ error: 'Failed to update topping' });
    }
});

// delete topping
router.delete('/deletetopping/:id', async (req, res) => {
    try {
        await queries.deleteTopping(req.params.id);
        res.json({ success: true });
    } catch (err) {
        console.error('Error deleting topping:', err);
        res.status(500).json({ error: 'Failed to delete topping' });
    }
});
// delete drink
router.delete('/deletedrink/:id', async (req, res) => {
    try {
        await queries.deleteDrink(req.params.id);
        res.json({ success: true });
    } catch (err) {
        console.error('Error deleting drink:', err);
        res.status(500).json({ error: 'Failed to delete drink' });
    }
});

export default router;