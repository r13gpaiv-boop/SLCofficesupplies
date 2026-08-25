import { Router } from 'express';
import pool from '../config/database.js';

const router = Router();

router.get('/', async (_request, response, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, item_number AS itemNumber, item_name AS itemName, description, unit FROM office_supply_items ORDER BY item_name ASC'
    );
    return response.json({ items: rows });
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', async (request, response, next) => {
  try {
    const id = Number(request.params.id);
    const body = request.body || {};
    const itemNumber = String(body.itemNumber || '').trim();
    const itemName = String(body.itemName || '').trim();
    const description = String(body.description || '').trim();
    const unit = String(body.unit || '').trim();

    if (!Number.isInteger(id) || id < 1 || !itemNumber || !itemName || !description || !unit) {
      return response.status(400).json({ error: 'Item Code, Item Name, Description, and Unit are required.' });
    }

    const [result] = await pool.execute(
      `UPDATE office_supply_items
       SET item_number = ?, item_name = ?, description = ?, unit = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [itemNumber, itemName, description, unit, id]
    );
    if (!result.affectedRows) return response.status(404).json({ error: 'Office supplies item not found.' });
    return response.json({ message: 'Office supplies item updated.' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return response.status(409).json({ error: 'That Item Code already belongs to another record.' });
    }
    return next(error);
  }
});

router.post('/', async (request, response, next) => {
  try {
    const body = request.body || {};
    const itemNumber = String(body.itemNumber || '').trim();
    const itemName = String(body.itemName || '').trim();
    const description = String(body.description || '').trim();
    const unit = String(body.unit || '').trim();

    if (!itemNumber || !itemName || !description || !unit) {
      return response.status(400).json({ error: 'Item No., Item Name, Description, and Unit are required.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO office_supply_items (item_number, item_name, description, unit)
       VALUES (?, ?, ?, ?)`,
      [itemNumber, itemName, description, unit]
    );

    return response.status(201).json({ message: 'Office supplies item saved.', item: { id: result.insertId, itemNumber, itemName } });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return response.status(409).json({ error: 'That Item Code already exists. Use a new Item Code or edit the existing record.' });
    }
    return next(error);
  }
});

export default router;