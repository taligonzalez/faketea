import { Router } from 'express'
import * as q from '../queries/reports.js'

const router = Router();

// view sales
const date = new Date();
const date_string = date.toLocaleDateString('en-CA')

router.get('/xreport', async (req, res) => {
    res.json(await q.getXreportData(date_string))
});

export default router;