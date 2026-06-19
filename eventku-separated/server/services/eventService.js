const { readDB, writeDB, getNextId } = require('../database');

const validEventStatuses = ['dibuka', 'ditutup', 'selesai'];

function validateEventPayload(payload) {
  const judul = String(payload.judul || '').trim();
  const deskripsi = String(payload.deskripsi || '').trim();
  const tanggal = String(payload.tanggal || '').trim();
  const lokasi = String(payload.lokasi || '').trim();
  const kuota = Number(payload.kuota || 0);
  const status = String(payload.status || 'dibuka').trim();

  if (!judul || !deskripsi || !tanggal || !lokasi || !kuota) {
    throw new Error('Judul, deskripsi, tanggal, lokasi, dan kuota wajib diisi.');
  }

  if (kuota < 1) throw new Error('Kuota minimal 1 peserta.');
  if (!validEventStatuses.includes(status)) {
    throw new Error('Status event tidak valid.');
  }

  return { judul, deskripsi, tanggal, lokasi, kuota, status };
}

function listEvents() {
  const db = readDB();
  return db.events
    .map((event) => {
      const totalPendaftar = db.registrations.filter((reg) => reg.event_id === event.id).length;
      const totalDisetujui = db.registrations.filter((reg) => reg.event_id === event.id && reg.status_daftar === 'disetujui').length;
      return {
        ...event,
        total_pendaftar: totalPendaftar,
        total_disetujui: totalDisetujui
      };
    })
    .sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));
}

function getEventById(id) {
  const db = readDB();
  const event = db.events.find((item) => item.id === Number(id));
  if (!event) throw new Error('Event tidak ditemukan.');
  return event;
}

function createEvent(payload) {
  const data = validateEventPayload(payload);
  const db = readDB();
  const now = new Date().toISOString();

  const newEvent = {
    id: getNextId('events'),
    ...data,
    created_at: now,
    updated_at: now
  };

  db.events.push(newEvent);
  writeDB(db);
  return newEvent;
}

function updateEvent(id, payload) {
  const data = validateEventPayload(payload);
  const db = readDB();
  const index = db.events.findIndex((item) => item.id === Number(id));

  if (index === -1) throw new Error('Event tidak ditemukan.');

  db.events[index] = {
    ...db.events[index],
    ...data,
    updated_at: new Date().toISOString()
  };

  writeDB(db);
  return db.events[index];
}

function deleteEvent(id) {
  const db = readDB();
  const eventId = Number(id);
  const exists = db.events.some((item) => item.id === eventId);

  if (!exists) throw new Error('Event tidak ditemukan.');

  db.events = db.events.filter((item) => item.id !== eventId);
  db.registrations = db.registrations.filter((item) => item.event_id !== eventId);
  writeDB(db);

  return true;
}

module.exports = {
  listEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
};
