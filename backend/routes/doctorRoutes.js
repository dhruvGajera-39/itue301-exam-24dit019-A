const express = require('express');
const Doctor = require('../models/Doctor');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const doctors = await Doctor.find().sort({ name: 1 });
    return res.json({ success: true, doctors });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
