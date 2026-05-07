const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Review = sequelize.define('Review', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  property_id: { type: DataTypes.INTEGER, allowNull: false },
  user_id:     { type: DataTypes.INTEGER, allowNull: false },
  rating:      { type: DataTypes.DECIMAL(3,1), allowNull: false },
  comment:     { type: DataTypes.TEXT, allowNull: false }
}, {
  tableName: 'reviews'
});

module.exports = Review;
