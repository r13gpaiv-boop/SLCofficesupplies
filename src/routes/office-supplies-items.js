import { Router } from 'express';
import pool from '../config/database.js';

const router = Router();

router.get('/', async (_request, response, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, item_number AS itemNumber, item_name AS itemName, description, unit, unit_cost AS unitCost, quantity, amount FROM office_supply_items ORDER BY item_name ASC'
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
    const unitCost = Number(body.unitCost || 0);
    const quantity = Number(body.quantity || 0);

    if (!Number.isInteger(id) || id < 1 || !itemNumber || !itemName || !description || !unit || !Number.isFinite(unitCost) || unitCost < 0 || !Number.isFinite(quantity) || quantity < 0) {
      return response.status(400).json({ error: 'Item Code, Item Name, Description, and Unit are required.' });
    }

    const [result] = await pool.execute(
      `UPDATE office_supply_items
       SET item_number = ?, item_name = ?, description = ?, unit = ?, unit_cost = ?, quantity = ?, amount = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [itemNumber, itemName, description, unit, unitCost, quantity, unitCost * quantity, id]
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
    const unitCost = Number(body.unitCost);
    const quantity = Number(body.quantity);

    if (!itemNumber || !itemName || !description || !unit || !Number.isFinite(unitCost) || unitCost < 0 || !Number.isFinite(quantity) || quantity < 0) {
      return response.status(400).json({ error: 'Item No., Item Name, Description, Unit, Unit Cost, and Quantity are required.' });
    }

    const amount = unitCost * quantity;
    const [result] = await pool.execute(
      `INSERT INTO office_supply_items (item_number, item_name, description, unit, unit_cost, quantity, amount)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [itemNumber, itemName, description, unit, unitCost, quantity, amount]
    );

    return response.status(201).json({ message: 'Office supplies item saved.', item: { id: result.insertId, itemNumber, itemName, amount } });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return response.status(409).json({ error: 'That Item Code already exists. Use a new Item Code or edit the existing record.' });
    }
    return next(error);
  }
});

export default router;