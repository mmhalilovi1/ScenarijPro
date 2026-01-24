const { Sequelize } = require('sequelize');

async function setupDatabase() {
    try {
        const sequelizeAdmin = new Sequelize('', 'root', 'password', {
            host: 'localhost',
            dialect: 'mysql',
            logging: false
        });

        await sequelizeAdmin.authenticate();

        await sequelizeAdmin.query(`CREATE DATABASE IF NOT EXISTS wt26 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);

        await sequelizeAdmin.close();
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}

module.exports = setupDatabase;