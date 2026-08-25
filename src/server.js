import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import authRouter from './routes/auth.js';
import healthRouter from './routes/health.js';
import suppliersRouter from './routes/suppliers.js';
import purchaseOrdersRouter from './routes/purchase-orders.js';
import officeSuppliesItemsRouter from './routes/office-supplies-items.js';
import pool from './config/database.js';

const app = express();
const port = Number(process.env.PORT) || 3000;
const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);
const publicDirectory = path.join(currentDirectory, '../public');

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use(express.static(publicDirectory));

app.get('/', (_request, response) => {
  response.sendFile(path.join(publicDirectory, 'index.html'));
});

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/suppliers', suppliersRouter);
app.use('/api/purchase-orders', purchaseOrdersRouter);
app.use('/api/office-supplies-items', officeSuppliesItemsRouter);

app.use((_request, response) => {
  response.status(404).json({ error: 'Not found' });
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ error: 'Internal server error' });
});

async function startServer() {
  const [columns] = await pool.execute(
    `SELECT COUNT(*) AS count
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'office_supply_items'
       AND column_name = 'unit_cost'`
  );
  if (!columns[0].count) {
    await pool.execute(
      `ALTER TABLE office_supply_items
       ADD COLUMN unit_cost DECIMAL(14, 2) NOT NULL DEFAULT 0 AFTER unit`
    );
  }

  const [poColumns] = await pool.execute(
    `SELECT COUNT(*) AS count
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'purchase_order_items'
       AND column_name = 'item_name'`
  );
  if (!poColumns[0].count) {
    await pool.execute(
      `ALTER TABLE purchase_order_items
       ADD COLUMN item_name VARCHAR(180) NOT NULL DEFAULT '' AFTER item_number`
    );
  }
  app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Unable to initialize the database schema.', error);
  process.exitCode = 1;
});