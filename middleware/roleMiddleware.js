// middleware/roleMiddleware.js
module.exports = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    // Debug log to see what the middleware receives
    console.log('Decoded user:', req.user);

    // allow if role matches any of allowedRoles
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    next();
  };
};
