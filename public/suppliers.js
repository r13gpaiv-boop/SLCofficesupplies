const supplierList = document.querySelector('#supplier-list');
const listStatus = document.querySelector('#list-status');

const addCell = (row, value) => {
  const cell = row.insertCell();
  cell.textContent = value || '-';
};

const loadSuppliers = async () => {
  try {
    const response = await fetch('/api/suppliers');
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to load suppliers.');

    supplierList.replaceChildren();
    data.suppliers.forEach((supplier) => {
      const row = supplierList.insertRow();
      addCell(row, supplier.name);
      addCell(row, supplier.address);
      addCell(row, supplier.tin);
    });

    listStatus.textContent = data.suppliers.length
      ? `${data.suppliers.length} supplier${data.suppliers.length === 1 ? '' : 's'} found.`
      : 'No suppliers saved yet.';
  } catch (error) {
    listStatus.textContent = error.message;
    listStatus.className = 'list-status error';
  }
};

loadSuppliers();