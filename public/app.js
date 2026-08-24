const loginForm = document.querySelector('#login-form');
const message = document.querySelector('#form-message');
const forgotPassword = document.querySelector('.forgot-link');
const passwordInput = document.querySelector('#password');
const passwordToggle = document.querySelector('.password-toggle');
const loginCard = document.querySelector('.login-card');
const mainMenu = document.querySelector('#main-menu');
const welcomeMessage = document.querySelector('#welcome-message');
const menuStatus = document.querySelector('#menu-status');
const logoutButton = document.querySelector('#logout-button');

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const email = formData.get('username');
  const password = formData.get('password');
  const loginButton = loginForm.querySelector('.login-button');

  loginButton.disabled = true;
  message.textContent = 'Checking your credentials...';

  fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
    .then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed.');
      return data;
    })
    .then((data) => {
      sessionStorage.setItem('authToken', data.token);
      loginCard.hidden = true;
      mainMenu.hidden = false;
      welcomeMessage.textContent = `Welcome, ${data.user.name}.`;
    })
    .catch((error) => {
      message.textContent = error.message;
      window.alert(error.message);
    })
    .finally(() => {
      loginButton.disabled = false;
    });
});

forgotPassword.addEventListener('click', () => {
  message.textContent = 'A password reset link will be sent to your email.';
});

passwordToggle.addEventListener('click', () => {
  const isVisible = passwordInput.type === 'text';
  passwordInput.type = isVisible ? 'password' : 'text';
  passwordToggle.setAttribute('aria-label', isVisible ? 'Show password' : 'Hide password');
  passwordToggle.setAttribute('aria-pressed', String(!isVisible));
});

document.querySelectorAll('[data-form-name]').forEach((button) => {
  button.addEventListener('click', () => {
    menuStatus.textContent = `${button.dataset.formName} form is ready to be added.`;
  });
});

logoutButton.addEventListener('click', () => {
  sessionStorage.removeItem('authToken');
  mainMenu.hidden = true;
  loginCard.hidden = false;
  loginForm.reset();
  message.textContent = '';
});