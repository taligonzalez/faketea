import { Router } from 'express';
import fs from 'fs';
import translatePkg from '@google-cloud/translate';

const { v2 } = translatePkg;

const keyPath = process.env.GOOGLE_TRANSLATE_API;

const translate = new v2.Translate({ keyFilename: keyPath });

const router = Router();

router.post('/', async (req, res) => {
    try {
        const { texts, target } = req.body;
        if (!Array.isArray(texts) || !target) {
            return res.status(400).json({ error: 'texts (array) and target required' });
        }
        const [translations] = await translate.translate(texts, { to: target, format: 'text' });
        res.json({ translations });
    } catch (err) {
        console.error('Translation failed:', err);
        res.status(500).json({ error: 'Translation failed' });
    }
});

export default router;