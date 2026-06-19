const express = require('express');
const attendanceService = require('../services/attendanceService');
const { requireAuth, requireRole } = require('../middlewares');

const router = express.Router();

router.patch('/:registrationId', requireAuth, requireRole('admin'), (req, res) => {
  try {
    const attendance = attendanceService.updateAttendance(req.params.registrationId, req.body.status_hadir);
    res.json({
      success: true,
      message: 'Status kehadiran berhasil diperbarui.',
      data: attendance
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/rekap/:eventId', requireAuth, requireRole('admin'), (req, res) => {
  try {
    res.json({
      success: true,
      data: attendanceService.getAttendanceRecap(req.params.eventId)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
