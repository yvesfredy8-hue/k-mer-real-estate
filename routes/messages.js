const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Message, User, Property } = require('../models');
const { requireAuth } = require('../middleware/auth');
const { sendEmail, emailTemplates } = require('../config/email');

// GET inbox
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.session.user._id;
    const tab = req.query.tab || 'inbox';

    const [inbox, sent, unreadCount] = await Promise.all([
      Message.findAll({
        where: { receiver_id: userId },
        include: [
          { model: User, as: 'sender', attributes: ['id','name','avatar'] },
          { model: Property, as: 'property', attributes: ['id','title','images'] }
        ],
        order: [['createdAt', 'DESC']]
      }),
      Message.findAll({
        where: { sender_id: userId },
        include: [
          { model: User, as: 'receiver', attributes: ['id','name','avatar'] },
          { model: Property, as: 'property', attributes: ['id','title','images'] }
        ],
        order: [['createdAt', 'DESC']]
      }),
      Message.count({ where: { receiver_id: userId, read: false } })
    ]);

    // Shape for templates (add ._id aliases)
    const shapeMsg = (m) => {
      const v = m.get({ plain: true });
      v._id = v.id;
      if (v.sender)   { v.sender._id   = v.sender.id;   v.sender.images   = v.sender.images   || []; }
      if (v.receiver) { v.receiver._id = v.receiver.id; }
      if (v.property) { v.property._id = v.property.id; v.property.images = v.property.images || []; }
      return v;
    };

    res.render('messages/index', {
      inbox: inbox.map(shapeMsg),
      sent:  sent.map(shapeMsg),
      unreadCount, tab,
      title: 'Messagerie'
    });
  } catch (err) {
    console.error(err);
    res.render('messages/index', { inbox: [], sent: [], unreadCount: 0, tab: 'inbox', title: 'Messagerie' });
  }
});

// GET single message
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const message = await Message.findByPk(req.params.id, {
      include: [
        { model: User,     as: 'sender',   attributes: ['id','name','avatar','email','phone'] },
        { model: User,     as: 'receiver', attributes: ['id','name','avatar','email','phone'] },
        { model: Property, as: 'property', attributes: ['id','title','images','address','city','price'] }
      ]
    });

    if (!message) return res.redirect('/messages');

    const userId = req.session.user._id;
    if (message.sender_id !== userId && message.receiver_id !== userId) {
      req.flash('error', 'Accès non autorisé.');
      return res.redirect('/messages');
    }

    if (message.receiver_id === userId && !message.read) {
      await message.update({ read: true });
    }

    // Get thread
    const threadRows = await Message.findAll({
      where: {
        [Op.or]: [
          { sender_id: message.sender_id,   receiver_id: message.receiver_id },
          { sender_id: message.receiver_id, receiver_id: message.sender_id   }
        ],
        ...(message.property_id ? { property_id: message.property_id } : {})
      },
      include: [{ model: User, as: 'sender', attributes: ['id','name','avatar'] }],
      order: [['createdAt', 'ASC']]
    });

    const shapeThread = (m) => {
      const v = m.get({ plain: true });
      v._id = v.id;
      if (v.sender) { v.sender._id = v.sender.id; }
      return v;
    };

    const msgPlain = message.get({ plain: true });
    msgPlain._id = msgPlain.id;
    if (msgPlain.sender)   msgPlain.sender._id   = msgPlain.sender.id;
    if (msgPlain.receiver) msgPlain.receiver._id = msgPlain.receiver.id;
    if (msgPlain.property) {
      msgPlain.property._id = msgPlain.property.id;
      msgPlain.property.images = msgPlain.property.images || [];
      msgPlain.property.location = { city: msgPlain.property.city, address: msgPlain.property.address };
    }

    res.render('messages/show', {
      message: msgPlain,
      thread: threadRows.map(shapeThread),
      title: message.subject
    });
  } catch (err) {
    console.error(err);
    res.redirect('/messages');
  }
});

// POST send message
router.post('/', requireAuth, async (req, res) => {
  try {
    const { receiverId, propertyId, subject, content } = req.body;

    if (!receiverId || !content || !subject) {
      req.flash('error', 'Tous les champs sont requis.');
      return res.redirect(req.headers.referer || '/messages');
    }

    if (parseInt(receiverId) === req.session.user._id) {
      req.flash('error', 'Vous ne pouvez pas vous envoyer un message à vous-même.');
      return res.redirect(req.headers.referer || '/messages');
    }

    const [receiver, property] = await Promise.all([
      User.findByPk(receiverId),
      propertyId ? Property.findByPk(propertyId) : null
    ]);

    if (!receiver) {
      req.flash('error', 'Destinataire introuvable.');
      return res.redirect(req.headers.referer || '/messages');
    }

    await Message.create({
      sender_id:   req.session.user._id,
      receiver_id: parseInt(receiverId),
      property_id: propertyId ? parseInt(propertyId) : null,
      subject,
      content
    });

    if (receiver.notif_email) {
      try {
        const sender = await User.findByPk(req.session.user._id);
        sendEmail({ to: receiver.email, ...emailTemplates.newMessage(sender, property) });
      } catch(e) {}
    }

    req.flash('success', 'Message envoyé avec succès !');
    res.redirect('/messages?tab=sent');
  } catch (err) {
    console.error(err);
    req.flash('error', "Erreur lors de l'envoi.");
    res.redirect(req.headers.referer || '/messages');
  }
});

// POST reply
router.post('/:id/reply', requireAuth, async (req, res) => {
  try {
    const original = await Message.findByPk(req.params.id, {
      include: [{ model: User, as: 'sender', attributes: ['id','email','notif_email','name'] }]
    });
    if (!original) return res.redirect('/messages');

    const { content } = req.body;
    const receiverId = original.sender_id === req.session.user._id
      ? original.receiver_id
      : original.sender_id;

    await Message.create({
      sender_id:   req.session.user._id,
      receiver_id: receiverId,
      property_id: original.property_id,
      subject:     `Re: ${original.subject}`,
      content
    });

    if (original.sender && original.sender.notif_email) {
      try {
        const me = await User.findByPk(req.session.user._id);
        sendEmail({ to: original.sender.email, ...emailTemplates.newMessage(me, null) });
      } catch(e) {}
    }

    req.flash('success', 'Réponse envoyée !');
    res.redirect(`/messages/${req.params.id}`);
  } catch (err) {
    console.error(err);
    res.redirect('/messages');
  }
});

// DELETE message
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const msg = await Message.findByPk(req.params.id);
    if (!msg) return res.redirect('/messages');
    if (msg.sender_id !== req.session.user._id && msg.receiver_id !== req.session.user._id) {
      req.flash('error', 'Accès non autorisé.');
      return res.redirect('/messages');
    }
    await msg.destroy();
    req.flash('success', 'Message supprimé.');
    res.redirect('/messages');
  } catch (err) {
    res.redirect('/messages');
  }
});

module.exports = router;
