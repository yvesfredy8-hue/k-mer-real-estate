const express = require('express');
const router = express.Router();
const { Property, User, Message } = require('../models');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.use(requireAuth, requireAdmin);

router.get('/', async (req, res) => {
  const [users, properties, messages] = await Promise.all([
    User.count(), Property.count(), Message.count()
  ]);
  res.render('admin/index', { stats: { users, properties, messages }, title: 'Administration' });
});

router.get('/users', async (req, res) => {
  const rows = await User.findAll({ order: [['createdAt', 'DESC']] });
  const users = rows.map(r => { const u = r.get({ plain: true }); u._id = u.id; return u; });
  res.render('admin/users', { users, title: 'Gestion Utilisateurs' });
});

router.put('/users/:id/role', async (req, res) => {
  await User.update({ role: req.body.role }, { where: { id: req.params.id } });
  req.flash('success', 'Rôle mis à jour.');
  res.redirect('/admin/users');
});

router.delete('/users/:id', async (req, res) => {
  await User.destroy({ where: { id: req.params.id } });
  req.flash('success', 'Utilisateur supprimé.');
  res.redirect('/admin/users');
});

router.get('/properties', async (req, res) => {
  const rows = await Property.findAll({
    include: [{ model: User, as: 'owner', attributes: ['id','name','email'] }],
    order: [['createdAt', 'DESC']]
  });
  const properties = rows.map(r => {
    const p = r.get({ plain: true });
    p._id = p.id;
    p.price = parseFloat(p.price);
    p.average_rating = parseFloat(p.average_rating) || 0;
    p.averageRating = p.average_rating;
    p.images = p.images || [];
    p.reviews = p.reviews || [];
    p.location = { city: p.city };
    if (p.owner) p.owner._id = p.owner.id;
    return p;
  });
  res.render('admin/properties', { properties, title: 'Gestion Annonces' });
});

router.put('/properties/:id/toggle', async (req, res) => {
  const row = await Property.findByPk(req.params.id);
  if (row) await row.update({ available: !row.available });
  req.flash('success', 'Statut mis à jour.');
  res.redirect('/admin/properties');
});

router.put('/properties/:id/feature', async (req, res) => {
  const row = await Property.findByPk(req.params.id);
  if (row) await row.update({ featured: !row.featured });
  req.flash('success', 'Mise en avant mise à jour.');
  res.redirect('/admin/properties');
});

module.exports = router;
