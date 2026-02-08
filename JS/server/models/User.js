const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const User = sequelize.define("User", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    username: {
        type: DataTypes.STRING(64),
        allowNull: false,
        unique: true
    },
    password: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    displayName: {
        type: DataTypes.STRING(128),
        allowNull: true,
        defaultValue: ""
    },
    email: {
        type: DataTypes.STRING(128),
        allowNull: true,
        defaultValue: ""
    },
    brElemenata: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 10
    },
    notificationChannel: {
        type: DataTypes.STRING(32),
        allowNull: true,
        defaultValue: "email"
    },
    notificationFrequency: {
        type: DataTypes.STRING(32),
        allowNull: true,
        defaultValue: "daily"
    },
    tfaEnabled: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue: false
    }
}, {
    tableName: "User",
    timestamps: false
});

module.exports = User;
