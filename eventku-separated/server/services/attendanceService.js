const { readDB, writeDB } = require('../database');

const validAttendanceStatuses = ['belum', 'hadir', 'tidak_hadir'];

function updateAttendance(registrationId, statusHadir) {
  if (!validAttendanceStatuses.includes(statusHadir)) {
    throw new Error('Status kehadiran tidak valid.');
  }

  const db = readDB();
  const index = db.registrations.findIndex((item) => item.id === Number(registrationId));

  if (index === -1) throw new Error('Data pendaftaran tidak ditemukan.');

  const registration = db.registrations[index];
  if (registration.status_daftar !== 'disetujui') {
    throw new Error('Absensi hanya bisa untuk peserta yang sudah disetujui.');
  }

  db.registrations[index].status_hadir = statusHadir;
  writeDB(db);

  return db.registrations[index];
}

function getAttendanceRecap(eventId) {
  const db = readDB();
  const registrations = db.registrations.filter((item) => item.event_id === Number(eventId));

  return {
    event_id: Number(eventId),
    total_pendaftar: registrations.length,
    menunggu: registrations.filter((item) => item.status_daftar === 'menunggu').length,
    disetujui: registrations.filter((item) => item.status_daftar === 'disetujui').length,
    ditolak: registrations.filter((item) => item.status_daftar === 'ditolak').length,
    belum: registrations.filter((item) => item.status_hadir === 'belum').length,
    hadir: registrations.filter((item) => item.status_hadir === 'hadir').length,
    tidak_hadir: registrations.filter((item) => item.status_hadir === 'tidak_hadir').length
  };
}

module.exports = {
  updateAttendance,
  getAttendanceRecap
};
