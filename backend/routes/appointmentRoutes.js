const express = require('express');
const { randomUUID } = require('node:crypto');
const Doctor = require('../models/Doctor');
const { Appointment } = require('../models/Appointment');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');

const router = express.Router();

router.post('/', authGuard, authorize('patient'), validateAppointment, async (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.booking;
  const doctor = await Doctor.findOne({ _id: doctorId, isAvailable: true });

  if (!doctor) {
    return res.status(400).json({
      success: false,
      message: 'This doctor is unavailable. Please choose another doctor.',
    });
  }

  const fee = visitType === 'video'
    ? Math.round(doctor.consultationFee * 0.8)
    : doctor.consultationFee;

  try {
    const appointment = await Appointment.create({
      appointmentNo: `MS-${randomUUID()}`,
      patientId: req.user.id,
      doctorId,
      date,
      timeSlot,
      visitType,
      fee,
    });

    return res.status(201).json({
      success: true,
      appointmentNo: appointment.appointmentNo,
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.timeSlot) {
      return res.status(409).json({
        success: false,
        message: 'This slot is already booked. Please choose another time.',
      });
    }

    throw error;
  }
});

router.get('/my', authGuard, authorize('patient'), async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 })
    .populate('doctorId', 'name specialization');

  return res.json({ success: true, appointments });
});

router.patch('/:id/cancel', authGuard, async (req, res) => {
  const { id } = req.params;

  if (!/^[a-f0-9]{24}$/i.test(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment ID.',
    });
  }

  const appointment = await Appointment.findById(id);

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found.',
    });
  }

  if (String(appointment.patientId) !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You can only cancel your own appointment.',
    });
  }

  const updatedAppointment = await Appointment.findOneAndUpdate(
    { _id: id, patientId: req.user.id, status: 'booked' },
    { $set: { status: 'cancelled' } },
    { new: true, runValidators: true },
  ).populate('doctorId', 'name specialization');

  if (!updatedAppointment) {
    return res.status(400).json({
      success: false,
      message: 'Only booked appointments can be cancelled.',
    });
  }

  return res.json({ success: true, appointment: updatedAppointment });
});

const previousStatus = new Map([
  ['checked-in', 'booked'],
  ['in-consultation', 'checked-in'],
  ['completed', 'in-consultation'],
]);

router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res) => {
  const { id } = req.params;
  const nextStatus = req.body?.status;
  const requiredStatus = previousStatus.get(nextStatus);

  if (!requiredStatus) {
    return res.status(400).json({
      success: false,
      message: 'Choose checked-in, in-consultation, or completed.',
    });
  }

  const appointment = await Appointment.findOneAndUpdate(
    { _id: id, status: requiredStatus },
    { $set: { status: nextStatus } },
    { returnDocument: 'after', runValidators: true },
  );

  if (appointment) {
    return res.json({ success: true, appointment });
  }

  if (!(await Appointment.exists({ _id: id }))) {
    return res.status(404).json({ success: false, message: 'Appointment not found.' });
  }

  return res.status(400).json({
    success: false,
    message: `An appointment must be ${requiredStatus} before it can move to ${nextStatus}.`,
  });
});

module.exports = router;