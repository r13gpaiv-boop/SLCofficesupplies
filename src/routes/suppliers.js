import { Router } from 'express';
import pool from '../config/database.js';

const router = Router();

router.get('/', async (_request, response, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, supplier_name AS name, address, tin FROM suppliers ORDER BY supplier_name ASC'
    );
    return response.json({ suppliers: rows });
  } catch (error) {
    return next(error);
  }
});

router.post('/', async (request, response, next) => {
  try {
    const { supplier, address, tin } = request.body;
    const name = String(supplier || '').trim();
    const supplierAddress = String(address || '').trim();
    const taxIdentificationNumber = String(tin || '').trim();

    if (!name || !supplierAddress || !taxIdentificationNumber) {
      return response.status(400).json({ error: 'Supplier, address, and TIN are required.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO suppliers (supplier_name, address, tin)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE supplier_name = VALUES(supplier_name), address = VALUES(address), updated_at = CURRENT_TIMESTAMP`,
      [name, supplierAddress, taxIdentificationNumber]
    );

    return response.status(201).json({
      message: 'Supplier saved.',
      supplier: { id: result.insertId, name, address: supplierAddress, tin: taxIdentificationNumber }
    });
  } catch (error) {
    return next(error);
  }
});

export default router;