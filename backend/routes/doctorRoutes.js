const express = require('express');
const NodeCache = require('node-cache');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const cache = new NodeCache({ stdTTL: 60 });
const doctorsKey = 'doctors:all';
let cacheVersion = 0;

router.get('/', async (_req, res) => {
  res.set('Cache-Control', 'no-store');

  const cachedDoctors = cache.get(doctorsKey);

  if (cachedDoctors !== undefined) {
    res.set('X-Cache', 'HIT');
    return res.json({ success: true, doctors: cachedDoctors });
  }

  const versionAtRead = cacheVersion;
  const doctors = await Doctor.find()
    .select('name specialization consultationFee isAvailable')
    .sort({ name: 1 })
    .lean();

  if (versionAtRead === cacheVersion) {
    cache.set(doctorsKey, doctors);
  }

  res.set('X-Cache', 'MISS');
  return res.json({ success: true, doctors });
});

router.patch('/:id', authGuard, authorize('doctor'), async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(
    req.params.id,
    [{ $set: { isAvailable: { $not: ['$isAvailable'] } } }],
    { updatePipeline: true, returnDocument: 'after' },
  );

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor not found.',
    });
  }

  cacheVersion += 1;
  cache.del(doctorsKey);

  return res.json({ success: true, doctor });
});

module.exports = router;