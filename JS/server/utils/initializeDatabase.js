const fs = require("fs").promises;
const path = require("path");
const { Scenario, Line, Delta } = require("../models");

async function initializeDatabase() {
    try {
        const existingScenario = await Scenario.findByPk(1);
        if (existingScenario) {
            return;
        }

        const scenarioPath = path.join(__dirname, "../data/scenarios/scenario-1.json");
        const scenarioData = JSON.parse(await fs.readFile(scenarioPath, "utf-8"));

        await Scenario.create({
            id: scenarioData.id,
            title: scenarioData.title
        });

        const linesData = scenarioData.content.map(line => ({
            scenarioId: scenarioData.id,
            lineId: line.lineId,
            nextLineId: line.nextLineId,
            text: line.text
        }));
        await Line.bulkCreate(linesData);

        const deltasPath = path.join(__dirname, "../data/deltas.json");
        const deltasData = JSON.parse(await fs.readFile(deltasPath, "utf-8"));

        await Delta.bulkCreate(deltasData);
    } catch (err) {
        console.error(error);
    }
}

module.exports = initializeDatabase;
