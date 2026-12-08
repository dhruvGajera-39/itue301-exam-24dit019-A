const express = require('express');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const cache = require('../config/cache');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const cachedDoctors = cache.get('doctors:all');
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, doctors: cachedDoctors });
    }

    const doctors = await Doctor.find().sort({ name: 1 });
    cache.set('doctors:all', doctors, 60);
    res.set('X-Cache', 'MISS');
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
    cache.del('doctors:all');
    return res.json({ success: true, doctor });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
