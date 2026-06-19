const eventList = document.getElementById('eventList');
const historyList = document.getElementById('historyList');
const studentName = document.getElementById('studentName');
const totalMyRegistrations = document.getElementById('totalMyRegistrations');
const refreshBtn = document.getElementById('refreshBtn');
const logoutBtn = document.getElementById('logoutBtn');

let myRegistrations = [];
let events = [];

function ensureStudentLogin() {
  const user = getSavedUser('mahasiswa');
  const token = getToken('mahasiswa');

  if (!user || !token) {
    window.location.href = 'login.html';
    return null;
  }

  if (studentName) studentName.textContent = user.nama || user.username || 'Mahasiswa';
  return user;
}

function findMyRegistration(eventId) {
  return myRegistrations.find((item) => item.event_id === eventId);
}

function renderEvents() {
  if (!eventList) return;

  if (!events.length) {
    eventList.innerHTML = '<div class="empty-state">Belum ada event kampus yang tersedia.</div>';
    return;
  }

  eventList.innerHTML = events.map((item) => {
    const myRegistration = findMyRegistration(item.id);
    const isRegistered = Boolean(myRegistration);
    const isClosed = item.status !== 'dibuka';

    return `
      <article class="event-card">
        <div class="event-card-top">
          <div>
            <h4>${item.judul}</h4>
            <div class="event-meta">
              <span class="meta-pill">📅 ${formatDate(item.tanggal)}</span>
              <span class="meta-pill">📍 ${item.lokasi}</span>
              <span class="meta-pill">👥 Kuota ${item.kuota}</span>
              <span class="meta-pill">✅ Disetujui ${item.total_disetujui || 0}</span>
            </div>
          </div>
          ${getBadge(item.status)}
        </div>
        <p class="event-desc">${item.deskripsi}</p>
        ${isRegistered ? `
          <div class="participant-status-row">
            ${getBadge(myRegistration.status_daftar)}
            ${getBadge(myRegistration.status_hadir)}
          </div>
        ` : `
          <button class="btn btn-primary" onclick="registerToEvent(${item.id})" ${isClosed ? 'disabled' : ''}>
            ${isClosed ? 'Event Tidak Dibuka' : 'Daftar Event'}
          </button>
        `}
      </article>
    `;
  }).join('');
}

function renderHistory() {
  if (!historyList) return;

  totalMyRegistrations.textContent = myRegistrations.length;

  if (!myRegistrations.length) {
    historyList.innerHTML = '<div class="empty-state">Kamu belum pernah mendaftar event.</div>';
    return;
  }

  historyList.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Event</th>
          <th>Tanggal Event</th>
          <th>Lokasi</th>
          <th>Status Daftar</th>
          <th>Status Hadir</th>
          <th>Tanggal Daftar</th>
        </tr>
      </thead>
      <tbody>
        ${myRegistrations.map((item) => `
          <tr>
            <td><strong>${item.event ? item.event.judul : '-'}</strong></td>
            <td>${item.event ? formatDate(item.event.tanggal) : '-'}</td>
            <td>${item.event ? item.event.lokasi : '-'}</td>
            <td>${getBadge(item.status_daftar)}</td>
            <td>${getBadge(item.status_hadir)}</td>
            <td>${formatDate(item.tanggal_daftar)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

async function loadStudentData() {
  try {
    const [eventsResponse, myResponse] = await Promise.all([
      apiRequest('/events'),
      apiRequest('/registrations/my', {
        headers: authHeaders('mahasiswa')
      })
    ]);

    events = eventsResponse.data;
    myRegistrations = myResponse.data;

    renderEvents();
    renderHistory();
  } catch (error) {
    if (error.message.includes('login')) {
      clearSession('mahasiswa');
      window.location.href = 'login.html';
      return;
    }

    showMessage(error.message, 'error');
  }
}

async function registerToEvent(eventId) {
  try {
    await apiRequest('/registrations', {
      method: 'POST',
      headers: authHeaders('mahasiswa'),
      body: JSON.stringify({ event_id: eventId })
    });

    showMessage('Berhasil daftar event. Status kamu: menunggu approval admin.', 'success');
    await loadStudentData();
  } catch (error) {
    showMessage(error.message, 'error');
  }
}

if (refreshBtn) {
  refreshBtn.addEventListener('click', loadStudentData);
}

if (logoutBtn) {
  logoutBtn.addEventListener('click', async () => {
    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
        headers: authHeaders('mahasiswa')
      });
    } catch (error) {
      // Logout lokal tetap dijalankan walaupun token di server sudah tidak valid.
    }

    clearSession('mahasiswa');
    window.location.href = 'login.html';
  });
}

ensureStudentLogin();
loadStudentData();
