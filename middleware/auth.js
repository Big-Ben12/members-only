function isLoggedIn(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/login');
}

function isMember(req, res, next) {
  if (req.isAuthenticated() && req.user.is_member) {
    return next();
  }
  res.redirect('/join');
}

function isAdmin(req, res, next) {
  if (req.isAuthenticated() && req.user.is_admin) {
    return next();
  }
  res.status(403).send('Forbidden: Admin access required');
}

module.exports = { isLoggedIn, isMember, isAdmin };
