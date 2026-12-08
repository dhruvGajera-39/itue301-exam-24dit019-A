const crypto = require('node:crypto');
const express = require('express');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');

const router = express.Router();

function createAppointmentNo() {
  return `MS${Date.now()}${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

router.post('/', authGuard, authorize('patient'), validateAppointment, async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.body.doctorId);
    if (!doctor) {
      return res.status(400).json({ success: false, message: 'Selected doctor does not exist' });
    }
    if (!doctor.isAvailable) {
      return res.status(400).json({ success: false, message: 'Selected doctor is unavailable' });
    }

    const existingAppointment = await Appointment.findOne({
      doctorId: doctor._id,
      date: req.body.date,
      timeSlot: req.body.timeSlot,
      status: { $ne: 'cancelled' },
    });
    if (existingAppointment) {
      return res.status(409).json({ success: false, message: 'This doctor and time slot are already booked' });
    }

    const fee = req.body.visitType === 'video'
      ? Math.round(doctor.consultationFee * 0.8)
      : doctor.consultationFee;

    const appointment = await Appointment.create({
      appointmentNo: createAppointmentNo(),
      patientId: req.user.id,
      doctorId: doctor._id,
      date: req.body.date,
      timeSlot: req.body.timeSlot,
      visitType: req.body.visitType,
      fee,
      status: 'booked',
    });

    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date.toISOString().slice(0, 10),
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      appointment,
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization');

    return res.json({ success: true, appointments });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own appointments' });
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    return res.json({ success: true, message: 'Appointment cancelled', appointment });
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    const nextStatus = {
      booked: 'checked-in',
      'checked-in': 'in-consultation',
      'in-consultation': 'completed',
    }[appointment.status];

    if (!nextStatus || req.body.status !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from ${appointment.status}`,
      });
    }

    appointment.status = nextStatus;
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    return res.json({ success: true, appointment });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
