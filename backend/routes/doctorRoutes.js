const express = require('express');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const doctors = await Doctor.find().sort({ name: 1 });
    return res.json({ success: true, doctors });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    return res.json({ success: true, doctor });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
