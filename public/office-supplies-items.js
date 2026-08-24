const itemList = document.querySelector('#item-list');
const listStatus = document.querySelector('#list-status');

const addCell = (row, value) => {
  const cell = row.insertCell();
  cell.textContent = value || '-';
};

const addActions = (row, item) => {
  const cell = row.insertCell();
  const editLink = document.createElement('a');
  editLink.className = 'row-action edit-action';
  editLink.href = `/Office%20Supplies%20Item.html?id=${encodeURIComponent(item.id)}`;
  editLink.textContent = 'Edit';
  cell.appendChild(editLink);
};

const loadItems = async () => {
  try {
    const response = await fetch('/api/office-supplies-items');
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to load office supplies items.');

    itemList.replaceChildren();
    data.items.forEach((item) => {
      const row = itemList.insertRow();
      addCell(row, item.itemNumber);
      addCell(row, item.itemName);
      addCell(row, item.description);
      addCell(row, item.unit);
      addActions(row, item);
    });

    listStatus.textContent = data.items.length
      ? `${data.items.length} item${data.items.length === 1 ? '' : 's'} found.`
      : 'No office supplies items saved yet.';
  } catch (error) {
    listStatus.textContent = error.message;
    listStatus.className = 'list-status error';
  }
};

loadItems();