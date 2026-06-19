const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const registrationRoutes = require('./routes/registrationRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: [
    'http://localhost:3001',
    'http://127.0.0.1:3001',
    'http://localhost:3002',
    'http://127.0.0.1:3002'
  ],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'EventKu Server API aktif.',
    api: `http://localhost:${PORT}/api`,
    clients: {
      mahasiswa: 'http://localhost:3001',
      admin: 'http://localhost:3002'
    }
  });
});

app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'EventKu API Gateway aktif.',
    services: ['Auth Service', 'Event Service', 'Registration Service', 'Attendance Service']
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/attendance', attendanceRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route API tidak ditemukan.'
  });
});

app.listen(PORT, () => {
  console.log('==========================================');
  console.log('EventKu Server API berhasil berjalan');
  console.log(`Server API        : http://localhost:${PORT}/api`);
  console.log('Client Mahasiswa : http://localhost:3001');
  console.log('Client Admin     : http://localhost:3002');
  console.log('==========================================');
});
