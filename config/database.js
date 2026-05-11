const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || process.env.MYSQLDATABASE || 'k_mer_real_estate',
  process.env.DB_USER || process.env.MYSQLUSER || 'root',
  process.env.DB_PASS || process.env.MYSQLPASSWORD || 'root',
  {
    host: process.env.DB_HOST || process.env.MYSQLHOST || 'localhost',
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT) || 3306,
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
    define: {
      timestamps: true,
      underscored: false
    }
  }
);

module.exports = sequelize;