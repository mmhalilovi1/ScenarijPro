const fs = require("fs").promises;
const path = require("path");

const scenariosDir = path.join(__dirname, "../data/scenarios");
const deltasPath = path.join(__dirname, "../data/deltas.json");

async function getNextScenarioId() {
    const files = await fs.readdir(scenariosDir);
    const ids = files
        .map(f => parseInt(f.replace("scenario-", "").replace(".json", "")))
        .filter(id => !isNaN(id));

    return ids.length === 0 ? 1 : Math.max(...ids) + 1;
}

async function readScenario(id) {
    try {
        const filePath = path.join(scenariosDir,`scenario-${id}.json`);
        const data = await fs.readFile(filePath, 'utf-8');
        return JSON.parse(data);
    } catch (err) {
        if (err.code === 'ENOENT') return null;
        throw err;
    }
}

async function writeScenario(scenarioId, data) {
    const filePath = path.join(scenariosDir, `scenario-${scenarioId}.json`);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

module.exports = {
    getNextScenarioId,
    readScenario,
    writeScenario,
    deltasPath
};