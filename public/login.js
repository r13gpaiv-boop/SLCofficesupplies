const loginForm = document.querySelector('#login-form');
const message = document.querySelector('#form-message');
const forgotPassword = document.querySelector('.forgot-link');
const passwordInput = document.querySelector('#password');
const passwordToggle = document.querySelector('.password-toggle');

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const loginButton = loginForm.querySelector('.login-button');
  loginButton.disabled = true;
  message.textContent = 'Checking your credentials...';
  fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: formData.get('username'), password: formData.get('password') }) })
    .then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Login failed.'); return data; })
    .then((data) => { sessionStorage.setItem('authToken', data.token); sessionStorage.setItem('userName', data.user.name); window.location.href = '/main-form.html'; })
    .catch((error) => { message.textContent = error.message; window.alert(error.message); })
    .finally(() => { loginButton.disabled = false; });
});

forgotPassword.addEventListener('click', () => { message.textContent = 'A password reset link will be sent to your email.'; });
passwordToggle.addEventListener('click', () => { const isVisible = passwordInput.type === 'text'; passwordInput.type = isVisible ? 'password' : 'text'; passwordToggle.setAttribute('aria-label', isVisible ? 'Show password' : 'Hide password'); passwordToggle.setAttribute('aria-pressed', String(!isVisible)); });