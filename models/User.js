const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name:     { type: DataTypes.STRING(150), allowNull: false },
  email:    { type: DataTypes.STRING(200), allowNull: false, unique: true },
  password: { type: DataTypes.STRING(255), allowNull: false },
  phone:    { type: DataTypes.STRING(30), allowNull: true },
  role:     { type: DataTypes.ENUM('user', 'agent', 'admin'), defaultValue: 'user' },
  avatar:   { type: DataTypes.STRING(255), defaultValue: '/img/default-avatar.svg' },
  verified: { type: DataTypes.BOOLEAN, defaultValue: false },
  notif_email:    { type: DataTypes.BOOLEAN, defaultValue: true },
  notif_messages: { type: DataTypes.BOOLEAN, defaultValue: true }
}, {
  tableName: 'users',
  hooks: {
    beforeCreate: async (user) => {
      user.password = await bcrypt.hash(user.password, 10);
      user.email = user.email.toLowerCase();
    },
    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        user.password = await bcrypt.hash(user.password, 10);
      }
    }
  }
});

User.prototype.comparePassword = async function(plain) {
  return bcrypt.compare(plain, this.password);
};

// Compatibility shim so views/routes can use user.notifications.email
User.prototype.toSafeJSON = function() {
  const v = this.get({ plain: true });
  v.notifications = { email: v.notif_email, messages: v.notif_messages };
  v._id = v.id; // compat alias
  return v;
};

module.exports = User;
