import { Router } from 'express';
import { getOutOfStock, getRunningLow} from '../queries/outOfStock.js';

const router = Router();

// Out Of Stock
// Append '/out-of-stock' to the server's path to retrieve this function. (/api/inventory/out-of-stock)
router.get('/out-of-stock', async (req, res) => {
    res.json(await getOutOfStock());
});

// Running Low
// Append '/running-low' to the server's path to retrieve this function.  (/api/inventory/running-low)
router.get('/running-low', async (req, res) => {
    res.json(await getRunningLow());
});


export default router;
