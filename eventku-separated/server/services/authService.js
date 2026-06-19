const crypto = require('crypto');
const { readDB, writeDB, getNextId } = require('../database');

function sanitizeUser(user) {
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
}

function normalizeUsername(username) {
  return String(username || '').trim().toLowerCase();
}

function registerMahasiswa(payload) {
  const nama = String(payload.nama || '').trim();
  const nim = String(payload.nim || '').trim();
  const username = normalizeUsername(payload.username);
  const password = String(payload.password || '').trim();

  if (!nama || !nim || !username || !password) {
    throw new Error('Nama, NIM, username, dan password wajib diisi.');
  }

  const db = readDB();
  const usernameExists = db.users.some((user) => normalizeUsername(user.username) === username);
  const nimExists = db.users.some((user) => String(user.nim).trim() === nim);

  if (usernameExists) throw new Error('Username sudah digunakan.');
  if (nimExists) throw new Error('NIM sudah terdaftar.');

  const newUser = {
    id: getNextId('users'),
    nama,
    nim,
    username,
    password,
    role: 'mahasiswa',
    created_at: new Date().toISOString()
  };

  db.users.push(newUser);
  writeDB(db);

  return sanitizeUser(newUser);
}

function login(usernameInput, passwordInput, expectedRole = null) {
  const username = normalizeUsername(usernameInput);
  const password = String(passwordInput || '').trim();

  if (!username || !password) {
    throw new Error('Username dan password wajib diisi.');
  }

  const db = readDB();
  const user = db.users.find((item) => normalizeUsername(item.username) === username && item.password === password);

  if (!user) throw new Error('Username atau password salah.');
  if (expectedRole && user.role !== expectedRole) {
    throw new Error(`Akun ini bukan role ${expectedRole}.`);
  }

  const token = crypto.randomBytes(24).toString('hex');
  db.sessions = db.sessions.filter((session) => session.user_id !== user.id);
  db.sessions.push({
    token,
    user_id: user.id,
    created_at: new Date().toISOString()
  });
  writeDB(db);

  return {
    token,
    user: sanitizeUser(user)
  };
}

function getUserByToken(token) {
  if (!token) return null;

  const db = readDB();
  const session = db.sessions.find((item) => item.token === token);
  if (!session) return null;

  const user = db.users.find((item) => item.id === session.user_id);
  return sanitizeUser(user);
}

function logout(token) {
  const db = readDB();
  db.sessions = db.sessions.filter((item) => item.token !== token);
  writeDB(db);
  return true;
}

module.exports = {
  registerMahasiswa,
  login,
  getUserByToken,
  logout,
  sanitizeUser
};
