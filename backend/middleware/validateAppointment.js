const { timeSlots, visitTypes } = require('../models/Appointment');

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body ?? {};

  if (
    typeof doctorId !== 'string' ||
    !/^[a-f0-9]{24}$/i.test(doctorId) ||
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !timeSlots.includes(timeSlot) ||
    !visitTypes.includes(visitType)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Choose a valid doctor, date, time slot, and visit type.',
    });
  }

  const bookingDate = new Date(`${date}T00:00:00.000Z`);
  const today = new Date().toISOString().slice(0, 10);

  if (
    Number.isNaN(bookingDate.getTime()) ||
    bookingDate.toISOString().slice(0, 10) !== date ||
    date < today
  ) {
    return res.status(400).json({
      success: false,
      message: 'Choose a valid appointment date that is today or later.',
    });
  }

  req.booking = { doctorId, date: bookingDate, timeSlot, visitType };
  next();
};