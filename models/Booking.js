const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Booking = sequelize.define('Booking', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id:     { type: DataTypes.INTEGER, allowNull: false },
  property_id: { type: DataTypes.INTEGER, allowNull: false },
  date:        { type: DataTypes.DATEONLY, allowNull: false },
  time:        { type: DataTypes.STRING(10), allowNull: false, defaultValue: '10:00' },
  message:     { type: DataTypes.TEXT, allowNull: true },
  status:      { type: DataTypes.ENUM('pending','confirmed','cancelled'), defaultValue: 'pending' }
}, {
  tableName: 'bookings'
});

module.exports = Booking;