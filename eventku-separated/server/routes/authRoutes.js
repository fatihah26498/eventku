const express = require('express');
const authService = require('../services/authService');
const { requireAuth } = require('../middlewares');

const router = express.Router();

router.post('/register', (req, res) => {
  try {
    const user = authService.registerMahasiswa(req.body);
    res.status(201).json({
      success: true,
      message: 'Register mahasiswa berhasil.',
      data: user
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.post('/login', (req, res) => {
  try {
    const result = authService.login(req.body.username, req.body.password, 'mahasiswa');
    res.json({
      success: true,
      message: 'Login mahasiswa berhasil.',
      data: result
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.post('/admin/login', (req, res) => {
  try {
    const result = authService.login(req.body.username, req.body.password, 'admin');
    res.json({
      success: true,
      message: 'Login admin berhasil.',
      data: result
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({
    success: true,
    data: req.user
  });
});

router.post('/logout', requireAuth, (req, res) => {
  authService.logout(req.token);
  res.json({
    success: true,
    message: 'Logout berhasil.'
  });
});

module.exports = router;
