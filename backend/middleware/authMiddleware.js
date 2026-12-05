import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Middleware that protects private routes using a Bearer JWT.
 * Attaches req.userId and req.user when authentication succeeds.
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Not authorized: missing or malformed Authorization header.',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        message: 'Not authorized: authentication token is missing.',
      });
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      console.error('JWT_SECRET is not configured in environment variables.');
      return res.status(500).json({
        message: 'Server authentication configuration error.',
      });
    }

    const decoded = jwt.verify(token, jwtSecret);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        message: 'Not authorized: user account no longer exists.',
      });
    }

    req.userId = user._id.toString();
    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Not authorized: invalid or expired token.',
      });
    }

    console.error('Auth middleware error:', error.message);
    return res.status(500).json({
      message: 'Server error while verifying authentication.',
    });
  }
};

export default protect;
