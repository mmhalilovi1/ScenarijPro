const { Sequelize } = require('sequelize');

const password = process.env.MYSQL_PASSWORD !== undefined
    ? process.env.MYSQL_PASSWORD
    : 'password';

const sequelize = new Sequelize('wt26', 'root', password, {
    host: 'localhost',
    dialect: 'mysql',
    port: '3306',
    logging: false 
});

module.exports = sequelize;
module.exports.dbConfig = { host: 'localhost', user: 'root', password, database: 'wt26' };