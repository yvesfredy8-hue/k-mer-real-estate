require('dotenv').config();
const express = require('express');
const session = require('express-session');
const flash = require('express-flash');
const methodOverride = require('method-override');
const i18n = require('i18n');
const path = require('path');
const { sequelize } = require('./models');

const app = express();

// DB Connection + sync tables
sequelize.authenticate()
  .then(() => {
    console.log('✅ MySQL connecté');
    return sequelize.sync({ alter: true });
  })
  .then(() => console.log('✅ Tables synchronisées'))
  .catch(err => console.error('❌ MySQL erreur:', err));

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(i18n.init);

// Session
app. use(session ({
secret: process. env. SESSION_SECRET || 'kmer-secret-2026', 
proxy: process. env.NODE_ENV === 'production', 
resave: false, saveUninitialized: false,
cookie: { maxAge: 24 * 60 * 60 * 1000, 
  secure: process. env.NODE_ENV === 'production'
}
}));

app.use(flash());

// Global variables
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.success_msg = req.flash('success');
  res.locals.error_msg = req.flash('error');
  next();
});

// Middleware pour rendre l'utilisateur disponible dans toutes les vues
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.currentLang = req.getLocale();
  res.locals.__ = res.__;
  next();
});

// Route pour changer la langue
app.get('/language/:lang', (req, res) => {
  const lang = req.params.lang;
  if (['fr', 'en'].includes(lang)) {
    res.cookie('language', lang, { maxAge: 365 * 24 * 60 * 60 * 1000 }); // 1 an
    req.setLocale(lang);
  }
  res.redirect(req.get('referer') || '/');
});

// Routes
app.use('/', require('./routes/index'));
app.use('/auth', require('./routes/auth'));
app.use('/properties', require('./routes/properties'));
app.use('/dashboard', require('./routes/dashboard'));
app.use('/messages', require('./routes/messages'));
app.use('/api', require('./routes/api'));
app.use('/admin', require('./routes/admin'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 K-Mer Real Estate sur http://localhost:${PORT}`));

module.exports = app;
