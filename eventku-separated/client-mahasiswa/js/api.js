const API_BASE = 'http://localhost:3000/api';
const STUDENT_TOKEN_KEY = 'eventku_student_token';
const ADMIN_TOKEN_KEY = 'eventku_admin_token';
const STUDENT_USER_KEY = 'eventku_student_user';
const ADMIN_USER_KEY = 'eventku_admin_user';

function getToken(role = 'mahasiswa') {
  return localStorage.getItem(role === 'admin' ? ADMIN_TOKEN_KEY : STUDENT_TOKEN_KEY);
}

function getSavedUser(role = 'mahasiswa') {
  const raw = localStorage.getItem(role === 'admin' ? ADMIN_USER_KEY : STUDENT_USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

function saveSession(role, token, user) {
  if (role === 'admin') {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.setItem(STUDENT_TOKEN_KEY, token);
    localStorage.setItem(STUDENT_USER_KEY, JSON.stringify(user));
  }
}

function clearSession(role = null) {
  if (!role || role === 'mahasiswa') {
    localStorage.removeItem(STUDENT_TOKEN_KEY);
    localStorage.removeItem(STUDENT_USER_KEY);
  }

  if (!role || role === 'admin') {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
  }
}

async function apiRequest(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({ success: false, message: 'Response server tidak valid.' }));

  if (!response.ok || data.success === false) {
    throw new Error(data.message || 'Terjadi kesalahan pada server.');
  }

  return data;
}

function authHeaders(role = 'mahasiswa') {
  const token = getToken(role);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function showMessage(message, type = 'success') {
  const box = document.getElementById('messageBox');
  if (!box) return;

  box.textContent = message;
  box.className = box.className
    .replace('hidden', '')
    .replace('success', '')
    .replace('error', '')
    .trim();
  box.classList.add(type);

  setTimeout(() => {
    box.classList.add('hidden');
  }, 3200);
}

function formatDate(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

function getBadge(status) {
  const normalized = String(status || '-').toLowerCase();
  const label = normalized.replaceAll('_', ' ');
  return `<span class="badge badge-${normalized}">${label}</span>`;
}
