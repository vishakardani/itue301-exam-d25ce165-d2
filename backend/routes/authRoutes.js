const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

router.post('/register', async (req, res) => {
  const { name, email, phone, password } = req.body ?? {};

  if ([name, email, phone, password].some((value) => typeof value !== 'string')) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, phone and password are required.',
    });
  }

  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({
      success: false,
      message: 'Use a password of at least 8 characters and at most 72 bytes.',
    });
  }

  await User.create({
    name,
    email,
    phone: phone.trim(),
    password: await bcrypt.hash(password, 12),
    role: 'patient',
  });

  return res.status(201).json({
    success: true,
    message: 'Account created. You can now sign in.',
  });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required.',
    });
  }

  const account = await User.findOne({
    email: email.trim().toLowerCase(),
  }).select('+password');

  if (
    !account ||
    Buffer.byteLength(password, 'utf8') > 72 ||
    !(await bcrypt.compare(password, account.password))
  ) {
    return res.status(401).json({
      success: false,
      message: 'Email or password is incorrect.',
    });
  }

  const user = { id: account.id, name: account.name, role: account.role };
  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' },
  );

  return res.json({ success: true, user, token });
});

module.exports = router;