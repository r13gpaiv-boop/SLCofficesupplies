const welcomeMessage = document.querySelector('#welcome-message');
const menuStatus = document.querySelector('#menu-status');
const logoutButton = document.querySelector('#logout-button');

welcomeMessage.textContent = `Welcome, ${sessionStorage.getItem('userName') || 'User'}.`;
document.querySelectorAll('[data-form-name]').forEach((button) => { button.addEventListener('click', () => { menuStatus.textContent = `${button.dataset.formName} form is ready to be added.`; }); });
logoutButton.addEventListener('click', () => { sessionStorage.removeItem('authToken'); sessionStorage.removeItem('userName'); window.location.href = '/login.html'; });