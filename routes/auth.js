const express = require('express');
const router = express.Router();
const { User } = require('../models');
const { sendEmail, emailTemplates } = require('../config/email');

router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('auth/login', { title: 'Connexion' });
});

// router.post('/login', async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     const user = await User.findOne({ where: { email: email.toLowerCase() } });
//     if (!user || !(await user.comparePassword(password))) {
//       req.flash('error', 'Mot de passe incorrect.');
//       return res.redirect('/auth/login');
//     }
//     req.session.user = { _id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar };
//     req.flash('success', `Bienvenue, ${user.name} !`);
//     const returnTo = req.session.returnTo || '/dashboard';
//     delete req.session.returnTo;
//     res.redirect(returnTo);
//   } catch (err) {
//     console.error(err);
//     req.flash('error', 'Erreur lors de la connexion.');
//     res.redirect('/auth/login');
//   }
// });
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('=== LOGIN ATTEMPT ===');
    console.log('Email:', email);
    console.log('Password entered:', password);
    console.log('Password length:', password ? password.length : 0);
    
    const user = await User.findOne({ where: { email: email.toLowerCase() } });
    
    if (!user) {
      console.log('User not found');
      req.flash('error', 'Email non trouvé.');
      return res.redirect('/auth/login');
    }
    
    console.log('User found:', user.email);
    console.log('User role:', user.role);
    console.log('Stored password hash:', user.password.substring(0, 60) + '...');
    
    // Check if comparePassword method exists
    if (typeof user.comparePassword !== 'function') {
      console.error('ERROR: comparePassword method is missing!');
      req.flash('error', 'Erreur de configuration.');
      return res.redirect('/auth/login');
    }
    
    const isMatch = await user.comparePassword(password);
    console.log('Password match result:', isMatch);
    
    if (!isMatch) {
      console.log('Password incorrect');
      req.flash('error', 'Mot de passe incorrect.');
      return res.redirect('/auth/login');
    }
    
    console.log('Login successful!');
    req.session.user = { 
      id: user.id,  // Changed from _id to id for consistency
      _id: user.id, // Keep both for compatibility
      name: user.name, 
      email: user.email, 
      role: user.role, 
      avatar: user.avatar 
    };
    req.flash('success', `Bienvenue, ${user.name} !`);
    const returnTo = req.session.returnTo || '/dashboard';
    delete req.session.returnTo;
    res.redirect(returnTo);
  } catch (err) {
    console.error('Login error:', err);
    req.flash('error', 'Erreur lors de la connexion.');
    res.redirect('/auth/login');
  }
});

router.get('/register', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('auth/register', { title: 'Inscription' });
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;
    const exists = await User.findOne({ where: { email: email.toLowerCase() } });
    if (exists) {
      req.flash('error', 'Cet email est déjà utilisé.');
      return res.redirect('/auth/register');
    }
    const allowedRole = ['user', 'agent'].includes(role) ? role : 'user';
    const user = await User.create({ name, email, password, phone, role: allowedRole });
    try { sendEmail({ to: user.email, ...emailTemplates.welcome(user) }); } catch(e) {}
    req.session.user = { _id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar };
    req.flash('success', 'Compte créé avec succès ! Bienvenue !');
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Erreur lors de l\'inscription: ' + err.message);
    res.redirect('/auth/register');
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

module.exports = router;
