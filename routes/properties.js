const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Property, User, Review } = require('../models');
const { requireAuth, requireAgent } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const path = require('path');
const fs = require('fs');

// Helper: shape a Property row for templates (adds .location, ._id, etc.)
function shape(row, reviews = [], owner = null) {
  const p = row.get ? row.get({ plain: true }) : { ...row };
  p._id = p.id;
  p.price = parseFloat(p.price) || 0;
  p.surface = p.surface ? parseFloat(p.surface) : null;
  p.latitude = parseFloat(p.latitude) || 0;
  p.longitude = parseFloat(p.longitude) || 0;
  p.average_rating = parseFloat(p.average_rating) || 0;
  p.averageRating = p.average_rating;
  p.location = { address: p.address, city: p.city, district: p.district, latitude: p.latitude, longitude: p.longitude };
  p.features = p.features || [];
  p.images   = p.images   || [];
  p.reviews  = reviews;
  if (owner) p.owner = owner;
  return p;
}

// GET all properties with filters
router.get('/', async (req, res) => {
  try {
    const { type, status, city, minPrice, maxPrice, rooms, q, page = 1 } = req.query;
    const limit = 12;
    const offset = (page - 1) * limit;

    const where = { available: true };
    if (type)   where.type   = type;
    if (status) where.status = status;
    if (city)   where.city   = { [Op.like]: `%${city}%` };
    if (rooms)  where.rooms  = { [Op.gte]: parseInt(rooms) };
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = parseFloat(minPrice);
      if (maxPrice) where.price[Op.lte] = parseFloat(maxPrice);
    }
    if (q) where[Op.or] = [
      { title:       { [Op.like]: `%${q}%` } },
      { description: { [Op.like]: `%${q}%` } },
      { city:        { [Op.like]: `%${q}%` } },
      { address:     { [Op.like]: `%${q}%` } }
    ];

    const { count, rows } = await Property.findAndCountAll({
      where,
      include: [{ model: User, as: 'owner', attributes: ['id','name','phone','avatar'] }],
      order: [['createdAt', 'DESC']],
      limit,
      offset
    });

    const properties = rows.map(r => shape(r, [], r.owner ? r.owner.get({ plain: true }) : null));

    res.render('properties/index', {
      properties,
      total: count,
      page: parseInt(page),
      pages: Math.ceil(count / limit),
      filters: req.query,
      title: 'Annonces Immobilières'
    });
  } catch (err) {
    console.error(err);
    res.render('properties/index', { properties: [], total: 0, page: 1, pages: 0, filters: {}, title: 'Annonces' });
  }
});

// GET new property form
router.get('/new', requireAuth, requireAgent, (req, res) => {
  res.render('properties/new', { title: 'Nouvelle Annonce', property: null });
});

// POST create property
router.post('/', requireAuth, requireAgent, upload.array('images', 10), async (req, res) => {
  try {
    const { title, description, type, status, price, surface, rooms, bathrooms, address, city, district, latitude, longitude } = req.body;
    const features = Array.isArray(req.body.features) ? req.body.features : req.body.features ? [req.body.features] : [];
    const images = req.files ? req.files.map(f => `/uploads/properties/${f.filename}`) : [];

    if (images.length === 0) {
      req.flash('error', 'Veuillez ajouter au moins une photo.');
      return res.redirect('/properties/new');
    }

    const property = await Property.create({
      title, description, type, status,
      price: parseFloat(price),
      surface: surface ? parseFloat(surface) : null,
      rooms: parseInt(rooms) || 0,
      bathrooms: parseInt(bathrooms) || 0,
      features,
      images,
      address, city, district,
      latitude:  parseFloat(latitude)  || 0,
      longitude: parseFloat(longitude) || 0,
      owner_id: req.session.user._id
    });

    req.flash('success', 'Annonce publiée avec succès !');
    res.redirect(`/properties/${property.id}`);
  } catch (err) {
    console.error(err);
    if (req.files) req.files.forEach(f => { try { fs.unlinkSync(f.path); } catch(e){} });
    req.flash('error', 'Erreur lors de la publication: ' + err.message);
    res.redirect('/properties/new');
  }
});

// GET single property
router.get('/:id', async (req, res) => {
  try {
    const row = await Property.findByPk(req.params.id, {
      include: [
        { model: User, as: 'owner', attributes: ['id','name','phone','email','avatar','createdAt'] },
        { model: Review, as: 'reviews', include: [{ model: User, as: 'user', attributes: ['id','name','avatar'] }] }
      ]
    });

    if (!row) { req.flash('error', 'Annonce introuvable.'); return res.redirect('/properties'); }

    await row.increment('views');

    const ownerPlain = row.owner ? row.owner.get({ plain: true }) : null;
    if (ownerPlain) ownerPlain._id = ownerPlain.id;

    const reviewsPlain = (row.reviews || []).map(r => {
      const rv = r.get({ plain: true });
      rv._id = rv.id;
      rv.user = r.user ? { ...r.user.get({ plain: true }), _id: r.user.id } : null;
      rv.rating = parseFloat(rv.rating);
      return rv;
    });

    const property = shape(row, reviewsPlain, ownerPlain);
    property.views = (property.views || 0) + 1;

    // Similar properties
    const similarRows = await Property.findAll({
      where: { id: { [Op.ne]: row.id }, type: row.type, city: row.city, available: true },
      include: [{ model: User, as: 'owner', attributes: ['id','name'] }],
      limit: 3
    });
    const similar = similarRows.map(r => shape(r, [], r.owner ? r.owner.get({ plain: true }) : null));

    res.render('properties/show', { property, similar, title: property.title });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Erreur lors du chargement.');
    res.redirect('/properties');
  }
});

// GET edit form
router.get('/:id/edit', requireAuth, async (req, res) => {
  try {
    const row = await Property.findByPk(req.params.id);
    if (!row || row.owner_id !== req.session.user._id) {
      req.flash('error', 'Accès non autorisé.');
      return res.redirect('/dashboard');
    }
    res.render('properties/edit', { property: shape(row), title: "Modifier l'annonce" });
  } catch (err) {
    res.redirect('/dashboard');
  }
});

// PUT update property
router.put('/:id', requireAuth, upload.array('newImages', 10), async (req, res) => {
  try {
    const row = await Property.findByPk(req.params.id);
    if (!row || row.owner_id !== req.session.user._id) {
      req.flash('error', 'Accès non autorisé.');
      return res.redirect('/dashboard');
    }

    const { title, description, type, status, price, surface, rooms, bathrooms, address, city, district, latitude, longitude, removeImages } = req.body;
    const features = Array.isArray(req.body.features) ? req.body.features : req.body.features ? [req.body.features] : [];

    let images = [...(row.images || [])];
    if (removeImages) {
      const toRemove = Array.isArray(removeImages) ? removeImages : [removeImages];
      toRemove.forEach(imgPath => {
        try { fs.unlinkSync(path.join(__dirname, '../public', imgPath)); } catch(e){}
        images = images.filter(i => i !== imgPath);
      });
    }
    if (req.files && req.files.length > 0) {
      images = [...images, ...req.files.map(f => `/uploads/properties/${f.filename}`)];
    }

    await row.update({
      title, description, type, status,
      price: parseFloat(price),
      surface: surface ? parseFloat(surface) : null,
      rooms: parseInt(rooms) || 0,
      bathrooms: parseInt(bathrooms) || 0,
      features, images, address, city, district,
      latitude:  parseFloat(latitude)  || 0,
      longitude: parseFloat(longitude) || 0
    });

    req.flash('success', 'Annonce mise à jour !');
    res.redirect(`/properties/${row.id}`);
  } catch (err) {
    console.error(err);
    req.flash('error', 'Erreur lors de la mise à jour.');
    res.redirect(`/properties/${req.params.id}/edit`);
  }
});

// DELETE property
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const row = await Property.findByPk(req.params.id);
    if (!row) return res.redirect('/dashboard');

    const isOwner = row.owner_id === req.session.user._id;
    const isAdmin = req.session.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      req.flash('error', 'Accès non autorisé.');
      return res.redirect('/dashboard');
    }

    (row.images || []).forEach(imgPath => {
      try { fs.unlinkSync(path.join(__dirname, '../public', imgPath)); } catch(e){}
    });
    await row.destroy();
    req.flash('success', 'Annonce supprimée.');
    res.redirect('/dashboard');
  } catch (err) {
    req.flash('error', 'Erreur lors de la suppression.');
    res.redirect('/dashboard');
  }
});

// POST add review
router.post('/:id/reviews', requireAuth, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const propertyId = parseInt(req.params.id);
    const userId = req.session.user._id;

    const existing = await Review.findOne({ where: { property_id: propertyId, user_id: userId } });
    if (existing) {
      req.flash('error', 'Vous avez déjà laissé un avis pour cette annonce.');
      return res.redirect(`/properties/${req.params.id}`);
    }

    await Review.create({ property_id: propertyId, user_id: userId, rating: parseFloat(rating), comment });

    // Recalculate average rating
    const reviews = await Review.findAll({ where: { property_id: propertyId } });
    const avg = reviews.reduce((s, r) => s + parseFloat(r.rating), 0) / reviews.length;
    await Property.update({ average_rating: Math.round(avg * 10) / 10 }, { where: { id: propertyId } });

    req.flash('success', 'Merci pour votre avis !');
    res.redirect(`/properties/${req.params.id}#reviews`);
  } catch (err) {
    console.error(err);
    req.flash('error', 'Erreur lors de la soumission.');
    res.redirect(`/properties/${req.params.id}`);
  }
});

module.exports = router;
