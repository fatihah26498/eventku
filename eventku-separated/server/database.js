const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'database.json');

const defaultDatabase = {
  users: [
    {
      id: 1,
      nama: 'Administrator EventKu',
      nim: '-',
      username: 'admin',
      password: 'admin123',
      role: 'admin',
      created_at: new Date().toISOString()
    }
  ],
  events: [],
  registrations: [],
  sessions: []
};

function ensureDatabase() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDatabase, null, 2));
  }
}

function readDB() {
  ensureDatabase();
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
  return data;
}

function getNextId(collectionName) {
  const db = readDB();
  const collection = db[collectionName] || [];
  if (collection.length === 0) return 1;
  return Math.max(...collection.map((item) => Number(item.id) || 0)) + 1;
}

module.exports = {
  readDB,
  writeDB,
  getNextId
};
