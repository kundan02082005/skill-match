const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Company = require('../models/Company');

const JWT_SECRET = () => process.env.JWT_SECRET || 'skillmatch_dev_jwt_secret_key_2026_secure_random_string';

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    JWT_SECRET(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const protect = async (req, res, next) => {
  try {
    let token = '';
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.query && req.query.token) {
      // Allows authenticated file download/preview links in admin portal
      token = req.query.token;
    }

    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    const decoded = jwt.verify(token, JWT_SECRET());
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: 'User account no longer exists.' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Your account has been deactivated by an administrator.' });
    }

    req.user = user;

    if (user.role === 'company') {
      const company = await Company.findOne({ user: user._id });
      req.company = company || null;
    }

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }
    return res.status(401).json({ message: 'Invalid authentication token.' });
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET());
      const user = await User.findById(decoded.id);
      if (user && user.isActive) {
        req.user = user;
      }
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
};

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      message: `Access denied. This resource is restricted to ${allowedRoles.join(' or ')} accounts.`,
    });
  }
  next();
};

module.exports = {
  generateToken,
  protect,
  optionalAuth,
  authorizeRoles,
};
