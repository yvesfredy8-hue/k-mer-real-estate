const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    req.flash('error', 'Veuillez vous connecter pour accéder à cette page.');
    return res.redirect('/auth/login');
  }
  next();
};

const requireAgent = (req, res, next) => {
  if (!req.session.user || !['agent', 'admin'].includes(req.session.user.role)) {
    req.flash('error', 'Accès réservé aux agents immobiliers.');
    return res.redirect('/dashboard');
  }
  next();
};

const requireAdmin = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'admin') {
    req.flash('error', 'Accès administrateur requis.');
    return res.redirect('/dashboard');
  }
  next();
};

module.exports = { requireAuth, requireAgent, requireAdmin };
