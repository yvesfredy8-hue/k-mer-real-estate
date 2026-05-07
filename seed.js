/**
 * K-Mer Immobilier — MySQL Seed Script
 * Usage: node seed.js
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Property, Review, Message } = require('./models');

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL connecté');

    // Force-sync: drop & recreate all tables
    await sequelize.sync({ force: true });
    console.log('✅ Tables recréées');

    // ── USERS ──────────────────────────────────────────────
    // const pw = await bcrypt.hash('password123', 10);

    const [admin, agent1, agent2, user1, user2] = await Promise.all([
      User.create({ name: 'Admin K-Mer',      email: 'admin@kmer-immo.cm',  password: 'admin123', phone: '+237 699 000 001', role: 'admin',  verified: true }),
      User.create({ name: 'Jean-Paul Mbarga', email: 'agent@kmer-immo.cm',  password: 'agent123', phone: '+237 677 123 456', role: 'agent',  verified: true }),
      User.create({ name: 'Marie Nguimbus',   email: 'agent2@kmer-immo.cm', password: 'agent123', phone: '+237 655 789 012', role: 'agent',  verified: true }),
      User.create({ name: 'Pierre Fotso',     email: 'user@kmer-immo.cm',   password: 'user123', phone: '+237 691 345 678', role: 'user',   verified: true }),
      User.create({ name: 'Sophie Biya',      email: 'user2@kmer-immo.cm',  password: 'user123', phone: '+237 670 234 567', role: 'user',   verified: true })
    ]);
    // Note: hooks will re-hash; to avoid double-hashing we set raw password and let beforeCreate do the hashing
    console.log('✅ 5 utilisateurs créés');

    // ── PROPERTIES ─────────────────────────────────────────
    const p1 = await Property.create({
      title: 'Villa de Luxe avec Piscine — Bonapriso',
      description: 'Magnifique villa moderne de 400m² au cœur du quartier résidentiel de Bonapriso. 5 chambres spacieuses, piscine privée, jardin paysager, sécurité 24h/24. Finitions haut de gamme, cuisine équipée, salles de bains en marbre. Garage pour 3 voitures.',
      type: 'villa', status: 'vente', price: 185000000, surface: 400, rooms: 5, bathrooms: 4,
      features: ['parking','piscine','securite','climatisation','jardin','generatrice'],
      images: [],
      address: 'Rue des Flamboyants, Bonapriso', city: 'Douala', district: 'Bonapriso',
      latitude: 4.0511, longitude: 9.6993,
      owner_id: agent1.id, featured: true, views: 342, average_rating: 4.8
    });

    const p2 = await Property.create({
      title: 'Appartement Moderne 3 Pièces — Akwa',
      description: 'Bel appartement refait à neuf au 4ème étage avec ascenseur. Salon lumineux, 2 chambres, cuisine américaine équipée, balcon avec vue sur la ville. Résidence sécurisée avec gardien et parking souterrain.',
      type: 'appartement', status: 'location', price: 350000, surface: 95, rooms: 3, bathrooms: 2,
      features: ['parking','securite','climatisation','balcon','ascenseur'],
      images: [],
      address: 'Avenue de Gaulle, Akwa', city: 'Douala', district: 'Akwa',
      latitude: 4.0611, longitude: 9.7071,
      owner_id: agent1.id, featured: true, views: 218, average_rating: 4.2
    });

    const p3 = await Property.create({
      title: 'Maison Familiale 4 Chambres — Makepe',
      description: 'Belle maison de plain-pied avec 4 chambres dans la zone résidentielle de Makepe Missoke. Grande cour clôturée, cuisine séparée, salon-salle à manger, 2 salles de bains. Générateur inclus.',
      type: 'maison', status: 'location', price: 280000, surface: 180, rooms: 4, bathrooms: 2,
      features: ['parking','securite','jardin','generatrice'],
      images: [],
      address: 'Rue Makepe Missoke', city: 'Douala', district: 'Makepe',
      latitude: 4.0721, longitude: 9.7341,
      owner_id: agent2.id, views: 156, average_rating: 4.0
    });

    const p4 = await Property.create({
      title: 'Terrain Constructible 500m² — Logpom',
      description: 'Terrain viabilisé de 500m² en zone résidentielle de Logpom, titré et sécurisé. Accès route bitumée, eau courante, électricité disponibles. Idéal pour construction de villa ou immeuble.',
      type: 'terrain', status: 'vente', price: 22000000, surface: 500, rooms: 0, bathrooms: 0,
      features: [], images: [],
      address: 'Zone Résidentielle, Logpom', city: 'Douala', district: 'Logpom',
      latitude: 4.0841, longitude: 9.7491,
      owner_id: agent1.id, views: 89, average_rating: 0
    });

    const p5 = await Property.create({
      title: 'Bureau Meublé 80m² — Bonanjo',
      description: 'Espace de bureau moderne et entièrement meublé au cœur du quartier des affaires de Bonanjo. 3 bureaux privatifs, salle de réunion, espace réception. Climatisation centralisée, internet fibre.',
      type: 'bureau', status: 'location', price: 450000, surface: 80, rooms: 0, bathrooms: 1,
      features: ['parking','securite','climatisation','ascenseur','generatrice'],
      images: [],
      address: 'Immeuble La Falaise, Bonanjo', city: 'Douala', district: 'Bonanjo',
      latitude: 4.0451, longitude: 9.7011,
      owner_id: agent2.id, views: 124, average_rating: 0
    });

    const p6 = await Property.create({
      title: 'Studio Meublé — Bastos Yaoundé',
      description: 'Studio tout équipé dans la résidence diplomatique de Bastos. Séjour/chambre, kitchenette équipée, salle de bain, balcon. Résidence fermée avec vigile 24h. Internet inclus.',
      type: 'appartement', status: 'location', price: 180000, surface: 35, rooms: 1, bathrooms: 1,
      features: ['securite','climatisation','balcon'], images: [],
      address: 'Résidence Les Palmiers, Bastos', city: 'Yaoundé', district: 'Bastos',
      latitude: 3.8833, longitude: 11.5167,
      owner_id: agent1.id, featured: true, views: 201, average_rating: 4.5
    });

    const p7 = await Property.create({
      title: 'Villa Duplex — Omnisport Yaoundé',
      description: 'Duplex de standing avec vue panoramique sur la ville. R+1 comprenant salon double, cuisine, bureau, suite parentale, 3 chambres, grande terrasse. Parking 2 voitures, jardin arborisé.',
      type: 'villa', status: 'vente', price: 125000000, surface: 320, rooms: 5, bathrooms: 3,
      features: ['parking','securite','climatisation','jardin','terrasse','generatrice'],
      images: [],
      address: 'Quartier Omnisport', city: 'Yaoundé', district: 'Omnisport',
      latitude: 3.8534, longitude: 11.4979,
      owner_id: agent2.id, views: 267, average_rating: 4.3
    });

    const p8 = await Property.create({
      title: 'Magasin Commercial 120m² — New Bell',
      description: 'Grand local commercial de 120m² en rez-de-chaussée sur l\'axe principal de New Bell. Grande vitrine sur rue, réserve arrière, toilettes. Électricité triphasée. Fort passage.',
      type: 'magasin', status: 'location', price: 300000, surface: 120, rooms: 0, bathrooms: 1,
      features: ['securite'], images: [],
      address: 'Avenue New Bell, Douala 3', city: 'Douala', district: 'New Bell',
      latitude: 4.0521, longitude: 9.6891,
      owner_id: agent2.id, views: 73, average_rating: 0
    });

    console.log('✅ 8 propriétés créées');

    // ── REVIEWS ────────────────────────────────────────────
    await Promise.all([
      Review.create({ property_id: p1.id, user_id: user1.id, rating: 5,   comment: 'Propriété exceptionnelle, vue imprenable. Je recommande vivement !' }),
      Review.create({ property_id: p1.id, user_id: user2.id, rating: 4.5, comment: 'Très belle villa, bien entretenue. Quartier calme et résidentiel.' }),
      Review.create({ property_id: p2.id, user_id: user1.id, rating: 4,   comment: 'Très bon rapport qualité/prix. Quartier bien desservi.' }),
      Review.create({ property_id: p3.id, user_id: user2.id, rating: 4,   comment: 'Bien situé et spacieux. Quartier calme.' }),
      Review.create({ property_id: p6.id, user_id: user1.id, rating: 4.5, comment: 'Parfait pour un séjour professionnel. Très bien situé.' }),
      Review.create({ property_id: p7.id, user_id: user2.id, rating: 4,   comment: 'Belle propriété bien construite. Vue exceptionnelle.' }),
      Review.create({ property_id: p7.id, user_id: user1.id, rating: 4.5, comment: 'Duplex magnifique, finitions de qualité.' })
    ]);
    console.log('✅ 7 avis créés');

    // ── MESSAGES ───────────────────────────────────────────
    await Promise.all([
      Message.create({
        sender_id: user1.id, receiver_id: agent1.id, property_id: p1.id,
        subject: `Intéressé par: ${p1.title}`,
        content: 'Bonjour, je suis très intéressé par cette villa. Serait-il possible d\'organiser une visite ce week-end ?',
        read: false
      }),
      Message.create({
        sender_id: agent1.id, receiver_id: user1.id, property_id: p1.id,
        subject: `Re: Intéressé par: ${p1.title}`,
        content: 'Bonjour M. Fotso, bien sûr ! Je suis disponible samedi à 10h ou dimanche à 15h. Quelle date vous convient ?',
        read: true
      }),
      Message.create({
        sender_id: user2.id, receiver_id: agent2.id, property_id: p3.id,
        subject: 'Question sur la maison à Makepe',
        content: 'Bonjour, est-ce que le prix est négociable ? Y a-t-il des charges supplémentaires ?',
        read: false
      })
    ]);
    console.log('✅ 3 messages créés');

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('COMPTES DE CONNEXION:');
    console.log('─────────────────────');
    console.log('🔑 Admin    → admin@kmer-immo.cm    | admin123');
    console.log('🏠 Agent 1  → agent@kmer-immo.cm    | agent123');
    console.log('🏠 Agent 2  → agent2@kmer-immo.cm   | agent123');
    console.log('👤 User 1   → user@kmer-immo.cm     | user123');
    console.log('👤 User 2   → user2@kmer-immo.cm    | user123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur seed:', err);
    process.exit(1);
  }
}

seed();
