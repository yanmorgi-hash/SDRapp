import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initStorage } from './services/storageService.js';
import campaignsRouter from './routes/campaigns.js';
import icpsRouter from './routes/icps.js';
import personasRouter from './routes/personas.js';
import accountsRouter from './routes/accounts.js';
import stakeholdersRouter from './routes/stakeholders.js';
import uploadsRouter from './routes/uploads.js';
import errorHandler from './middleware/errorHandler.js';

initStorage();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/campaigns', campaignsRouter);
app.use('/api/icps', icpsRouter);
app.use('/api/personas', personasRouter);
app.use('/api/accounts', accountsRouter);
app.use('/api/stakeholders', stakeholdersRouter);
app.use('/api/uploads', uploadsRouter);

app.use(errorHandler);

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
