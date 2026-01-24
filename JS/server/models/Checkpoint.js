const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Checkpoint = sequelize.define('Checkpoint', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    scenarioId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Scenario',
            key: 'id'
        }
    },
    timestamp: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    tableName: 'Checkpoint',
    timestamps: false
});

module.exports = Checkpoint;
