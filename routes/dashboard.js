const express = require('express');
const router = express.Router();
const { sequelize, Property, Message, User, Review, Favorite, Booking } = require('../models');
const { requireAuth } = require('../middleware/auth');
const PDFDocument = require('pdfkit');
// Dashboard main
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.session.user._id;
    const isAdmin = req.session.user.role === 'admin';
    let stats = {};

    if (isAdmin) {
      const [totalProperties, totalUsers, totalMessages] = await Promise.all([
        Property.count(),
        User.count(),
        Message.count()
      ]);
      const recentRows = await Property.findAll({
        include: [{ model: User, as: 'owner', attributes: ['id','name'] }],
        order: [['createdAt', 'DESC']],
        limit: 5
      });
      const recentProperties = recentRows.map(r => {
        const p = r.get({ plain: true });
        p._id = p.id;
        p.price = parseFloat(p.price);
        p.location = { city: p.city };
        if (p.owner) p.owner._id = p.owner.id;
        return p;
      });
      stats = { totalProperties, totalUsers, totalMessages, recentProperties };
    } else {
      const [myRows, unreadMessages, favoriteRows, bookingRows] = await Promise.all([
        Property.findAll({ where: { owner_id: userId }, order: [['createdAt', 'DESC']] }),
        Message.count({ where: { receiver_id: userId, read: false } }),
        Favorite.findAll({
          where: { user_id: userId },
          include: [{ model: Property, as: 'property' }],
          order: [['createdAt', 'DESC']]
        }),
        Booking.findAll({
          where: { user_id: userId },
          include: [{ model: Property, as: 'property' }],
          order: [['date', 'ASC']]
        })
      ]);

      const myProperties = myRows.map(r => {
        const p = r.get({ plain: true });
        p._id = p.id;
        p.price = parseFloat(p.price);
        p.averageRating = parseFloat(p.average_rating) || 0;
        p.images = p.images || [];
        p.location = { city: p.city, address: p.address };
        return p;
      });

      const favorites = favoriteRows.map(f => {
        const fav = f.get({ plain: true });
        if (fav.property) {
          fav.property._id = fav.property.id;
          fav.property.price = parseFloat(fav.property.price);
          fav.property.images = fav.property.images || [];
          fav.property.location = { city: fav.property.city };
        }
        return fav;
      });

      const bookings = bookingRows.map(b => {
        const bk = b.get({ plain: true });
        if (bk.property) {
          bk.property._id = bk.property.id;
          bk.property.price = parseFloat(bk.property.price);
          bk.property.images = bk.property.images || [];
          bk.property.location = { city: bk.property.city };
        }
        return bk;
      });

      const activeListings = myProperties.filter(p => p.available).length;
      const reservations = bookings.filter(b => b.status !== 'cancelled').length;

      stats = {
        myProperties,
        unreadMessages,
        activeListings,
        reservations,
        favorites: favorites.length,
        favoritesData: favorites,
        bookingsData: bookings
      };
    }

    res.render('dashboard/index', {
      stats, isAdmin,
      title: isAdmin ? 'Administration' : 'My Dashboard',
      currentPage: 'overview',
    });
  } catch (err) {
    console.error(err);
    res.render('dashboard/index', { stats: {}, isAdmin: false, title: 'Dashboard' });
  }
});

// bookings
router.get('/bookings', async (req, res) => {
  try {
    const userId = req.session.user._id;
    const user = req.session.user;  // Assuming 'user' for render

    // Await the Promise here!
    const bookings = await Booking.findAll({
      where: { user_id: userId },
      include: [{ model: Property, as: 'property' }],
      order: [['date', 'ASC']]
    });

    // Decide based on request type (e.g., AJAX/API vs. full page)
    if (req.headers.accept?.includes('application/json') || req.xhr) {
      return res.json({ success: true, bookings });
    }
    return res.render('dashboard/bookings', { user, title: 'My bookings', bookings });
  } catch (error) {
    // Safe guard: check if headers already sent
    if (!res.headersSent) {
      return res.status(500).json({ success: false, error: error.message });
    }
    console.error(error);
  }
});

// Profile
router.get('/profile', requireAuth, async (req, res) => {
  const row = await User.findByPk(req.session.user._id);
  const user = row.get({ plain: true });
  user._id = user.id;
  user.notifications = { email: user.notif_email, messages: user.notif_messages };
  res.render('dashboard/profile', { user, title: 'My Profile' });
});

// Update profile
router.put('/profile', requireAuth, async (req, res) => {
  try {
    const { name, phone, emailNotifications, messageNotifications } = req.body;
    const row = await User.findByPk(req.session.user._id);
    await row.update({
      name,
      phone: phone || null,
      notif_email:    emailNotifications    === 'on',
      notif_messages: messageNotifications  === 'on'
    });
    req.session.user = { ...req.session.user, name: row.name };
    req.flash('success', 'Profile updated!');
    res.redirect('/dashboard/profile');
  } catch (err) {
    req.flash('error', 'Error updating profile.');
    res.redirect('/dashboard/profile');
  }
});

// Export PDF report
router.get('/report/pdf', requireAuth, async (req, res) => {
  try {
    const userId = req.session.user._id;
    const isAdmin = req.session.user.role === 'admin';

    const rows = isAdmin
      ? await Property.findAll({ include: [{ model: User, as: 'owner', attributes: ['name','email'] }] })
      : await Property.findAll({ where: { owner_id: userId } });

    const properties = rows.map(r => {
      const p = r.get({ plain: true });
      p.price = parseFloat(p.price);
      p.averageRating = parseFloat(p.average_rating) || 0;
      p.reviews = p.reviews || [];
      p.location = { city: p.city };
      return p;
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=report-kmer-${Date.now()}.pdf`);

    const doc = new PDFDocument({ margin: 50, size: 'A4', bufferPages: true });
    doc.pipe(res);

    doc.rect(0, 0, doc.page.width, 100).fill('#1a3c5e');
    doc.fillColor('#d4af37').fontSize(28).font('Helvetica-Bold').text('K-Mer Real Estate', 50, 30);
    doc.fillColor('white').fontSize(14).font('Helvetica').text('Listings Report', 50, 65);
    doc.moveDown(4);

    doc.fillColor('#333').fontSize(11).text(
      `Generated on: ${new Date().toLocaleDateString('en-GB', { dateStyle: 'full' })}`,
      { align: 'right' }
    );
    doc.moveDown();

    const totalValue = properties.reduce((s, p) => s + p.price, 0);
    const available  = properties.filter(p => p.available).length;

    doc.fontSize(16).fillColor('#1a3c5e').font('Helvetica-Bold').text('Summary');
    doc.moveDown(0.5);
    doc.fontSize(11).fillColor('#555').font('Helvetica');
    doc.text(`• Total listings: ${properties.length}`);
    doc.text(`• Active listings: ${available}`);
    doc.text(`• Total value: ${totalValue.toLocaleString('en-GB')} FCFA`);
    doc.moveDown();

    doc.moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).strokeColor('#d4af37').lineWidth(2).stroke();
    doc.moveDown();

    doc.fontSize(16).fillColor('#1a3c5e').font('Helvetica-Bold').text('Listings');
    doc.moveDown(0.5);

    properties.forEach((p, i) => {
      if (doc.y > 700) doc.addPage();
      doc.fontSize(12).fillColor('#1a3c5e').font('Helvetica-Bold').text(`${i + 1}. ${p.title}`);
      doc.fontSize(10).fillColor('#555').font('Helvetica')
        .text(`   Type: ${p.type} | Operation: ${p.status} | Price: ${p.price.toLocaleString('en-GB')} FCFA`)
        .text(`   City: ${p.city} | Available: ${p.available ? 'Yes' : 'No'} | Views: ${p.views || 0}`)
        .text(`   Rating: ${p.averageRating > 0 ? `${p.averageRating}/5` : 'No reviews'}`);
      if (isAdmin && p.owner) {
        doc.text(`   Owner: ${p.owner.name} (${p.owner.email})`);
      }
      doc.moveDown(0.5);
      doc.moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).strokeColor('#eee').lineWidth(1).stroke();
      doc.moveDown(0.3);
    });

    const pageCount = doc.bufferedPageRange().count;
    for (let i = 0; i < pageCount; i++) {
      doc.switchToPage(i);
      doc.fontSize(9).fillColor('#999').text(
        `K-Mer Real Estate — Douala, Cameroon | Page ${i + 1} / ${pageCount}`,
        50, doc.page.height - 40, { align: 'center' }
      );
    }
    doc.end();
  } catch (err) {
    console.error(err);
    req.flash('error', 'Error generating report.');
    res.redirect('/dashboard');
  }
});

module.exports = router;