// Routes for menu-related endpoints, communicates with the associated queries and handles any errors that may occur
import { Router } from 'express';
import { getDrinks, getToppings , getIngredientsByDrinkName, getIngredientIdsByDrinkId, getSoldOutDrinkNamesByCategory, getSoldOutToppingNames, getCategories} from '../queries/menu.js';

const router = Router();

// Append '/drinks' to the server's path to retrieve all the drinks on the drinks menu.
router.get('/drinks', async (req, res) => {
    res.json(await getDrinks());
})

// Append '/toppings' to the server's path to retrieve all toppings on the toppings menu.
router.get('/toppings', async (req, res) => {
    res.json(await getToppings());
})

// Append '/ingredients:drinkName' to the server's path to retrieve all ingredients inside the drink with the specified name.
router.get('/ingredients/:drinkName', async (req, res) => {
    const { drinkName } = req.params;
    res.json(await getIngredientsByDrinkName(drinkName));
})

router.get('/drink-ingredients/:drinkId', async (req, res) => {
    res.json(await getIngredientIdsByDrinkId(req.params.drinkId));
})

router.get('/soldout/:category', async (req, res) => {
    const { category } = req.params;
    res.json(await getSoldOutDrinkNamesByCategory(category));
})

router.get('/soldout-toppings', async (req, res) => {
    res.json(await getSoldOutToppingNames());
})

router.get('/drink-category', async (req, res) => {
    res.json(await getCategories());
})

export default router;
