/**
 * K-Mer Real Estate — i18n system
 * Bilingual EN/FR with localStorage persistence
 */
window.KMER_I18N = (function() {
  const translations = {
    // ── NAV ──────────────────────────────────────────────────
    'nav.listings':   { en: 'Listings',   fr: 'Annonces' },
    'nav.buy':        { en: 'Buy',        fr: 'Acheter' },
    'nav.rent':       { en: 'Rent',       fr: 'Louer' },
    'nav.map':        { en: 'Map',        fr: 'Carte' },
    'nav.login':      { en: 'Log In',     fr: 'Connexion' },
    'nav.signup':     { en: 'Sign Up',    fr: 'S\'inscrire' },
    'nav.dashboard':  { en: 'Dashboard',  fr: 'Tableau de bord' },
    'nav.new_listing':{ en: 'New Listing',fr: 'Nouvelle annonce' },
    'nav.profile':    { en: 'My Profile', fr: 'Mon profil' },
    'nav.admin':      { en: 'Administration', fr: 'Administration' },
    'nav.logout':     { en: 'Log Out',    fr: 'Déconnexion' },

    // ── FOOTER ───────────────────────────────────────────────
    'footer.tagline': { en: 'The leading real estate platform in Cameroon. Find your ideal property in Douala, Yaoundé and across the country.', fr: 'La première plateforme immobilière au Cameroun. Trouvez votre bien idéal à Douala, Yaoundé et dans tout le pays.' },
    'footer.nav':     { en: 'Navigation', fr: 'Navigation' },
    'footer.all':     { en: 'All Listings', fr: 'Toutes les annonces' },
    'footer.buy':     { en: 'Buy',  fr: 'Acheter' },
    'footer.rent':    { en: 'Rent', fr: 'Louer' },
    'footer.land':    { en: 'Land', fr: 'Terrain' },
    'footer.account': { en: 'Account',  fr: 'Compte' },
    'footer.contact': { en: 'Contact',  fr: 'Contact' },
    'footer.rights':  { en: 'All rights reserved.', fr: 'Tous droits réservés.' },
    'footer.made':    { en: 'Made with ❤️ in Cameroon', fr: 'Fait avec ❤️ au Cameroun' },

    // ── HOME PAGE ────────────────────────────────────────────
    'home.hero_badge':    { en: '🇨🇲 Real Estate in Cameroon',  fr: '🇨🇲 Immobilier au Cameroun' },
    'home.hero_title':    { en: 'Find your <span>ideal</span> property on K-Mer', fr: 'Trouvez votre bien <span>idéal</span> sur K-Mer' },
    'home.hero_sub':      { en: 'Houses, apartments, offices and land in Douala, Yaoundé and across Cameroon.', fr: 'Maisons, appartements, bureaux et terrains à Douala, Yaoundé et dans tout le Cameroun.' },
    'home.search_ph':     { en: 'City, neighbourhood…', fr: 'Ville, quartier…' },
    'home.search_btn':    { en: 'Search', fr: 'Rechercher' },
    'home.op_all':        { en: 'Buy or Rent', fr: 'Achat ou Location' },
    'home.op_buy':        { en: 'Buy', fr: 'Acheter' },
    'home.op_rent':       { en: 'Rent', fr: 'Louer' },
    'home.type_all':      { en: 'All types', fr: 'Tous types' },
    'home.stat1':         { en: 'Active Listings', fr: 'Annonces actives' },
    'home.stat2':         { en: 'For Sale',        fr: 'À vendre' },
    'home.stat3':         { en: 'For Rent',        fr: 'À louer' },
    'home.stat4':         { en: 'Cities Covered',  fr: 'Villes couvertes' },
    'home.featured_title':{ en: 'Featured <span>Listings</span>', fr: 'Annonces en <span>Vedette</span>' },
    'home.view_all':      { en: 'View all', fr: 'Voir tout' },
    'home.new_title':     { en: 'Recent <span>Listings</span>', fr: 'Nouvelles <span>Annonces</span>' },
    'home.why_badge':     { en: 'Our Advantage', fr: 'Notre avantage' },
    'home.why_title':     { en: 'Why Choose <span>K-Mer</span> Real Estate?', fr: 'Pourquoi choisir <span>K-Mer</span> Immobilier ?' },
    'home.why_sub':       { en: 'Since our founding, we have guided Cameroonians through their real estate projects with expertise and transparency.', fr: 'Depuis notre création, nous accompagnons les Camerounais dans leurs projets immobiliers avec expertise et transparence.' },
    'home.why1_title':    { en: 'Guaranteed Reliability', fr: 'Fiabilité garantie' },
    'home.why1_text':     { en: 'All our listings are verified. Buy or rent with complete confidence thanks to our rigorous validation process.', fr: 'Toutes nos annonces sont vérifiées. Achetez ou louez en toute confiance grâce à notre processus de validation rigoureux.' },
    'home.why2_title':    { en: 'Nationwide Coverage', fr: 'Couverture nationale' },
    'home.why2_text':     { en: 'From Douala to Yaoundé, from Bafoussam to Garoua — we cover all major cities in Cameroon.', fr: 'De Douala à Yaoundé, de Bafoussam à Garoua — nous couvrons toutes les grandes villes du Cameroun.' },
    'home.why3_title':    { en: 'Personalised Support', fr: 'Accompagnement personnalisé' },
    'home.why3_text':     { en: 'Our expert agents guide you every step of the way: search, viewing, negotiation and signing.', fr: 'Nos agents experts vous accompagnent à chaque étape : recherche, visite, négociation et signature.' },
    'home.why4_title':    { en: 'Maximum Responsiveness', fr: 'Réactivité maximale' },
    'home.why4_text':     { en: 'Contact an owner or agent in seconds thanks to our instant messaging system.', fr: 'Contactez un propriétaire ou un agent en quelques secondes grâce à notre messagerie instantanée.' },
    'home.why5_title':    { en: 'Transparent Pricing', fr: 'Prix transparents' },
    'home.why5_text':     { en: 'No hidden fees. Displayed prices are real prices, expressed in FCFA for complete transparency.', fr: 'Aucun frais caché. Les prix affichés sont les prix réels, exprimés en FCFA pour une totale transparence.' },
    'home.why6_title':    { en: 'Modern Platform', fr: 'Plateforme moderne' },
    'home.why6_text':     { en: 'Available on mobile, tablet and desktop. Search, filter and manage your properties anywhere, anytime.', fr: 'Accessible sur mobile, tablette et desktop. Recherchez, filtrez et gérez vos biens partout, à tout moment.' },
    'home.team_badge':    { en: 'The Faces of K-Mer', fr: 'Les visages de K-Mer' },
    'home.team_title':    { en: 'Our <span>Team</span>', fr: 'Notre <span>Équipe</span>' },
    'home.team_sub':      { en: 'Passionate professionals dedicated to your real estate project.', fr: 'Des professionnels passionnés et engagés au service de votre projet immobilier.' },
    'home.cta_title':     { en: 'Ready to list your property?', fr: 'Prêt à publier votre bien ?' },
    'home.cta_sub':       { en: 'Join K-Mer Real Estate and reach thousands of buyers and renters across Cameroon.', fr: 'Rejoignez K-Mer Immobilier et touchez des milliers d\'acheteurs et locataires au Cameroun.' },
    'home.cta_browse':    { en: 'Browse Listings', fr: 'Explorer les annonces' },
    'home.cta_post':      { en: 'Post a Listing', fr: 'Publier une annonce' },
    'home.map_badge':     { en: 'Geolocation', fr: 'Géolocalisation' },
    'home.map_title':     { en: 'Properties on the <span>Map</span>', fr: 'Biens sur la <span>Carte</span>' },

    // ── PROPERTY CARD (shared) ────────────────────────────────
    'prop.for_sale':  { en: 'For Sale', fr: 'À vendre' },
    'prop.for_rent':  { en: 'For Rent', fr: 'À louer' },
    'prop.shared':    { en: 'Shared',   fr: 'Colocation' },
    'prop.featured':  { en: 'Featured', fr: 'Vedette' },
    'prop.beds':      { en: 'bd.',      fr: 'ch.' },
    'prop.baths':     { en: 'ba.',      fr: 'sdb.' },
    'prop.view':      { en: 'View',     fr: 'Voir' },
    'prop.month':     { en: '/month',   fr: '/mois' },
    'prop.fcfa':      { en: 'FCFA',     fr: 'FCFA' },

    // ── DASHBOARD ────────────────────────────────────────────
    'dash.hello':         { en: 'Hello',           fr: 'Bonjour' },
    'dash.subtitle':      { en: 'Here is an overview of your activity on K-Mer Real Estate.', fr: 'Voici un aperçu de votre activité sur K-Mer Immobilier.' },
    'dash.bookings':      { en: 'Bookings',         fr: 'Réservations' },
    'dash.active':        { en: 'Active Listings',  fr: 'Annonces actives' },
    'dash.favourites':    { en: 'Favourites',       fr: 'Favoris' },
    'dash.unread':        { en: 'Unread Messages',  fr: 'Messages non lus' },
    'dash.quick':         { en: 'Quick Actions',    fr: 'Actions rapides' },
    'dash.post':          { en: 'Post a Listing',   fr: 'Publier une annonce' },
    'dash.messages':      { en: 'Messages',         fr: 'Messagerie' },
    'dash.report':        { en: 'Download Report',  fr: 'Télécharger rapport' },
    'dash.edit_profile':  { en: 'Edit Profile',     fr: 'Modifier profil' },
    'dash.my_listings':   { en: 'My Listings',      fr: 'Mes annonces' },
    'dash.view_all':      { en: 'View all',         fr: 'Voir tout' },
    'dash.views':         { en: 'views',            fr: 'vues' },
    'dash.active_label':  { en: 'Active',           fr: 'Actif' },
    'dash.inactive_label':{ en: 'Inactive',         fr: 'Inactif' },
    'dash.no_listings':   { en: 'No listings posted', fr: 'Aucune annonce publiée' },
    'dash.no_listings_sub':{ en: 'Start by posting your first real estate listing.', fr: 'Commencez par publier votre première annonce immobilière.' },
    'dash.my_bookings':   { en: 'My Bookings',      fr: 'Mes Réservations' },
    'dash.my_favs':       { en: 'My Favourites',    fr: 'Mes Favoris' },
    'dash.viewing':       { en: 'viewing',          fr: 'visite' },
    'dash.viewings':      { en: 'viewings',         fr: 'visites' },
    'dash.saved':         { en: 'saved',            fr: 'enregistrés' },
    'dash.no_bookings':   { en: 'No viewings booked yet.', fr: 'Aucune visite réservée pour le moment.' },
    'dash.no_bookings_sub':{ en: 'Browse listings and click Book a Viewing.', fr: 'Parcourez les annonces et cliquez sur Réserver une visite.' },
    'dash.browse':        { en: 'Browse Listings',  fr: 'Voir les annonces' },
    'dash.no_favs':       { en: 'No saved listings yet.', fr: 'Aucun favori enregistré pour le moment.' },
    'dash.no_favs_sub':   { en: 'Click Save to Favourites on any listing.', fr: 'Cliquez sur Enregistrer en favori sur une annonce.' },
    'dash.confirmed':     { en: 'Confirmed', fr: 'Confirmé' },
    'dash.cancelled':     { en: 'Cancelled', fr: 'Annulé' },
    'dash.pending':       { en: 'Pending',   fr: 'En attente' },
    'dash.cancel':        { en: 'Cancel Booking', fr: 'Annuler la réservation' },
    'dash.remove_fav':    { en: 'Remove', fr: 'Retirer' },

    // ── SIDEBAR ──────────────────────────────────────────────
    'sidebar.main':       { en: 'Main',            fr: 'Principal' },
    'sidebar.overview':   { en: 'Overview',        fr: 'Vue d\'ensemble' },
    'sidebar.listings':   { en: 'Listings',        fr: 'Annonces' },
    'sidebar.new':        { en: 'New Listing',     fr: 'Nouvelle annonce' },
    'sidebar.my_space':   { en: 'My Space',        fr: 'Mon espace' },
    'sidebar.bookings':   { en: 'My Bookings',     fr: 'Mes réservations' },
    'sidebar.favs':       { en: 'My Favourites',   fr: 'Mes favoris' },
    'sidebar.comms':      { en: 'Communication',   fr: 'Communication' },
    'sidebar.messages':   { en: 'Messages',        fr: 'Messages' },
    'sidebar.reports':    { en: 'Reports',         fr: 'Rapports' },
    'sidebar.export':     { en: 'Export PDF',      fr: 'Exporter PDF' },
    'sidebar.admin_sec':  { en: 'Administration',  fr: 'Administration' },
    'sidebar.admin':      { en: 'Admin Panel',     fr: 'Panneau admin' },
    'sidebar.users':      { en: 'Users',           fr: 'Utilisateurs' },
    'sidebar.all_listings':{ en: 'All Listings',   fr: 'Toutes les annonces' },
    'sidebar.account':    { en: 'Account',         fr: 'Compte' },
    'sidebar.profile':    { en: 'My Profile',      fr: 'Mon profil' },
    'sidebar.logout':     { en: 'Log Out',         fr: 'Déconnexion' },
    'sidebar.website':    { en: 'View Website',    fr: 'Voir le site' },

    // ── AUTH ─────────────────────────────────────────────────
    'auth.login_title':   { en: 'Log In',          fr: 'Connexion' },
    'auth.login_sub':     { en: 'Access your personal space', fr: 'Accédez à votre espace personnel' },
    'auth.email':         { en: 'Email address',   fr: 'Adresse email' },
    'auth.password':      { en: 'Password',        fr: 'Mot de passe' },
    'auth.login_btn':     { en: 'Log In',          fr: 'Se connecter' },
    'auth.no_account':    { en: 'No account yet?', fr: 'Pas encore de compte ?' },
    'auth.signup_link':   { en: 'Sign Up',         fr: 'S\'inscrire' },
    'auth.reg_title':     { en: 'Create an Account', fr: 'Créer un compte' },
    'auth.reg_sub':       { en: 'Join K-Mer Real Estate', fr: 'Rejoignez K-Mer Immobilier' },
    'auth.name':          { en: 'Full name',       fr: 'Nom complet' },
    'auth.phone':         { en: 'Phone',           fr: 'Téléphone' },
    'auth.role_user':     { en: 'Individual (looking for property)', fr: 'Particulier (cherche un bien)' },
    'auth.role_agent':    { en: 'Real estate agent (posting listings)', fr: 'Agent immobilier (publie des annonces)' },
    'auth.reg_btn':       { en: 'Create Account',  fr: 'Créer mon compte' },
    'auth.has_account':   { en: 'Already have an account?', fr: 'Déjà un compte ?' },
    'auth.login_link':    { en: 'Log In',          fr: 'Se connecter' },
  };

  let currentLang = localStorage.getItem('kmer-lang') || 'en';

  function getLang() { return currentLang; }

  function t(key) {
    const entry = translations[key];
    if (!entry) return key;
    return entry[currentLang] || entry.en || key;
  }

  function setLang(lang) {
    currentLang = lang;
    localStorage.setItem('kmer-lang', lang);
    document.documentElement.setAttribute('lang', lang);
    applyTranslations();
    updateLangToggle();
  }

  function toggleLang() {
    setLang(currentLang === 'en' ? 'fr' : 'en');
  }

  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const entry = translations[key];
      if (!entry) return;
      const text = entry[currentLang] || entry.en;
      // Use innerHTML only for keys that may contain HTML
      if (key.includes('title') || key.includes('sub') || key.includes('text') || key.includes('tagline')) {
        el.innerHTML = text;
      } else {
        el.textContent = text;
      }
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      const key = el.getAttribute('data-i18n-ph');
      const entry = translations[key];
      if (entry) el.placeholder = entry[currentLang] || entry.en;
    });
  }

  function updateLangToggle() {
    document.querySelectorAll('.lang-toggle-label').forEach(el => {
      el.textContent = currentLang === 'en' ? 'FR' : 'EN';
    });
    document.querySelectorAll('.lang-toggle-current').forEach(el => {
      el.textContent = currentLang.toUpperCase();
    });
  }

  function init() {
    // Apply saved lang immediately
    document.documentElement.setAttribute('lang', currentLang);
    applyTranslations();
    updateLangToggle();
  }

  return { t, getLang, setLang, toggleLang, init, applyTranslations };
})();

// Auto-init when DOM ready
document.addEventListener('DOMContentLoaded', function() {
  window.KMER_I18N.init();
});