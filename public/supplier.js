const supplierForm = document.querySelector('#supplier-form');
const saveButton = document.querySelector('#save-button');
const formStatus = document.querySelector('#form-status');

supplierForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(supplierForm);
  const payload = {
    supplier: String(formData.get('supplier') || '').trim(),
    address: String(formData.get('address') || '').trim(),
    tin: String(formData.get('tin') || '').trim()
  };

  saveButton.disabled = true;
  formStatus.className = 'form-status';
  formStatus.textContent = 'Saving supplier...';

  try {
    const response = await fetch('/api/suppliers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to save supplier.');
    formStatus.textContent = 'Supplier saved successfully.';
    supplierForm.reset();
  } catch (error) {
    formStatus.textContent = error.message;
    formStatus.className = 'form-status error';
  } finally {
    saveButton.disabled = false;
  }
});