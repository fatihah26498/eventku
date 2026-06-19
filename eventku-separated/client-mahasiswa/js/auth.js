const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const adminLoginForm = document.getElementById('adminLoginForm');

if (loginForm) {
  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(loginForm);
    const payload = {
      username: formData.get('username'),
      password: formData.get('password')
    };

    try {
      const response = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      saveSession('mahasiswa', response.data.token, response.data.user);
      showMessage('Login berhasil. Mengalihkan ke dashboard...', 'success');
      setTimeout(() => {
        window.location.href = 'mahasiswa.html';
      }, 650);
    } catch (error) {
      showMessage(error.message, 'error');
    }
  });
}

if (registerForm) {
  registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(registerForm);
    const payload = {
      nama: formData.get('nama'),
      nim: formData.get('nim'),
      username: formData.get('username'),
      password: formData.get('password')
    };

    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      registerForm.reset();
      showMessage('Register berhasil. Sekarang kamu bisa login.', 'success');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 900);
    } catch (error) {
      showMessage(error.message, 'error');
    }
  });
}

if (adminLoginForm) {
  adminLoginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(adminLoginForm);
    const payload = {
      username: formData.get('username'),
      password: formData.get('password')
    };

    try {
      const response = await apiRequest('/auth/admin/login', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      saveSession('admin', response.data.token, response.data.user);
      showMessage('Login admin berhasil. Mengalihkan ke dashboard...', 'success');
      setTimeout(() => {
        window.location.href = 'admin.html';
      }, 650);
    } catch (error) {
      showMessage(error.message, 'error');
    }
  });
}
