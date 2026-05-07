const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Message = sequelize.define('Message', {
  id:          { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  sender_id:   { type: DataTypes.INTEGER, allowNull: false },
  receiver_id: { type: DataTypes.INTEGER, allowNull: false },
  property_id: { type: DataTypes.INTEGER, allowNull: true },
  subject:     { type: DataTypes.STRING(255), allowNull: false },
  content:     { type: DataTypes.TEXT, allowNull: false },
  read:        { type: DataTypes.BOOLEAN, defaultValue: false }
}, {
  tableName: 'messages'
});

module.exports = Message;
