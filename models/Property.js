const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Property = sequelize.define('Property', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title:       { type: DataTypes.STRING(255), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  type:        { type: DataTypes.ENUM('maison','appartement','villa','bureau','terrain','magasin','entrepot'), allowNull: false },
  status:      { type: DataTypes.ENUM('vente','location','colocation'), allowNull: false },
  price:       { type: DataTypes.DECIMAL(15,2), allowNull: false },
  surface:     { type: DataTypes.DECIMAL(10,2), allowNull: true },
  rooms:       { type: DataTypes.INTEGER, defaultValue: 0 },
  bathrooms:   { type: DataTypes.INTEGER, defaultValue: 0 },
  features:    { type: DataTypes.JSON, defaultValue: [] },   // array of strings
  images:      { type: DataTypes.JSON, defaultValue: [] },   // array of paths
  // Location (flat columns instead of nested object)
  address:     { type: DataTypes.STRING(300), allowNull: false },
  city:        { type: DataTypes.STRING(100), allowNull: false },
  district:    { type: DataTypes.STRING(100), allowNull: true },
  latitude:    { type: DataTypes.DECIMAL(10,7), defaultValue: 0 },
  longitude:   { type: DataTypes.DECIMAL(10,7), defaultValue: 0 },
  // Owner FK
  owner_id:    { type: DataTypes.INTEGER, allowNull: false },
  // Meta
  views:          { type: DataTypes.INTEGER, defaultValue: 0 },
  featured:       { type: DataTypes.BOOLEAN, defaultValue: false },
  available:      { type: DataTypes.BOOLEAN, defaultValue: true },
  average_rating: { type: DataTypes.DECIMAL(3,2), defaultValue: 0 }
}, {
  tableName: 'properties'
});

// Compatibility shims so existing EJS templates keep working unchanged
// Templates use property.location.city, property.location.address etc.
Property.prototype.toTemplateObject = function() {
  const v = this.get({ plain: true });
  v._id = v.id;
  v.location = {
    address:   v.address,
    city:      v.city,
    district:  v.district,
    latitude:  parseFloat(v.latitude)  || 0,
    longitude: parseFloat(v.longitude) || 0
  };
  v.averageRating = parseFloat(v.average_rating) || 0;
  v.price = parseFloat(v.price);
  v.features = v.features || [];
  v.images   = v.images   || [];
  v.reviews  = v.reviews  || [];
  return v;
};

module.exports = Property;
