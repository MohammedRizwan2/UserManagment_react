import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

export const protect = async (req, res, next) => {
  let token = req.headers.authorization?.split(' ')[1];

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

      // Find user and attach to request object
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'User not found' });
      }

      if (req.user.isBlocked) {
        return res.status(401).json({ message: 'User is blocked' });
      }

      next(); // Move to the controller
    } catch (error) {
      console.error("Auth middleware error:", error.message);
      // Return here to prevent calling next() or sending multiple responses
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    // This else now correctly corresponds to the "if (token)"
    return res.status(401).json({ message: 'No token found, authorization denied' });
  }
};

export const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as an admin' });
  }
};