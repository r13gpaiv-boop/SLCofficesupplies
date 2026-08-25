const itemsBody = document.querySelector('#items-body');
const addItemButton = document.querySelector('#add-item');
const totalAmount = document.querySelector('#total-amount');
const purchaseOrderForm = document.querySelector('#purchase-order-form');
const saveSupplierButton = document.querySelector('#save-supplier');
const savePurchaseOrderButton = document.querySelector('#save-purchase-order');
const supplierStatus = document.querySelector('#supplier-status');
const supplierSelect = document.querySelector('#supplier-select');
const supplierAddress = document.querySelector('#supplier-address');
const supplierTin = document.querySelector('#supplier-tin');
const deliveryDateOptions = document.querySelector('#delivery-date-options');
const editId = new URLSearchParams(window.location.search).get('id');
let officeSupplyItems = [];

function populateDeliveryDates() {
  const today = new Date();
  const endDate = new Date(today);
  endDate.setFullYear(endDate.getFullYear() + 1);
  const dates = [];

  for (const date = new Date(today); date <= endDate; date.setDate(date.getDate() + 1)) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const label = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    dates.push(new Option(label, label));
  }

  deliveryDateOptions.append(...dates);
}

populateDeliveryDates();

async function loadSuppliers() {
  try {
    const response = await fetch('/api/suppliers');
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to load suppliers.');
    data.suppliers.forEach((supplier) => {
      const option = document.createElement('option');
      option.value = supplier.name;
      option.textContent = supplier.name;
      option.dataset.address = supplier.address;
      option.dataset.tin = supplier.tin;
      supplierSelect.appendChild(option);
    });
    return data.suppliers;
  } catch (error) {
    supplierStatus.textContent = error.message;
    supplierStatus.className = 'status-error';
  }
}

supplierSelect.addEventListener('change', () => {
  const selected = supplierSelect.selectedOptions[0];
  supplierAddress.value = selected?.dataset.address || '';
  supplierTin.value = selected?.dataset.tin || '';
});

loadSuppliers();

async function loadOfficeSupplyItems() {
  try {
    const response = await fetch('/api/office-supplies-items');
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to load office supplies items.');
    officeSupplyItems = data.items;
    populateDescriptionSelects();
    populateUnitSelects();
    return officeSupplyItems;
  } catch (error) {
    supplierStatus.textContent = error.message;
    supplierStatus.className = 'status-error';
  }
}

function populateUnitSelects() {
  const units = [...new Set(officeSupplyItems.map((item) => item.unit).filter(Boolean))];
  document.querySelectorAll('.unit-select').forEach((select) => {
    const currentValue = select.value;
    select.innerHTML = '<option value="">Select unit</option>';
    units.forEach((unit) => select.appendChild(new Option(unit, unit)));
    select.value = currentValue;
  });
}

function populateDescriptionSelects() {
  document.querySelectorAll('.item-description').forEach((select) => {
    const currentValue = select.value;
    select.replaceChildren(new Option('Select item', ''));
    officeSupplyItems.forEach((item) => {
      select.appendChild(new Option(`${item.itemName} - ${item.description}`, item.description));
    });
    select.value = currentValue;
  });
}

function fillItemFromValue(row, field) {
  const value = field.value.trim().toLowerCase();
  const item = officeSupplyItems.find((entry) => (
    entry.itemName.toLowerCase() === value || entry.description.toLowerCase() === value
  ));
  if (!item) return;
  row.querySelector('[name="item-number[]"]').value = item.itemNumber;
  row.querySelector('.item-description').value = item.description;
  row.querySelector('.unit-select').value = item.unit;
  row.querySelector('.unit-cost').value = item.unitCost;
  updateTotals();
}

itemsBody.addEventListener('change', (event) => {
  if (!event.target.classList.contains('item-description')) return;
  const row = event.target.closest('tr');
  fillItemFromValue(row, event.target);
});

itemsBody.addEventListener('input', (event) => {
  if (event.target.classList.contains('item-description')) fillItemFromValue(event.target.closest('tr'), event.target);
});

async function loadPurchaseOrderForEdit() {
  if (!editId) return;
  const response = await fetch(`/api/purchase-orders/${encodeURIComponent(editId)}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Unable to load purchase order.');
  const purchaseOrder = data.purchaseOrder;
  supplierSelect.value = purchaseOrder.supplier;
  supplierSelect.dispatchEvent(new Event('change'));
  Object.entries({
    'po-number': purchaseOrder.poNumber || '', 'po-date': purchaseOrder.poDate || '',
    'pr-number': purchaseOrder.prNumber || '', 'pr-date': purchaseOrder.prDate || '',
    'delivery-place': purchaseOrder.deliveryPlace || '', 'delivery-date': purchaseOrder.deliveryDate || '',
    'delivery-term': purchaseOrder.deliveryTerm || '', 'payment-term': purchaseOrder.paymentTerm || '',
    purpose: purchaseOrder.purpose || '', 'conforme-signature': purchaseOrder.conformeSignature || '',
    'conforme-date': purchaseOrder.conformeDate || '', 'funds-available': purchaseOrder.fundsAvailable || '',
    'fund-amount': purchaseOrder.fundAmount || '', 'alobs-number': purchaseOrder.alobsNumber || ''
  }).forEach(([name, value]) => {
    const field = purchaseOrderForm.elements[name];
    if (field) field.value = value;
  });
  while (itemsBody.rows.length < purchaseOrder.items.length) addItemButton.click();
  while (itemsBody.rows.length > purchaseOrder.items.length) itemsBody.deleteRow(-1);
  purchaseOrder.items.forEach((item, index) => {
    const row = itemsBody.rows[index];
    row.querySelector('.item-sequence').value = index + 1;
    row.querySelector('[name="item-number[]"]').value = item.itemNumber || '';
    row.querySelector('.quantity').value = item.quantity;
    row.querySelector('.item-description').value = item.description;
    row.querySelector('.unit-select').value = item.unit;
    row.querySelector('.unit-cost').value = item.unitCost;
  });
  updateTotals();
  savePurchaseOrderButton.textContent = 'Update Purchase Order';
}

Promise.all([loadSuppliers(), loadOfficeSupplyItems()]).then(loadPurchaseOrderForEdit).catch((error) => {
  supplierStatus.textContent = error.message;
  supplierStatus.className = 'status-error';
});

function updateRowHeights() {
  const rows = itemsBody.querySelectorAll('tr');
  const targetTableHeight = 550; // Total height for table rows area
  const newHeight = Math.max(35, targetTableHeight / Math.max(rows.length, 1));
  rows.forEach(row => {
    row.style.height = `${newHeight}px`;
  });
}

function updateTotals() {
  let total = 0;
  itemsBody.querySelectorAll('tr').forEach((row) => {
    const quantity = Number(row.querySelector('.quantity')?.value || 0);
    const unitCost = Number(row.querySelector('.unit-cost')?.value || 0);
    const amount = quantity * unitCost;
    const amountInput = row.querySelector('.amount');
    if (amountInput) amountInput.value = amount ? amount.toFixed(2) : '';
    total += amount;
  });
  totalAmount.value = total ? total.toFixed(2) : '';
}

itemsBody.addEventListener('input', updateTotals);

itemsBody.addEventListener('click', (event) => {
  if (event.target.classList.contains('delete-row-btn')) {
    if (itemsBody.rows.length > 1) {
      if (confirm('Are you sure you want to remove this item?')) {
        event.target.closest('tr').remove();
        updateRowNumbers();
        updateTotals();
        updateRowHeights();
      }
    } else {
      alert('You must have at least one item.');
    }
  }
});

function updateRowNumbers() {
  itemsBody.querySelectorAll('tr').forEach((row, index) => {
    row.querySelector('.item-sequence').value = index + 1;
  });
}

addItemButton.addEventListener('click', () => {
  const row = itemsBody.querySelector('tr').cloneNode(true);
  row.querySelectorAll('input').forEach((input) => { input.value = ''; });
  row.querySelector('.item-description').value = '';
  row.querySelector('.item-sequence').value = itemsBody.rows.length + 1;
  itemsBody.appendChild(row);
  populateDescriptionSelects();
  populateUnitSelects();
  updateRowHeights();
});

// Initial call
function initializeRows() {
  while (itemsBody.rows.length < 15) {
    addItemButton.click();
  }
  updateRowHeights();
}
initializeRows();

document.querySelector('#print-report').addEventListener('click', () => window.print());

saveSupplierButton.addEventListener('click', async () => {
  const formData = new FormData(purchaseOrderForm);
  const supplier = String(formData.get('supplier') || '').trim();
  const address = String(formData.get('address') || '').trim();
  const tin = String(formData.get('tin') || '').trim();

  if (!supplier || !address || !tin) {
    supplierStatus.textContent = 'Supplier, address, and TIN are required.';
    supplierStatus.className = 'status-error';
    return;
  }

  saveSupplierButton.disabled = true;
  supplierStatus.textContent = 'Saving supplier...';
  supplierStatus.className = '';

  try {
    const response = await fetch('/api/suppliers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ supplier, address, tin })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to save supplier.');
    supplierStatus.textContent = 'Supplier saved to the database.';
    supplierStatus.className = 'status-success';
  } catch (error) {
    supplierStatus.textContent = error.message;
    supplierStatus.className = 'status-error';
  } finally {
    saveSupplierButton.disabled = false;
  }
});

savePurchaseOrderButton.addEventListener('click', async () => {
  const formData = new FormData(purchaseOrderForm);
  const rows = [...itemsBody.querySelectorAll('tr')].map((row) => ({
    itemNumber: row.querySelector('[name="item-number[]"]')?.value.trim(),
    quantity: Number(row.querySelector('.quantity')?.value || 0),
    unit: row.querySelector('[name="unit[]"]')?.value.trim(),
    description: row.querySelector('[name="description[]"]')?.value.trim(),
    unitCost: Number(row.querySelector('.unit-cost')?.value || 0),
    amount: Number(row.querySelector('.amount')?.value || 0)
  })).filter((item) => item.description || item.quantity || item.unitCost);

  const purchaseOrder = {
    supplier: String(formData.get('supplier') || '').trim(),
    address: String(formData.get('address') || '').trim(),
    tin: String(formData.get('tin') || '').trim(),
    gentlemen: String(formData.get('gentlemen') || '').trim(),
    poNumber: String(formData.get('po-number') || '').trim(),
    poDate: formData.get('po-date') || null,
    prNumber: String(formData.get('pr-number') || '').trim(),
    prDate: formData.get('pr-date') || null,
    deliveryPlace: String(formData.get('delivery-place') || '').trim(),
    deliveryDate: formData.get('delivery-date') || null,
    deliveryTerm: String(formData.get('delivery-term') || '').trim(),
    paymentTerm: String(formData.get('payment-term') || '').trim(),
    purpose: String(formData.get('purpose') || '').trim(),
    totalAmount: Number(formData.get('total-amount') || 0),
    conformeSignature: String(formData.get('conforme-signature') || '').trim(),
    conformeDate: formData.get('conforme-date') || null,
    fundsAvailable: String(formData.get('funds-available') || '').trim(),
    fundAmount: String(formData.get('fund-amount') || '').trim(),
    alobsNumber: String(formData.get('alobs-number') || '').trim(),
    items: rows
  };

  const invalidItem = purchaseOrder.items.find((item) => (
    !item.itemName || !item.itemNumber || !item.description || !item.unit
    || !Number.isFinite(item.quantity) || item.quantity < 0
    || !Number.isFinite(item.unitCost) || item.unitCost < 0
  ));

  if (!purchaseOrder.supplier || !purchaseOrder.address || !purchaseOrder.tin || !purchaseOrder.items.length) {
    supplierStatus.textContent = 'Select a supplier and add at least one item with an Item Name.';
    supplierStatus.className = 'status-error';
    return;
  }

  if (invalidItem) {
    supplierStatus.textContent = 'Complete the item code, quantity, unit, description, and unit cost.';
    supplierStatus.className = 'status-error';
    return;
  }

  savePurchaseOrderButton.disabled = true;
  supplierStatus.textContent = 'Saving purchase order...';
  supplierStatus.className = '';

  try {
    const response = await fetch(editId ? `/api/purchase-orders/${encodeURIComponent(editId)}` : '/api/purchase-orders', {
      method: editId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(purchaseOrder)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to save purchase order.');
    const savedPoNumber = data.purchaseOrder?.poNumber || purchaseOrder.poNumber;
    supplierStatus.textContent = editId
      ? `Purchase order updated${savedPoNumber ? `: ${savedPoNumber}` : '.'}`
      : `Purchase order saved${savedPoNumber ? `: ${savedPoNumber}` : '.'}`;
    supplierStatus.className = 'status-success';
  } catch (error) {
    supplierStatus.textContent = error.message;
    supplierStatus.className = 'status-error';
  } finally {
    savePurchaseOrderButton.disabled = false;
  }
});