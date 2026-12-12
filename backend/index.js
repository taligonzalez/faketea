import './loadEnv.js';
import express from 'express';
import cors from 'cors';
import menuRoutes from './routes/menu.js';
import orderRoutes from './routes/orders.js';
import inventoryRoutes from './routes/kitchenInventory.js';
import managerMainRoutes from './routes/managerMainRouter.js';
import managerEmployeesRoutes from './routes/managerEmployeesRouter.js';
import managerEditInventoryRoutes from './routes/managerEditInventoryRouter.js';
import managerXReportRoute from './routes/managerXReportRouter.js';
import managerOrderHistoryRoutes from './routes/managerOrderHistoryRouter.js';
import managerSalesReportRoutes from './routes/managerSalesReportRouter.js';
import managerEditMenuRoutes from './routes/managerEditMenuRouter.js';
import translateRoutes from './routes/translate.js';
import chatbotRoutes from './routes/chatbot.js';
import translationsRouter from './routes/translations.js';
import weatherRoute from './routes/weather.js';
import rewardsRoute from './routes/rewardsRouter.js';

const app = express()
const port = 3001

app.use(cors())
app.use(express.json());
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/inventory', inventoryRoutes);

app.use('/api/managerMain', managerMainRoutes);
app.use('/api/managerEmployees', managerEmployeesRoutes);
app.use('/api/managerEditInventory', managerEditInventoryRoutes);
app.use('/api/managerXReport', managerXReportRoute);
app.use('/api/managerOrderHistory', managerOrderHistoryRoutes);
app.use('/api/managerSalesReport', managerSalesReportRoutes)
app.use('/api/managerEditMenu', managerEditMenuRoutes);
app.use('/api/translate', translateRoutes);
app.use('/api/translations', translationsRouter);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/weather', weatherRoute);
app.use('/api/rewards', rewardsRoute);

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
})

app.get('/', (req, res) => {
    res.status(200).send('Hello World!');
})

app.listen(port, () => {
    console.log(`App running on port ${port}.`);
})