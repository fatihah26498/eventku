const express = require('express');
const eventService = require('../services/eventService');
const { requireAuth, requireRole } = require('../middlewares');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    res.json({
      success: true,
      data: eventService.listEvents()
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    res.json({
      success: true,
      data: eventService.getEventById(req.params.id)
    });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
});

router.post('/', requireAuth, requireRole('admin'), (req, res) => {
  try {
    const event = eventService.createEvent(req.body);
    res.status(201).json({
      success: true,
      message: 'Event berhasil ditambahkan.',
      data: event
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.put('/:id', requireAuth, requireRole('admin'), (req, res) => {
  try {
    const event = eventService.updateEvent(req.params.id, req.body);
    res.json({
      success: true,
      message: 'Event berhasil diperbarui.',
      data: event
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete('/:id', requireAuth, requireRole('admin'), (req, res) => {
  try {
    eventService.deleteEvent(req.params.id);
    res.json({
      success: true,
      message: 'Event berhasil dihapus.'
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;
