const ledgerList = document.querySelector('#ledger-list');
const ledgerListStatus = document.querySelector('#ledger-list-status');

const addCell = (row, value) => {
  const cell = row.insertCell();
  cell.textContent = value || '-';
};

const formatNumber = (value, decimals) => {
  const number = Number(value);
  return Number.isFinite(number)
    ? number.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    : '-';
};

const formatDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
};

const loadLedgerCards = async () => {
  try {
    const response = await fetch(`/api/purchase-orders?_=${Date.now()}`, { cache: 'no-store' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to load ledger cards.');

    ledgerList.replaceChildren();
    const rows = data.purchaseOrders.flatMap((purchaseOrder) => purchaseOrder.items.map((item) => ({
      itemName: item.itemName,
      itemNumber: item.itemNumber,
      description: item.description,
      unit: item.unit,
      reference: purchaseOrder.poNumber || `PO #${purchaseOrder.id}`,
      date: purchaseOrder.poDate,
      quantity: Number(item.quantity) || 0,
      unitCost: Number(item.unitCost) || 0,
      amount: (Number(item.quantity) || 0) * (Number(item.unitCost) || 0)
    })));

    let balance = new Map();
    rows.forEach((entry) => {
      const key = `${entry.itemNumber}\u0000${entry.itemName}\u0000${entry.description}`;
      const previousQuantity = balance.get(key) || 0;
      entry.balanceQuantity = previousQuantity + entry.quantity;
      balance.set(key, entry.balanceQuantity);

      const row = ledgerList.insertRow();
      addCell(row, entry.itemName);
      addCell(row, entry.itemNumber);
      addCell(row, entry.description);
      addCell(row, entry.unit);
      addCell(row, entry.reference);
      addCell(row, formatDate(entry.date));
      addCell(row, formatNumber(entry.quantity, 3));
      addCell(row, formatNumber(entry.unitCost, 2));
      addCell(row, formatNumber(entry.amount, 2));
      addCell(row, formatNumber(entry.balanceQuantity, 3));
    });

    ledgerListStatus.textContent = rows.length
      ? `${rows.length} ledger entr${rows.length === 1 ? 'y' : 'ies'} found.`
      : 'No ledger entries saved yet.';
  } catch (error) {
    ledgerListStatus.textContent = error.message;
    ledgerListStatus.className = 'ledger-list-status error';
  }
};

loadLedgerCards();
window.addEventListener('pageshow', loadLedgerCards);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) loadLedgerCards();
});