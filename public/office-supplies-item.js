const itemForm = document.querySelector('#item-form');
//const unitCostInput = document.querySelector('#unit-cost');
//const quantityInput = document.querySelector('#quantity');
//const amountInput = document.querySelector('#amount');
const saveButton = document.querySelector('#save-button');
const formStatus = document.querySelector('#form-status');
const itemNumberInput = document.querySelector('#item-number');
const itemNameInput = document.querySelector('#item-name');
const descriptionInput = document.querySelector('#description');
const unitInput = document.querySelector('#unit');
const itemNameOptions = document.querySelector('#item-name-options');
const editId = new URLSearchParams(window.location.search).get('id');
let items = [];

function updateAmount() {
  const amount = Number(unitCostInput.value || 0) * Number(quantityInput.value || 0);
  amountInput.value = amount.toFixed(2);
}

unitCostInput.addEventListener('input', updateAmount);
quantityInput.addEventListener('input', updateAmount);

function fillFromItemName() {
  const item = items.find((entry) => entry.itemName.toLowerCase() === itemNameInput.value.trim().toLowerCase());
  if (!item) return;
  const enteredItemNumber = itemNumberInput.value.trim();
  if (enteredItemNumber && enteredItemNumber !== item.itemNumber) return;
  itemNumberInput.value = item.itemNumber || '';
  descriptionInput.value = item.description || '';
  unitInput.value = item.unit || '';
  unitCostInput.value = item.unitCost ?? 0;
  quantityInput.value = item.quantity ?? 0;
  updateAmount();
}

async function loadItems() {
  const response = await fetch('/api/office-supplies-items');
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Unable to load office supplies items.');
  items = data.items;
  itemNameOptions.replaceChildren(...items.map((item) => new Option(item.itemName, item.itemName)));
  if (editId) {
    const item = items.find((entry) => String(entry.id) === editId);
    if (!item) throw new Error('Office supplies item not found.');
    itemNumberInput.value = item.itemNumber;
    itemNameInput.value = item.itemName;
    descriptionInput.value = item.description;
   // unitInput.value = item.unit;
   // unitCostInput.value = item.unitCost ?? 0;
  //  quantityInput.value = item.quantity ?? 0;
    updateAmount();
    saveButton.textContent = 'Update Item';
  }
}

itemNameInput.addEventListener('change', fillFromItemName);
itemNameInput.addEventListener('blur', fillFromItemName);
loadItems().catch((error) => {
  formStatus.textContent = error.message;
  formStatus.className = 'form-status error';
});

itemForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(itemForm);
  const payload = {
    itemNumber: String(formData.get('itemNumber') || '').trim(),
    itemName: String(formData.get('itemName') || '').trim(),
    description: String(formData.get('description') || '').trim(),
    unit: String(formData.get('unit') || '').trim(),
    unitCost: Number(formData.get('unitCost') || 0),
    quantity: Number(formData.get('quantity') || 0)
  };

  if (!payload.itemName) {
    formStatus.textContent = 'Item Name is required.';
    formStatus.className = 'form-status error';
    window.alert('Item Name is required.');
    return;
  }

  if (!payload.description) {
    formStatus.textContent = 'Description is required.';
    formStatus.className = 'form-status error';
    window.alert('Description is required.');
    return;
  }

  saveButton.disabled = true;
  formStatus.className = 'form-status';
  formStatus.textContent = 'Saving item...';

  try {
    const response = await fetch(editId ? `/api/office-supplies-items/${editId}` : '/api/office-supplies-items', {
      method: editId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to save item.');
    formStatus.textContent = editId ? 'Office supplies item updated successfully.' : 'Office supplies item saved successfully.';
    if (!editId) {
      itemForm.reset();
      amountInput.value = '0.00';
    }
  } catch (error) {
    formStatus.textContent = error.message;
    formStatus.className = 'form-status error';
  } finally {
    saveButton.disabled = false;
  }
});