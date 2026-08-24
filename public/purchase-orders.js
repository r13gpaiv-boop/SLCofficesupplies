const purchaseOrderList = document.querySelector('#purchase-order-list');
const listStatus = document.querySelector('#list-status');

const addCell = (row, value) => {
  const cell = row.insertCell();
  cell.textContent = value || '-';
};

const formatDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
};

const formatAmount = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '-';
};

const itemValues = (purchaseOrder, property, formatter = (value) => value) => (
  purchaseOrder.items.map((item, index) => formatter(item[property], index, item)).filter(Boolean).join('\n')
);

const addActions = (row, purchaseOrder) => {
  const cell = row.insertCell();
  cell.className = 'purchase-order-actions-cell';

  const editLink = document.createElement('a');
  editLink.className = 'row-action edit-action';
  editLink.href = `/Purchase%20Order%20Report.html?id=${encodeURIComponent(purchaseOrder.id)}`;
  editLink.textContent = 'Edit';
  cell.appendChild(editLink);

  const deleteButton = document.createElement('button');
  deleteButton.className = 'row-action delete-action';
  deleteButton.type = 'button';
  deleteButton.textContent = 'Delete';
  deleteButton.addEventListener('click', async () => {
    if (!window.confirm(`Delete purchase order ${purchaseOrder.poNumber || `#${purchaseOrder.id}`}?`)) return;
    deleteButton.disabled = true;
    try {
      const response = await fetch(`/api/purchase-orders/${purchaseOrder.id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to delete purchase order.');
      row.remove();
      listStatus.textContent = data.message;
    } catch (error) {
      listStatus.textContent = error.message;
      listStatus.className = 'list-status error';
      deleteButton.disabled = false;
    }
  });
  cell.appendChild(deleteButton);
};

const loadPurchaseOrders = async () => {
  try {
    const response = await fetch('/api/purchase-orders');
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to load purchase orders.');

    purchaseOrderList.replaceChildren();
    data.purchaseOrders.forEach((purchaseOrder) => {
      const row = purchaseOrderList.insertRow();
      addCell(row, purchaseOrder.poNumber);
      addCell(row, formatDate(purchaseOrder.poDate));
      addCell(row, purchaseOrder.supplier);
      addCell(row, purchaseOrder.address);
      addCell(row, purchaseOrder.tin);
      addCell(row, purchaseOrder.itemCount);
      addCell(row, purchaseOrder.items.map((item) => item.itemName).filter(Boolean).join('\n'));
      addCell(row, purchaseOrder.items.map((item) => item.description).filter(Boolean).join('\n'));
      addCell(row, itemValues(purchaseOrder, 'quantity', (value) => formatAmount(value)));
      addCell(row, itemValues(purchaseOrder, 'unitCost', (value) => formatAmount(value)));
      addCell(row, itemValues(purchaseOrder, 'quantity', (value, _index, item) => formatAmount(Number(value) * Number(item.unitCost))));
      addCell(row, purchaseOrder.purpose);
      addCell(row, formatAmount(purchaseOrder.totalAmount));
      addActions(row, purchaseOrder);
    });

    listStatus.textContent = data.purchaseOrders.length
      ? `${data.purchaseOrders.length} purchase order${data.purchaseOrders.length === 1 ? '' : 's'} found.`
      : 'No purchase orders saved yet.';
  } catch (error) {
    listStatus.textContent = error.message;
    listStatus.className = 'list-status error';
  }
};

loadPurchaseOrders();