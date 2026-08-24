const ledgerBody = document.querySelector('#ledger-body');
const purchaseOrderItemSelect = document.querySelector('#purchase-order-item-select');
const ledgerItemName = document.querySelector('#ledger-item-name');
const ledgerItemCode = document.querySelector('#ledger-item-code');
const ledgerDescription = document.querySelector('#ledger-description');
const ledgerUnit = document.querySelector('#ledger-unit');
let purchaseOrders = [];
let purchaseOrderItems = [];

async function loadPurchaseOrders() {
  try {
    const selectedValue = purchaseOrderItemSelect.value;
    const response = await fetch(`/api/purchase-orders?_=${Date.now()}`, { cache: 'no-store' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to load purchase orders.');
    purchaseOrders = data.purchaseOrders;
    const allItems = purchaseOrders.flatMap((purchaseOrder) => purchaseOrder.items);
    purchaseOrderItems = [...new Map(allItems.map((item) => [
      `${item.itemName}\u0000${item.description}`,
      item
    ])).values()];
    purchaseOrderItemSelect.replaceChildren(new Option('Select item', ''));
    purchaseOrderItems.forEach((item, index) => {
      const itemLabel = item.itemName || 'Unnamed item';
      const descriptionLabel = item.description || 'No description';
      purchaseOrderItemSelect.appendChild(new Option(`${itemLabel} - ${descriptionLabel}`, String(index)));
    });
    purchaseOrderItemSelect.value = selectedValue;
    purchaseOrderItemSelect.disabled = purchaseOrderItems.length === 0;
    if (selectedValue) applyPurchaseOrderItem();
  } catch (error) {
    purchaseOrderItemSelect.replaceChildren(new Option(error.message, ''));
  }
}

function createLedgerRow() {
  const row = ledgerBody.querySelector('tr').cloneNode(true);
  row.querySelectorAll('input').forEach((input) => { input.value = ''; });
  return row;
}

function applyPurchaseOrderItem() {
  const selectedItem = purchaseOrderItems[Number(purchaseOrderItemSelect.value)];
  if (!selectedItem) return;
  const matches = purchaseOrders.flatMap((purchaseOrder) => purchaseOrder.items
    .filter((item) => item.itemName === selectedItem.itemName && item.description === selectedItem.description)
    .map((item) => ({ purchaseOrder, item })));
  if (!matches.length) return;

  ledgerItemName.value = selectedItem.itemName || selectedItem.description || '';
  ledgerItemCode.value = selectedItem.itemNumber || '';
  ledgerDescription.value = selectedItem.description || '';
  ledgerUnit.value = selectedItem.unit || '';
  while (ledgerBody.rows.length < matches.length) ledgerBody.appendChild(createLedgerRow());
  while (ledgerBody.rows.length > matches.length) ledgerBody.deleteRow(-1);
  matches.forEach(({ purchaseOrder, item }, index) => {
    const row = ledgerBody.rows[index];
    row.querySelector('.reference').value = purchaseOrder.poNumber || `PO #${purchaseOrder.id}`;
    row.querySelector('[name="date[]"]').value = purchaseOrder.poDate ? String(purchaseOrder.poDate).slice(0, 10) : '';
    row.querySelector('.receipt-qty').value = item.quantity ?? '';
    row.querySelector('.receipt-cost').value = item.unitCost ?? '';
  });
  calculateLedger();
}

purchaseOrderItemSelect.addEventListener('change', applyPurchaseOrderItem);
loadPurchaseOrders();
window.addEventListener('pageshow', loadPurchaseOrders);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) loadPurchaseOrders();
});

function calculateRow(row, previousBalance) {
  const receiptQuantity = Number(row.querySelector('.receipt-qty')?.value || 0);
  const receiptCost = Number(row.querySelector('.receipt-cost')?.value || 0);
  const issueQuantity = Number(row.querySelector('.issue-qty')?.value || 0);
  const issueCost = Number(row.querySelector('.issue-cost')?.value || 0);
  const receiptTotal = receiptQuantity * receiptCost;
  const issueTotal = issueQuantity * issueCost;
  const balanceQuantity = previousBalance.quantity + receiptQuantity - issueQuantity;
  const balanceTotal = previousBalance.total + receiptTotal - issueTotal;
  const balanceCost = balanceQuantity ? balanceTotal / balanceQuantity : 0;

  row.querySelector('.receipt-total').value = receiptTotal.toFixed(2);
  row.querySelector('.issue-total').value = issueTotal ? issueTotal.toFixed(2) : '';
  row.querySelector('.balance-qty').value = balanceQuantity ? balanceQuantity.toFixed(3) : '';
  row.querySelector('.balance-cost').value = balanceCost ? balanceCost.toFixed(2) : '';
  row.querySelector('.balance-total').value = balanceTotal ? balanceTotal.toFixed(2) : '';
  return { quantity: balanceQuantity, total: balanceTotal };
}

function calculateLedger() {
  let balance = { quantity: 0, total: 0 };
  ledgerBody.querySelectorAll('tr').forEach((row) => { balance = calculateRow(row, balance); });
}

ledgerBody.addEventListener('input', calculateLedger);
document.querySelector('#print-report').addEventListener('click', () => window.print());
