const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Line = sequelize.define('Line', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    lineId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    text: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    nextLineId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    scenarioId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Scenario',
            key: 'id'
        }
    }
}, {
    tableName: 'Line',
    timestamps: false,
    indexes: [
        {
            unique: true,
            fields: ['scenarioId', 'lineId']
        }
    ]
});

module.exports = Line;
