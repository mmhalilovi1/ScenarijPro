const sequelize = require('../config/database');
const Scenario = require('./Scenario');
const Line = require('./Line');
const Delta = require('./Delta');
const Checkpoint = require('./Checkpoint');
const User = require('./User');

Scenario.hasMany(Line, { foreignKey: 'scenarioId', as: 'lines' });
Line.belongsTo(Scenario, { foreignKey: 'scenarioId', as: 'scenario' });

Scenario.hasMany(Delta, { foreignKey: 'scenarioId', as: 'deltas' });
Delta.belongsTo(Scenario, { foreignKey: 'scenarioId', as: 'scenario' });

Scenario.hasMany(Checkpoint, { foreignKey: 'scenarioId', as: 'checkpoints' });
Checkpoint.belongsTo(Scenario, { foreignKey: 'scenarioId', as: 'scenario' });

module.exports = {
    sequelize,
    Scenario,
    Line,
    Delta,
    Checkpoint,
    User
};
