const authService = require('./services/authService');

function getTokenFromRequest(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.replace('Bearer ', '').trim();
}

function requireAuth(req, res, next) {
  const token = getTokenFromRequest(req);
  const user = authService.getUserByToken(token);

  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Silakan login terlebih dahulu.'
    });
  }

  req.token = token;
  req.user = user;
  next();
}

function requireRole(role) {
  return function roleMiddleware(req, res, next) {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak untuk role ini.'
      });
    }

    next();
  };
}

module.exports = {
  requireAuth,
  requireRole,
  getTokenFromRequest
};
