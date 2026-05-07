const express = require('express');
const router = express.Router();
const { Op, fn, col, literal } = require('sequelize');
const { Property, User, Message, Review, Favorite, Booking } = require('../models');
const { requireAuth } = require('../middleware/auth');

function shapeForApi(row) {
  const p = row.get ? row.get({ plain: true }) : { ...row };
  p._id = p.id;
  p.price = parseFloat(p.price);
  p.averageRating = parseFloat(p.average_rating) || 0;
  p.images = p.images || [];
  p.features = p.features || [];
  p.location = {
    address:   p.address,
    city:      p.city,
    district:  p.district,
    latitude:  parseFloat(p.latitude)  || 0,
    longitude: parseFloat(p.longitude) || 0
  };
  return p;
}

// GET /api/properties
router.get('/properties', async (req, res) => {
  try {
    const { type, status, city, minPrice, maxPrice } = req.query;
    const where = { available: true };
    if (type)   where.type   = type;
    if (status) where.status = status;
    if (city)   where.city   = { [Op.like]: `%${city}%` };
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = parseFloat(minPrice);
      if (maxPrice) where.price[Op.lte] = parseFloat(maxPrice);
    }

    const rows = await Property.findAll({
      where,
      include: [{ model: User, as: 'owner', attributes: ['id','name','phone'] }],
      order: [['createdAt', 'DESC']],
      limit: 50
    });

    res.json({ success: true, count: rows.length, data: rows.map(shapeForApi) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/properties/:id
router.get('/properties/:id', async (req, res) => {
  try {
    const row = await Property.findByPk(req.params.id, {
      include: [
        { model: User,   as: 'owner',   attributes: ['id','name','phone','email','avatar'] },
        { model: Review, as: 'reviews', include: [{ model: User, as: 'user', attributes: ['id','name','avatar'] }] }
      ]
    });
    if (!row) return res.status(404).json({ success: false, error: 'Propriété introuvable' });
    res.json({ success: true, data: shapeForApi(row) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/map-properties — markers for Leaflet
router.get('/map-properties', async (req, res) => {
  try {
    const { city, type, status } = req.query;
    const where = {
      available: true,
      latitude:  { [Op.ne]: 0 },
      longitude: { [Op.ne]: 0 }
    };
    if (city)   where.city   = { [Op.like]: `%${city}%` };
    if (type)   where.type   = type;
    if (status) where.status = status;

    const rows = await Property.findAll({
      where,
      attributes: ['id','title','type','status','price','address','city','latitude','longitude','images','average_rating'],
      limit: 100
    });

    res.json({ success: true, data: rows.map(shapeForApi) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/stats
router.get('/stats', async (req, res) => {
  try {
    const [total, forSale, forRent, cityRows] = await Promise.all([
      Property.count({ where: { available: true } }),
      Property.count({ where: { available: true, status: 'vente' } }),
      Property.count({ where: { available: true, status: 'location' } }),
      Property.findAll({ attributes: [[fn('DISTINCT', col('city')), 'city']], raw: true })
    ]);
    res.json({ success: true, data: { total, forSale, forRent, cities: cityRows.length } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/messages/unread
router.get('/messages/unread', requireAuth, async (req, res) => {
  try {
    const count = await Message.count({ where: { receiver_id: req.session.user._id, read: false } });
    res.json({ success: true, count });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/cities
router.get('/cities', async (req, res) => {
  try {
    const rows = await Property.findAll({
      attributes: [[fn('DISTINCT', col('city')), 'city']],
      raw: true
    });
    const cities = rows.map(r => r.city).filter(Boolean).sort();
    res.json({ success: true, data: cities });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── FAVORITES ────────────────────────────────────────────────

// Toggle favorite
router.post('/favorites/:propertyId', requireAuth, async (req, res) => {
  try {
    const userId = req.session.user._id;
    const propertyId = parseInt(req.params.propertyId);
    const existing = await Favorite.findOne({ where: { user_id: userId, property_id: propertyId } });
    if (existing) {
      await existing.destroy();
      return res.json({ success: true, favorited: false, message: 'Removed from favourites' });
    }
    await Favorite.create({ user_id: userId, property_id: propertyId });
    res.json({ success: true, favorited: true, message: 'Added to favourites' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Check if favorited
router.get('/favorites/:propertyId', requireAuth, async (req, res) => {
  try {
    const userId = req.session.user._id;
    const existing = await Favorite.findOne({ where: { user_id: userId, property_id: parseInt(req.params.propertyId) } });
    res.json({ success: true, favorited: !!existing });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── BOOKINGS ─────────────────────────────────────────────────

// Create booking
router.post('/bookings', requireAuth, async (req, res) => {
  try {
    const userId = req.session.user._id;
    const { propertyId, date, time, message } = req.body;
    if (!propertyId || !date) return res.status(400).json({ success: false, error: 'Missing fields' });
    // Check no duplicate booking on same date
    const dup = await Booking.findOne({ where: { user_id: userId, property_id: propertyId, date } });
    if (dup) return res.status(409).json({ success: false, error: 'You already have a booking for this date' });
    const booking = await Booking.create({ user_id: userId, property_id: propertyId, date, time: time || '10:00', message: message || '' });
    res.json({ success: true, booking, message: 'Viewing booked successfully!' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/bookings', async (req, res) => {
  try {
    const userId = req.session.user._id;
    const bookings = await Booking.findOne({ where: { user_id: userId, property_id: parseInt(req.params.propertyId) } });
    res.json({ success: true, bookings });
  } catch(error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Cancel booking
router.delete('/bookings/:id', requireAuth, async (req, res) => {
  try {
    const userId = req.session.user._id;
    const booking = await Booking.findOne({ where: { id: req.params.id, user_id: userId } });
    if (!booking) return res.status(404).json({ success: false, error: 'Booking not found' });
    await booking.destroy();
    res.json({ success: true, message: 'Booking cancelled' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
