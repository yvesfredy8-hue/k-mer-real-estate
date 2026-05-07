const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: `"K-Mer Immobilier" <${process.env.EMAIL_USER}>`,
      to, subject, html
    });
    return true;
  } catch (err) {
    console.error('Email error:', err);
    return false;
  }
};

// Templates
const emailTemplates = {
  newMessage: (sender, property) => ({
    subject: `Nouveau message concernant: ${property?.title || 'une propriété'}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#f5f5f5;padding:20px;border-radius:10px">
        <div style="background:#1a3c5e;padding:20px;border-radius:8px 8px 0 0;text-align:center">
          <h1 style="color:#d4af37;margin:0">K-Mer Immobilier</h1>
        </div>
        <div style="background:white;padding:30px;border-radius:0 0 8px 8px">
          <h2 style="color:#1a3c5e">Vous avez reçu un nouveau message</h2>
          <p>De la part de: <strong>${sender.name}</strong></p>
          ${property ? `<p>Concernant: <strong>${property.title}</strong></p>` : ''}
          <a href="${process.env.APP_URL || 'http://localhost:3000'}/messages" 
             style="background:#d4af37;color:white;padding:12px 24px;border-radius:5px;text-decoration:none;display:inline-block;margin-top:15px">
            Voir le message
          </a>
          <hr style="margin:20px 0;border:1px solid #eee">
          <p style="color:#999;font-size:12px">K-Mer Immobilier - Douala, Cameroun</p>
        </div>
      </div>
    `
  }),

  propertyApproved: (property) => ({
    subject: `Votre annonce "${property.title}" a été approuvée`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#1a3c5e">Annonce approuvée ✅</h2>
        <p>Votre annonce <strong>${property.title}</strong> est maintenant visible sur K-Mer Immobilier.</p>
        <a href="${process.env.APP_URL || 'http://localhost:3000'}/properties/${property._id}"
           style="background:#d4af37;color:white;padding:10px 20px;border-radius:5px;text-decoration:none">
          Voir l'annonce
        </a>
      </div>
    `
  }),

  welcome: (user) => ({
    subject: 'Bienvenue sur K-Mer Immobilier !',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
        <div style="background:#1a3c5e;padding:20px;text-align:center">
          <h1 style="color:#d4af37">K-Mer Immobilier</h1>
        </div>
        <div style="padding:30px">
          <h2>Bienvenue, ${user.name} !</h2>
          <p>Votre compte a été créé avec succès. Vous pouvez maintenant rechercher, publier et gérer vos propriétés.</p>
          <a href="${process.env.APP_URL || 'http://localhost:3000'}/properties"
             style="background:#d4af37;color:white;padding:12px 24px;border-radius:5px;text-decoration:none">
            Explorer les propriétés
          </a>
        </div>
      </div>
    `
  })
};

module.exports = { sendEmail, emailTemplates };
