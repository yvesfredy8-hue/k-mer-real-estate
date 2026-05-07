const sequelize = require('../config/database');
const User     = require('./User');
const Property = require('./Property');
const Review   = require('./Review');
const Message  = require('./Message');
const Favorite = require('./Favorite');
const Booking  = require('./Booking');

// ── Associations ────────────────────────────────────────────
User.hasMany(Property, { foreignKey: 'owner_id', as: 'properties' });
Property.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

Property.hasMany(Review, { foreignKey: 'property_id', as: 'reviews', onDelete: 'CASCADE' });
Review.belongsTo(Property, { foreignKey: 'property_id' });

User.hasMany(Review, { foreignKey: 'user_id', as: 'reviews', onDelete: 'CASCADE' });
Review.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Message, { foreignKey: 'sender_id',   as: 'sentMessages',     onDelete: 'CASCADE' });
User.hasMany(Message, { foreignKey: 'receiver_id', as: 'receivedMessages', onDelete: 'CASCADE' });
Message.belongsTo(User,     { foreignKey: 'sender_id',   as: 'sender' });
Message.belongsTo(User,     { foreignKey: 'receiver_id', as: 'receiver' });
Message.belongsTo(Property, { foreignKey: 'property_id', as: 'property' });

// Favorites
User.hasMany(Favorite,     { foreignKey: 'user_id',     as: 'favorites',  onDelete: 'CASCADE' });
Favorite.belongsTo(User,     { foreignKey: 'user_id',     as: 'user' });
Favorite.belongsTo(Property, { foreignKey: 'property_id', as: 'property' });
Property.hasMany(Favorite,   { foreignKey: 'property_id', as: 'favoritedBy', onDelete: 'CASCADE' });

// Bookings
User.hasMany(Booking,     { foreignKey: 'user_id',     as: 'bookings',  onDelete: 'CASCADE' });
Booking.belongsTo(User,     { foreignKey: 'user_id',     as: 'user' });
Booking.belongsTo(Property, { foreignKey: 'property_id', as: 'property' });
Property.hasMany(Booking,   { foreignKey: 'property_id', as: 'bookings',  onDelete: 'CASCADE' });

module.exports = { sequelize, User, Property, Review, Message, Favorite, Booking };