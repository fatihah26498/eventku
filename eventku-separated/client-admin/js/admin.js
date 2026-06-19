const adminName = document.getElementById('adminName');
const logoutBtn = document.getElementById('logoutBtn');
const refreshBtn = document.getElementById('refreshBtn');
const eventForm = document.getElementById('eventForm');
const formTitle = document.getElementById('formTitle');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const adminEventList = document.getElementById('adminEventList');
const totalEvents = document.getElementById('totalEvents');
const totalRegistrations = document.getElementById('totalRegistrations');
const totalApproved = document.getElementById('totalApproved');
const totalPresent = document.getElementById('totalPresent');

let events = [];
let registrations = [];

function ensureAdminLogin() {
  const user = getSavedUser('admin');
  const token = getToken('admin');

  if (!user || !token) {
    window.location.href = 'admin-login.html';
    return null;
  }

  if (adminName) adminName.textContent = user.nama || user.username || 'Admin';
  return user;
}

function getEventRegistrations(eventId) {
  return registrations.filter((item) => item.event_id === eventId);
}

function renderSummary() {
  totalEvents.textContent = events.length;
  totalRegistrations.textContent = registrations.length;
  totalApproved.textContent = registrations.filter((item) => item.status_daftar === 'disetujui').length;
  totalPresent.textContent = registrations.filter((item) => item.status_hadir === 'hadir').length;
}

function renderParticipants(eventId) {
  const participants = getEventRegistrations(eventId);

  if (!participants.length) {
    return '<div class="empty-state">Belum ada mahasiswa yang mendaftar event ini.</div>';
  }

  return participants.map((item) => `
    <div class="participant-item">
      <div>
        <strong>${item.mahasiswa ? item.mahasiswa.nama : 'Mahasiswa'}</strong>
        <div class="event-meta">
          <span class="meta-pill">NIM: ${item.mahasiswa ? item.mahasiswa.nim : '-'}</span>
          <span class="meta-pill">Daftar: ${formatDate(item.tanggal_daftar)}</span>
        </div>
        <div class="participant-status-row">
          ${getBadge(item.status_daftar)}
          ${getBadge(item.status_hadir)}
        </div>
      </div>
      <div class="participant-actions">
        <button class="btn btn-small btn-soft" onclick="updateRegistrationStatus(${item.id}, 'disetujui')">Approve</button>
        <button class="btn btn-small btn-danger" onclick="updateRegistrationStatus(${item.id}, 'ditolak')">Reject</button>
        <button class="btn btn-small btn-soft" onclick="updateAttendance(${item.id}, 'hadir')">Hadir</button>
        <button class="btn btn-small btn-danger" onclick="updateAttendance(${item.id}, 'tidak_hadir')">Tidak Hadir</button>
      </div>
    </div>
  `).join('');
}

function renderAdminEvents() {
  if (!adminEventList) return;

  renderSummary();

  if (!events.length) {
    adminEventList.innerHTML = '<div class="empty-state">Belum ada event. Tambahkan event baru dari form sebelah kiri.</div>';
    return;
  }

  adminEventList.innerHTML = events.map((item) => {
    const participantCount = getEventRegistrations(item.id).length;

    return `
      <article class="admin-event-card">
        <div class="admin-card-top">
          <div>
            <h4>${item.judul}</h4>
            <div class="event-meta">
              <span class="meta-pill">📅 ${formatDate(item.tanggal)}</span>
              <span class="meta-pill">📍 ${item.lokasi}</span>
              <span class="meta-pill">👥 Kuota ${item.kuota}</span>
              <span class="meta-pill">📝 Pendaftar ${participantCount}</span>
            </div>
          </div>
          <div class="admin-actions">
            ${getBadge(item.status)}
            <button class="btn btn-small btn-soft" onclick="startEditEvent(${item.id})">Edit</button>
            <button class="btn btn-small btn-danger" onclick="deleteEvent(${item.id})">Hapus</button>
          </div>
        </div>
        <p class="event-desc">${item.deskripsi}</p>
        <div class="participant-panel">
          <h5>Daftar Peserta</h5>
          ${renderParticipants(item.id)}
        </div>
      </article>
    `;
  }).join('');
}

async function loadAdminData() {
  try {
    const [eventsResponse, registrationsResponse] = await Promise.all([
      apiRequest('/events'),
      apiRequest('/registrations/all', {
        headers: authHeaders('admin')
      })
    ]);

    events = eventsResponse.data;
    registrations = registrationsResponse.data;
    renderAdminEvents();
  } catch (error) {
    if (error.message.includes('login')) {
      clearSession('admin');
      window.location.href = 'admin-login.html';
      return;
    }

    showMessage(error.message, 'error');
  }
}

function resetForm() {
  eventForm.reset();
  eventForm.eventId.value = '';
  formTitle.textContent = 'Tambah Event';
  cancelEditBtn.classList.add('hidden');
}

function startEditEvent(eventId) {
  const item = events.find((eventItem) => eventItem.id === eventId);
  if (!item) return;

  eventForm.eventId.value = item.id;
  eventForm.judul.value = item.judul;
  eventForm.deskripsi.value = item.deskripsi;
  eventForm.tanggal.value = item.tanggal;
  eventForm.lokasi.value = item.lokasi;
  eventForm.kuota.value = item.kuota;
  eventForm.status.value = item.status;
  formTitle.textContent = 'Edit Event';
  cancelEditBtn.classList.remove('hidden');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function deleteEvent(eventId) {
  const agree = confirm('Yakin ingin menghapus event ini? Data peserta event ini juga ikut terhapus.');
  if (!agree) return;

  try {
    await apiRequest(`/events/${eventId}`, {
      method: 'DELETE',
      headers: authHeaders('admin')
    });

    showMessage('Event berhasil dihapus.', 'success');
    await loadAdminData();
  } catch (error) {
    showMessage(error.message, 'error');
  }
}

async function updateRegistrationStatus(registrationId, statusDaftar) {
  try {
    await apiRequest(`/registrations/${registrationId}/status`, {
      method: 'PATCH',
      headers: authHeaders('admin'),
      body: JSON.stringify({ status_daftar: statusDaftar })
    });

    showMessage('Status pendaftaran berhasil diperbarui.', 'success');
    await loadAdminData();
  } catch (error) {
    showMessage(error.message, 'error');
  }
}

async function updateAttendance(registrationId, statusHadir) {
  try {
    await apiRequest(`/attendance/${registrationId}`, {
      method: 'PATCH',
      headers: authHeaders('admin'),
      body: JSON.stringify({ status_hadir: statusHadir })
    });

    showMessage('Status kehadiran berhasil diperbarui.', 'success');
    await loadAdminData();
  } catch (error) {
    showMessage(error.message, 'error');
  }
}

if (eventForm) {
  eventForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(eventForm);
    const eventId = formData.get('eventId');
    const payload = {
      judul: formData.get('judul'),
      deskripsi: formData.get('deskripsi'),
      tanggal: formData.get('tanggal'),
      lokasi: formData.get('lokasi'),
      kuota: Number(formData.get('kuota')),
      status: formData.get('status')
    };

    try {
      if (eventId) {
        await apiRequest(`/events/${eventId}`, {
          method: 'PUT',
          headers: authHeaders('admin'),
          body: JSON.stringify(payload)
        });
        showMessage('Event berhasil diperbarui.', 'success');
      } else {
        await apiRequest('/events', {
          method: 'POST',
          headers: authHeaders('admin'),
          body: JSON.stringify(payload)
        });
        showMessage('Event berhasil ditambahkan.', 'success');
      }

      resetForm();
      await loadAdminData();
    } catch (error) {
      showMessage(error.message, 'error');
    }
  });
}

if (cancelEditBtn) {
  cancelEditBtn.addEventListener('click', resetForm);
}

if (refreshBtn) {
  refreshBtn.addEventListener('click', loadAdminData);
}

if (logoutBtn) {
  logoutBtn.addEventListener('click', async () => {
    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
        headers: authHeaders('admin')
      });
    } catch (error) {
      // Logout lokal tetap dijalankan walaupun token sudah tidak valid.
    }

    clearSession('admin');
    window.location.href = 'admin-login.html';
  });
}

ensureAdminLogin();
loadAdminData();
