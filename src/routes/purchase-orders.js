import { Router } from 'express';
import pool from '../config/database.js';

const router = Router();

function text(value) {
  return String(value || '').trim();
}

function dateOrNull(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

router.get('/', async (_request, response, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT po.id, po.po_number AS poNumber, po.po_date AS poDate,
              s.supplier_name AS supplier, s.address, s.tin,
              po.purpose, po.total_amount AS totalAmount,
              COUNT(poi.id) AS itemCount
       FROM purchase_orders po
       JOIN suppliers s ON s.id = po.supplier_id
       LEFT JOIN purchase_order_items poi ON poi.purchase_order_id = po.id
       GROUP BY po.id, po.po_number, po.po_date, s.supplier_name, s.address, s.tin,
                po.purpose, po.total_amount
       ORDER BY po.created_at DESC`
    );

    const [itemRows] = await pool.execute(
      `SELECT poi.purchase_order_id AS purchaseOrderId,
              poi.item_number AS itemNumber,
              COALESCE(NULLIF(poi.item_name, ''), osi.item_name) AS itemName,
              poi.description,
              poi.quantity, poi.unit,
              poi.unit_cost AS unitCost, poi.amount
       FROM purchase_order_items poi
       LEFT JOIN office_supply_items osi ON osi.item_number = poi.item_number
       ORDER BY poi.id ASC`
    );

    const itemsByPurchaseOrder = new Map();
    itemRows.forEach((item) => {
      const items = itemsByPurchaseOrder.get(item.purchaseOrderId) || [];
      items.push(item);
      itemsByPurchaseOrder.set(item.purchaseOrderId, items);
    });

    rows.forEach((purchaseOrder) => {
      purchaseOrder.items = itemsByPurchaseOrder.get(purchaseOrder.id) || [];
    });
    return response.json({ purchaseOrders: rows });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', async (request, response, next) => {
  try {
    const purchaseOrderId = Number(request.params.id);
    if (!Number.isInteger(purchaseOrderId) || purchaseOrderId < 1) {
      return response.status(400).json({ error: 'A valid purchase order ID is required.' });
    }

    const [result] = await pool.execute('DELETE FROM purchase_orders WHERE id = ?', [purchaseOrderId]);
    if (!result.affectedRows) {
      return response.status(404).json({ error: 'Purchase order not found.' });
    }
    return response.json({ message: 'Purchase order deleted.' });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (request, response, next) => {
  try {
    const id = Number(request.params.id);
    const [rows] = await pool.execute(
      `SELECT po.*, s.supplier_name AS supplier, s.address, s.tin
       FROM purchase_orders po JOIN suppliers s ON s.id = po.supplier_id WHERE po.id = ?`, [id]
    );
    if (!rows.length) return response.status(404).json({ error: 'Purchase order not found.' });
    const [items] = await pool.execute(
      `SELECT poi.item_number AS itemNumber, COALESCE(NULLIF(poi.item_name, ''), osi.item_name) AS itemName, poi.description,
              poi.quantity, poi.unit, poi.unit_cost AS unitCost, poi.amount
       FROM purchase_order_items poi LEFT JOIN office_supply_items osi ON osi.item_number = poi.item_number
       WHERE poi.purchase_order_id = ? ORDER BY poi.id`, [id]
    );
    const row = rows[0];
    return response.json({ purchaseOrder: {
      id: row.id, supplier: row.supplier, address: row.address, tin: row.tin,
      poNumber: row.po_number, poDate: row.po_date, prNumber: row.pr_number, prDate: row.pr_date,
      gentlemen: row.gentlemen, deliveryPlace: row.delivery_place, deliveryDate: row.delivery_date,
      deliveryTerm: row.delivery_term, paymentTerm: row.payment_term, purpose: row.purpose,
      totalAmount: row.total_amount, conformeSignature: row.conforme_signature, conformeDate: row.conforme_date,
      fundsAvailable: row.funds_available, fundAmount: row.fund_amount, alobsNumber: row.alobs_number, items
    } });
  } catch (error) { return next(error); }
});

router.put('/:id', async (request, response, next) => {
  const connection = await pool.getConnection();
  let transactionStarted = false;
  try {
    const id = Number(request.params.id);
    const body = request.body || {};
    const supplier = text(body.supplier), address = text(body.address), tin = text(body.tin);
    const items = Array.isArray(body.items) ? body.items.map((item) => ({
      itemNumber: text(item.itemNumber), itemName: text(item.itemName), quantity: Number(item.quantity),
      unit: text(item.unit), description: text(item.description), unitCost: Number(item.unitCost)
    })) : [];
    if (!Number.isInteger(id) || id < 1 || !supplier || !address || !tin || !items.length || items.some((item) => (
      !item.itemNumber || !item.description || !item.unit || !Number.isFinite(item.quantity) || item.quantity < 0 || !Number.isFinite(item.unitCost) || item.unitCost < 0
    ))) return response.status(400).json({ error: 'Supplier and complete item description data are required.' });

    await connection.beginTransaction();
    transactionStarted = true;
    await connection.execute(
      `INSERT INTO suppliers (supplier_name, address, tin) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE supplier_name = VALUES(supplier_name), address = VALUES(address), updated_at = CURRENT_TIMESTAMP`, [supplier, address, tin]
    );
    const [supplierRows] = await connection.execute('SELECT id FROM suppliers WHERE tin = ? LIMIT 1', [tin]);
    if (!supplierRows.length) throw new Error('Supplier could not be found after saving.');
    const [result] = await connection.execute(
      `UPDATE purchase_orders SET supplier_id = ?, gentlemen = ?, po_number = ?, po_date = ?, pr_number = ?, pr_date = ?, delivery_place = ?, delivery_date = ?, delivery_term = ?, payment_term = ?, purpose = ?, total_amount = ?, conforme_signature = ?, conforme_date = ?, funds_available = ?, fund_amount = ?, alobs_number = ? WHERE id = ?`,
      [supplierRows[0].id, text(body.gentlemen), text(body.poNumber) || null, dateOrNull(body.poDate), text(body.prNumber) || null, dateOrNull(body.prDate), text(body.deliveryPlace), dateOrNull(body.deliveryDate), text(body.deliveryTerm), text(body.paymentTerm), text(body.purpose), Number(body.totalAmount) || 0, text(body.conformeSignature), dateOrNull(body.conformeDate), text(body.fundsAvailable), text(body.fundAmount), text(body.alobsNumber), id]
    );
    if (!result.affectedRows) {
      await connection.rollback();
      transactionStarted = false;
      return response.status(404).json({ error: 'Purchase order not found.' });
    }
    await connection.execute('DELETE FROM purchase_order_items WHERE purchase_order_id = ?', [id]);
    for (const item of items) await connection.execute(
      `INSERT INTO purchase_order_items (purchase_order_id, item_number, item_name, quantity, unit, description, unit_cost, amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, item.itemNumber, item.itemName, item.quantity, item.unit, item.description, item.unitCost, item.quantity * item.unitCost]
    );
    await connection.commit();
    return response.json({ message: 'Purchase order updated.' });
  } catch (error) {
    if (transactionStarted) await connection.rollback();
    return next(error);
  } finally { connection.release(); }
});

router.post('/', async (request, response, next) => {
  const connection = await pool.getConnection();
  let transactionStarted = false;
  try {
    const body = request.body || {};
    const supplier = text(body.supplier);
    const address = text(body.address);
    const tin = text(body.tin);
    const items = Array.isArray(body.items) ? body.items : [];

    if (!supplier || !address || !tin) {
      return response.status(400).json({ error: 'Supplier, address, and TIN are required.' });
    }

    if (!items.length) {
      return response.status(400).json({ error: 'At least one purchase-order item is required.' });
    }

    const normalizedItems = items.map((item) => ({
      itemName: text(item.itemName),
      itemNumber: text(item.itemNumber),
      quantity: Number(item.quantity),
      unit: text(item.unit),
      description: text(item.description),
      unitCost: Number(item.unitCost)
    }));
    const invalidItem = normalizedItems.find((item) => (
      !item.itemNumber || !item.unit || !item.description
      || !Number.isFinite(item.quantity) || item.quantity < 0
      || !Number.isFinite(item.unitCost) || item.unitCost < 0
    ));

    if (invalidItem) {
      return response.status(400).json({ error: 'Each item needs an item code, quantity, unit, description, and valid unit cost.' });
    }

    await connection.beginTransaction();
    transactionStarted = true;
    await connection.execute(
      `INSERT INTO suppliers (supplier_name, address, tin)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE supplier_name = VALUES(supplier_name), address = VALUES(address), updated_at = CURRENT_TIMESTAMP`,
      [supplier, address, tin]
    );
    const [supplierRows] = await connection.execute('SELECT id FROM suppliers WHERE tin = ? LIMIT 1', [tin]);
    if (!supplierRows.length) {
      throw new Error('Supplier could not be found after saving.');
    }

    const [purchaseOrderResult] = await connection.execute(
      `INSERT INTO purchase_orders
       (supplier_id, gentlemen, po_number, po_date, pr_number, pr_date, delivery_place,
        delivery_date, delivery_term, payment_term, purpose, total_amount,
        conforme_signature, conforme_date, funds_available, fund_amount, alobs_number)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        supplierRows[0].id, text(body.gentlemen), text(body.poNumber) || null, dateOrNull(body.poDate),
        text(body.prNumber) || null, dateOrNull(body.prDate), text(body.deliveryPlace), dateOrNull(body.deliveryDate),
        text(body.deliveryTerm), text(body.paymentTerm), text(body.purpose), Number(body.totalAmount) || 0,
        text(body.conformeSignature), dateOrNull(body.conformeDate), text(body.fundsAvailable), text(body.fundAmount), text(body.alobsNumber)
      ]
    );

    for (const item of normalizedItems) {
      await connection.execute(
        `INSERT INTO purchase_order_items
         (purchase_order_id, item_number, item_name, quantity, unit, description, unit_cost, amount)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [purchaseOrderResult.insertId, item.itemNumber, item.itemName, item.quantity, item.unit, item.description, item.unitCost, item.quantity * item.unitCost]
      );
    }

    await connection.commit();
    return response.status(201).json({
      message: 'Purchase order saved.',
      purchaseOrder: { id: purchaseOrderResult.insertId, poNumber: text(body.poNumber) }
    });
  } catch (error) {
    if (transactionStarted) await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
});

export default router;