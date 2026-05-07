const express = require('express');
const router = express.Router();
const { Op, fn, col } = require('sequelize');
const { Property, User } = require('../models');

router.get('/', async (req, res) => {
  try {
    const [featuredRows, recentRows, total, forSale, forRent, cityRows] = await Promise.all([
      Property.findAll({
        where: { available: true, featured: true },
        include: [{ model: User, as: 'owner', attributes: ['id','name'] }],
        limit: 6
      }),
      Property.findAll({
        where: { available: true },
        include: [{ model: User, as: 'owner', attributes: ['id','name'] }],
        order: [['createdAt', 'DESC']],
        limit: 8
      }),
      Property.count({ where: { available: true } }),
      Property.count({ where: { available: true, status: 'vente' } }),
      Property.count({ where: { available: true, status: 'location' } }),
      Property.findAll({ attributes: [[fn('DISTINCT', col('city')), 'city']], raw: true })
    ]);

    const shapeRow = (r) => {
      const p = r.get({ plain: true });
      p._id = p.id;
      p.price = parseFloat(p.price);
      p.averageRating = parseFloat(p.average_rating) || 0;
      p.images = p.images || [];
      p.location = { city: p.city, address: p.address };
      if (p.owner) p.owner._id = p.owner.id;
      return p;
    };

    res.render('index', {
      featured: featuredRows.map(shapeRow),
      recent:   recentRows.map(shapeRow),
      stats: {
        total,
        forSale,
        forRent,
        cities: cityRows.length
      },
      title: 'K-Mer Immobilier - Accueil'
    });
  } catch (err) {
    console.error(err);
    res.render('index', {
      featured: [], recent: [],
      stats: { total: 0, forSale: 0, forRent: 0, cities: 0 },
      title: 'K-Mer Immobilier'
    });
  }
});

module.exports = router;
