import { Router } from 'express';
import {
    getDrinkTranslations, getToppingTranslations, getHeadingTranslations, getTranslationLookup,
    saveDrinkTranslation, saveToppingTranslation
} from '../queries/translations.js';

const router = Router();

router.get('/drinks', async (req, res) => {
    try {
        res.json(await getDrinkTranslations(req.query.lang || 'es'));
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to load drink translations' });
    }
});

router.get('/toppings', async (req, res) => {
    try {
        res.json(await getToppingTranslations(req.query.lang || 'es'));
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to load topping translations' });
    }
});

router.get('/headings', async (req, res) => {
    try {
        res.json(await getHeadingTranslations(req.query.lang || 'es'));
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to load heading translations' });
    }
});

router.get('/lookup', async (req, res) => {
    try {
        res.json(await getTranslationLookup(req.query.lang || 'es'));
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to load translations' });
    }
});

// Save one language's name for a drink or topping (used by the Add/Edit screens).
// Body: { lang: 'es', name: 'Té clásico' }
router.put('/drinks/:id', async (req, res) => {
    try {
        await saveDrinkTranslation(Number(req.params.id), req.body.lang || 'es', req.body.name);
        res.json({ ok: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to save drink translation' });
    }
});

router.put('/toppings/:id', async (req, res) => {
    try {
        await saveToppingTranslation(Number(req.params.id), req.body.lang || 'es', req.body.name);
        res.json({ ok: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to save topping translation' });
    }
});

export default router;