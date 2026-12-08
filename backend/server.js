require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const User = require('./models/User');
const { Appointment } = require('./models/Appointment');
const authRoutes = require('./routes/authRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const requestLogger = require('./middleware/requestLogger');
require('./listeners/reminderListener');
const app = express();
const port = process.env.PORT || 5000;

app.use(requestLogger);
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/appointments', appointmentRoutes);
app.use('/api/v1/doctors', doctorRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

app.use((error, _req, res, _next) => {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'That email already has an account.',
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid record ID.',
    });
  }

  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((item) => item.message);

    return res.status(400).json({
      success: false,
      message: messages.join(' '),
      errors: messages,
    });
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON.' });
  }

  console.error('Request failed:', error.name);
  return res.status(500).json({ success: false, message: 'Server error.' });
});

async function start() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error('Set MONGO_URI and JWT_SECRET in backend/.env.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  await User.init();
  await Appointment.init();

  app.listen(port, () => {
    console.log(`MediSlot API listening on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error('Could not start the API:', error.message);
  process.exit(1);
});