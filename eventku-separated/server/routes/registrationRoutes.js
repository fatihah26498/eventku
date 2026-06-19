const express = require('express');
const registrationService = require('../services/registrationService');
const { requireAuth, requireRole } = require('../middlewares');

const router = express.Router();

router.post('/', requireAuth, requireRole('mahasiswa'), (req, res) => {
  try {
    const registration = registrationService.registerEvent(req.user.id, req.body.event_id);
    res.status(201).json({
      success: true,
      message: 'Pendaftaran event berhasil. Status awal: menunggu.',
      data: registration
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/my', requireAuth, requireRole('mahasiswa'), (req, res) => {
  try {
    res.json({
      success: true,
      data: registrationService.getMyRegistrations(req.user.id)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/all', requireAuth, requireRole('admin'), (req, res) => {
  try {
    res.json({
      success: true,
      data: registrationService.getAllRegistrations()
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/event/:eventId', requireAuth, requireRole('admin'), (req, res) => {
  try {
    res.json({
      success: true,
      data: registrationService.getRegistrationsByEvent(req.params.eventId)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.patch('/:id/status', requireAuth, requireRole('admin'), (req, res) => {
  try {
    const registration = registrationService.updateRegistrationStatus(req.params.id, req.body.status_daftar);
    res.json({
      success: true,
      message: 'Status pendaftaran berhasil diperbarui.',
      data: registration
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;
