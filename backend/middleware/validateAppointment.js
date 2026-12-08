const mongoose = require('mongoose');

const allowedTimeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const allowedVisitTypes = ['in-person', 'video'];

function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;

  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'A valid doctorId is required' });
  }

  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ success: false, message: 'Date must use YYYY-MM-DD format' });
  }

  const [year, month, day] = date.split('-').map(Number);
  const localDate = new Date(year, month - 1, day);
  if (localDate.getFullYear() !== year || localDate.getMonth() !== month - 1 || localDate.getDate() !== day) {
    return res.status(400).json({ success: false, message: 'Date is not a valid calendar date' });
  }

  const now = new Date();
  const clinicToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (localDate < clinicToday) {
    return res.status(400).json({ success: false, message: 'Appointment date cannot be in the past' });
  }

  if (!allowedTimeSlots.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'Select a valid appointment time slot' });
  }

  if (!allowedVisitTypes.includes(visitType)) {
    return res.status(400).json({ success: false, message: 'Visit type must be in-person or video' });
  }

  req.body.date = new Date(Date.UTC(year, month - 1, day));
  req.body.visitType = visitType;
  return next();
}

module.exports = validateAppointment;
