const express = require('express');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/', async (_req, res) => {
  const doctors = await Doctor.find()
    .select('name specialization consultationFee isAvailable')
    .sort({ name: 1 });

  return res.json({ success: true, doctors });
});

router.patch('/:id', authGuard, authorize('doctor'), async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(
    req.params.id,
    [{ $set: { isAvailable: { $not: ['$isAvailable'] } } }],
    { updatePipeline: true, returnDocument: 'after' },
  );

  if (!doctor) {
    return res.status(404).json({ success: false, message: 'Doctor not found.' });
  }

  return res.json({ success: true, doctor });
});

module.exports = router;