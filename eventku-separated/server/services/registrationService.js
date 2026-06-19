const { readDB, writeDB, getNextId } = require('../database');

const validRegistrationStatuses = ['menunggu', 'disetujui', 'ditolak'];

function enrichRegistration(registration, db) {
  const user = db.users.find((item) => item.id === registration.user_id);
  const event = db.events.find((item) => item.id === registration.event_id);

  return {
    ...registration,
    mahasiswa: user
      ? {
          id: user.id,
          nama: user.nama,
          nim: user.nim,
          username: user.username
        }
      : null,
    event: event || null
  };
}

function registerEvent(userId, eventIdInput) {
  const eventId = Number(eventIdInput);
  const db = readDB();
  const user = db.users.find((item) => item.id === Number(userId));
  const event = db.events.find((item) => item.id === eventId);

  if (!user || user.role !== 'mahasiswa') throw new Error('Akun mahasiswa tidak valid.');
  if (!event) throw new Error('Event tidak ditemukan.');
  if (event.status !== 'dibuka') throw new Error('Event belum dibuka atau sudah ditutup.');

  const alreadyRegistered = db.registrations.some(
    (item) => item.user_id === Number(userId) && item.event_id === eventId
  );

  if (alreadyRegistered) throw new Error('Kamu sudah mendaftar event ini.');

  const newRegistration = {
    id: getNextId('registrations'),
    user_id: Number(userId),
    event_id: eventId,
    status_daftar: 'menunggu',
    status_hadir: 'belum',
    tanggal_daftar: new Date().toISOString()
  };

  db.registrations.push(newRegistration);
  writeDB(db);

  return enrichRegistration(newRegistration, db);
}

function getMyRegistrations(userId) {
  const db = readDB();
  return db.registrations
    .filter((item) => item.user_id === Number(userId))
    .map((item) => enrichRegistration(item, db))
    .sort((a, b) => new Date(b.tanggal_daftar) - new Date(a.tanggal_daftar));
}

function getRegistrationsByEvent(eventId) {
  const db = readDB();
  return db.registrations
    .filter((item) => item.event_id === Number(eventId))
    .map((item) => enrichRegistration(item, db))
    .sort((a, b) => new Date(b.tanggal_daftar) - new Date(a.tanggal_daftar));
}

function getAllRegistrations() {
  const db = readDB();
  return db.registrations
    .map((item) => enrichRegistration(item, db))
    .sort((a, b) => new Date(b.tanggal_daftar) - new Date(a.tanggal_daftar));
}

function updateRegistrationStatus(registrationId, status) {
  if (!validRegistrationStatuses.includes(status)) {
    throw new Error('Status pendaftaran tidak valid.');
  }

  const db = readDB();
  const index = db.registrations.findIndex((item) => item.id === Number(registrationId));

  if (index === -1) throw new Error('Data pendaftaran tidak ditemukan.');

  db.registrations[index].status_daftar = status;

  if (status === 'ditolak') {
    db.registrations[index].status_hadir = 'belum';
  }

  writeDB(db);
  return enrichRegistration(db.registrations[index], db);
}

module.exports = {
  registerEvent,
  getMyRegistrations,
  getRegistrationsByEvent,
  getAllRegistrations,
  updateRegistrationStatus
};
