const jwt = require('jsonwebtoken');

module.exports = function authGuard(req, res, next) {
  const match = /^Bearer (\S+)$/i.exec(req.get('Authorization') || '');

  if (!match) {
    return res.status(401).json({ success: false, message: 'Sign in to continue.' });
  }

  try {
    const { id, role } = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    });
    req.user = { id, role };
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Your session is invalid or expired. Please sign in again.',
    });
  }

  next();
};