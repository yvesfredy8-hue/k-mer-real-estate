# K-Mer REAL ESTATE 🏠

Plateforme immobilière complète pour le marché camerounais — Douala, Yaoundé et tout le pays.

## Update
1-Traduction en /fr
2-Le Dashboard du client on met réservation et favoris  à la place de mes annonces et le nombre de vu //
3-sur la page d’accueil on ajoute une section de why choose k-mer real estate ?
Et autre section qui présente  les 6 membres de l’équip//

## Stack Technique

- **Backend** : Node.js, Express.js
- **Base de données** : MongoDB (Mongoose)
- **Templates** : EJS
- **Upload** : Multer
- **Email** : Nodemailer
- **PDF** : PDFKit
- **Cartes** : Leaflet.js + OpenStreetMap
- **Auth** : express-session + bcryptjs

---

## Installation

```bash
# 1. Cloner / décompresser le projet
cd k-mer-real-estate

# 2. Installer les dépendances
npm install

# 3. Configurer l'environnement
cp .env.example .env
# Éditer .env avec vos valeurs (MongoDB URI, email, etc.)

# 4. Peupler la base avec des données de démo
node seed.js

# 5. Démarrer le serveur
npm run dev       # développement (nodemon)
npm start         # production
```

Accéder sur : **http://localhost:3000**

---

## Comptes de démo (après seed)

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| Admin | admin@kmer-immo.cm | password123 |
| Agent | agent@kmer-immo.cm | password123 |
| Agent | agent2@kmer-immo.cm | password123 |
| Utilisateur | user@kmer-immo.cm | password123 |

---

## Fonctionnalités

### 🏠 Annonces
- ✅ CRUD complet (créer, lire, modifier, supprimer)
- ✅ Upload d'images via Multer → `public/uploads/properties` (10 images, 5MB, JPG/PNG/WEBP)
- ✅ Prévisualisation des images avec drag & drop
- ✅ Filtres avancés (type, statut, ville, prix, surface)
- ✅ Pagination
- ✅ Biens similaires
- ✅ Compteur de vues

### 🗺️ Carte Interactive
- ✅ Leaflet.js + OpenStreetMap (aucune clé API requise)
- ✅ Carte sur la page d'accueil avec markers prix
- ✅ Carte sur chaque annonce
- ✅ Sélecteur de position lors de la création d'annonce
- ✅ Bascule grille/carte sur la page des annonces

### 💬 Messagerie Interne
- ✅ Inbox et messages envoyés
- ✅ Threads de conversation
- ✅ Réponse directe dans la conversation
- ✅ Badge de messages non lus (polling 30s)
- ✅ Modal de contact depuis une annonce

### 📧 Notifications Email (Nodemailer)
- ✅ Email de bienvenue à l'inscription
- ✅ Notification lors de réception d'un message
- ✅ Notification d'approbation d'annonce
- ✅ Templates HTML branded K-Mer

### ⭐ Évaluations & Avis
- ✅ Notation 1-5 étoiles par propriété
- ✅ Commentaires utilisateurs
- ✅ Moyenne calculée automatiquement
- ✅ Un seul avis par utilisateur par annonce

### 📄 Export PDF
- ✅ Rapport PDF via PDFKit avec header branded
- ✅ Vue agent : rapport de ses propres annonces
- ✅ Vue admin : rapport global de toutes les annonces
- ✅ Statistiques : valeur totale, annonces actives, etc.

### 🔌 API RESTful
```
GET  /api/properties          → Liste avec filtres
GET  /api/properties/:id      → Détail d'une propriété
GET  /api/map-properties      → Markers pour carte
GET  /api/stats               → Statistiques publiques
GET  /api/messages/unread     → Compteur messages non lus (auth)
GET  /api/cities              → Liste des villes (autocomplétion)
```

### 🛡️ Administration
- ✅ Tableau de bord admin
- ✅ Gestion utilisateurs (rôles, suppression)
- ✅ Gestion annonces (activation, mise en vedette, suppression)
- ✅ Recherche live dans les tableaux
- ✅ Export PDF global

### 💼 Dashboard Professionnel
- ✅ Sidebar responsive Navy/Gold
- ✅ Statistiques par carte animées
- ✅ Actions rapides
- ✅ Liste de mes annonces avec édition/suppression
- ✅ Profil utilisateur avec préférences de notifications

---

## Structure

```
k-mer-real-estate/
├── app.js                    # Point d'entrée
├── seed.js                   # Données de démo
├── .env.example
├── config/
│   └── email.js              # Nodemailer + templates
├── middleware/
│   ├── auth.js               # Guards (auth/agent/admin)
│   └── upload.js             # Multer config
├── models/
│   ├── User.js
│   ├── Property.js
│   └── Message.js
├── routes/
│   ├── index.js
│   ├── auth.js
│   ├── properties.js
│   ├── messages.js
│   ├── dashboard.js
│   ├── api.js
│   └── admin.js
├── views/
│   ├── index.ejs             # Accueil
│   ├── partials/
│   │   ├── header.ejs
│   │   ├── footer.ejs
│   │   └── sidebar.ejs       # Sidebar dashboard
│   ├── auth/                 # Login, Register
│   ├── properties/           # Index, Show, New/Edit
│   ├── messages/             # Inbox, Thread
│   ├── dashboard/            # Overview, Profile
│   └── admin/                # Index, Users, Properties
└── public/
    ├── css/
    │   ├── main.css
    │   ├── dashboard.css
    │   └── properties.css
    └── uploads/
        └── properties/       # Images uploadées
```

---

## Variables d'environnement

```env
MONGODB_URI=mongodb://localhost:27017/kmer-realestate
SESSION_SECRET=votre-secret-aleatoire
PORT=3000

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=votre@gmail.com
EMAIL_PASS=votre-app-password-gmail

# Upload
MAX_FILE_SIZE=5242880
```

> Pour Gmail : activer la vérification 2 étapes puis générer un "App Password" dans les paramètres de sécurité.

---

## Roadmap Possible

- [ ] Paiement en ligne (Monetbil / MTN Mobile Money)
- [ ] Application mobile React Native
- [ ] Messagerie temps réel (Socket.io)
- [ ] Notifications push (Firebase)
- [ ] Visites virtuelles 360°
- [ ] Signature électronique de contrats

---

*K-Mer Immobilier — Développé avec ❤️ pour le Cameroun*
