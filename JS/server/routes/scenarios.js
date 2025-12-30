const express = require("express");
const router = express.Router();    
const fs = require("fs").promises;
const path = require("path");
const {
    getNextScenarioId,
    writeScenario,
    readScenario,    
    deltasPath       
} = require("../utils/fileHandler");    

// pomoćna funkcija
function wrapText(text) {
    const words = text.trim().split(/\s+/);

    if (words.length <= 20) {
        return [text];
    }

    const lines = [];
    for (let i = 0; i < words.length; i += 20) {
        lines.push(words.slice(i, i + 20).join(" "));
    }
    return lines;
}


router.post("/", async (req, res) => {
    try {   
        let title = req.body.title;
        if (!title || title.trim() === "") {
            title = "Neimenovani scenarij";
        }

        const scenarioId = await getNextScenarioId();

        const scenario = {
            id: scenarioId,
            title: title,
            content: [
                {
                    lineId: 1,
                    nextLineId: null,
                    text: ""
                }
            ]
        };

        await writeScenario(scenarioId, scenario);

        res.status(200).json(scenario);
    } catch (err) {
        res.status(500).json({ error: "Greška na serveru" });
    }
});

router.post("/:scenarioId/lines/:lineId/lock", async (req, res) => {
    const scenarioId = parseInt(req.params.scenarioId);
    const lineId = parseInt(req.params.lineId); 
    const userId = req.body.userId;

    if (!userId) {  
        return res.status(400).json({ message: "Nedostaje userId!" });
    }

    try {
        const scenario = await readScenario(scenarioId);

        if (!scenario) 
            return res.status(404).json({ message: "Scenario ne postoji!" });
        

        const line = scenario.content.find(l => l.lineId === lineId);
        if (!line) 
            return res.status(404).json({ message: "Linija ne postoji!" });
        

        for (const uid in global.lineLocks) {
            const lock = global.lineLocks[uid];
            if (lock.scenarioId === scenarioId && lock.lineId === lineId && parseInt(uid) !== userId)
                return res.status(409).json({ message: "Linija je vec zakljucana!" });
        }

        if (global.lineLocks[userId]) 
            delete global.lineLocks[userId];
        
        global.lineLocks[userId] = {
            scenarioId: scenarioId,
            lineId: lineId
        };

        return res.status(200).json({
            message: "Linija je uspjesno zakljucana!"
        });

    } catch (err) {
        return res.status(500).json({ message: "Greška na serveru!" });
    }
});

router.put("/:scenarioId/lines/:lineId", async (req, res) => {
    const scenarioId = parseInt(req.params.scenarioId);
    const lineId = parseInt(req.params.lineId);
    const { userId, newText } = req.body;

    if (!Array.isArray(newText) || newText.length === 0) {
        return res.status(400).json({
            message: "Niz new_text ne smije biti prazan!"
        });
    }

    try {
        const scenario = await readScenario(scenarioId);
        if (!scenario) 
            return res.status(404).json({ message: "Scenario ne postoji!" });
        

        const index = scenario.content.findIndex(l => l.lineId === lineId);
        if (index === -1) 
            return res.status(404).json({ message: "Linija ne postoji!" });
        
        let lockOwner = null;

        for (const uid in global.lineLocks) {
            const lock = global.lineLocks[uid];
            if (lock.scenarioId === scenarioId && lock.lineId === lineId) {
                lockOwner = parseInt(uid);
                break;
            }
        }

        if (lockOwner === null) {
            return res.status(409).json({
                message: "Linija nije zakljucana!"
            });
        }

        if (lockOwner !== userId) {
            return res.status(409).json({
                message: "Linija je vec zakljucana!"
            });
        }

        let wrappedLines = [];
        for (const txt of newText) {
            wrappedLines.push(...wrapText(txt));
        }

        const currentLine = scenario.content[index];
        const oldNext = currentLine.nextLineId;

        const maxId = Math.max(...scenario.content.map(l => l.lineId));
        let nextId = maxId + 1;

        let newLines = wrappedLines.map((txt, i) => ({
            lineId: i === 0 ? currentLine.lineId : nextId++,
            nextLineId: null,
            text: txt
        }));

        for (let i = 0; i < newLines.length - 1; i++) {
            newLines[i].nextLineId = newLines[i + 1].lineId;
        }
        newLines[newLines.length - 1].nextLineId = oldNext;

        scenario.content.splice(index, 1, ...newLines);

        delete global.lineLocks[userId];

        await writeScenario(scenarioId, scenario);

        const delta = {
            scenarioId,
            type: "line_update",
            lineId,
            nextLineId: oldNext,
            content: newText.join(" "),
            timestamp: Math.floor(Date.now() / 1000)
        };

        const deltas = JSON.parse(
            await fs.readFile(deltasPath, "utf-8")
        );
        deltas.push(delta);
        await fs.writeFile(deltasPath, JSON.stringify(deltas, null, 2));

        return res.status(200).json({
            message: "Linija je uspjesno azurirana!"
        });

    } catch (err) {
        return res.status(500).json({ message: "Greška na serveru!" });
    }
});


router.post("/:scenarioId/characters/lock", async (req, res) => {
    const scenarioId = parseInt(req.params.scenarioId);
    const { userId, characterName } = req.body;

    try {
        const scenario = await readScenario(scenarioId);
        if (!scenario) 
            return res.status(404).json({ message: "Scenario ne postoji!" });

        for (const uid in global.characterLocks) {
            const lock = global.characterLocks[uid];
            if (lock.scenarioId === scenarioId && lock.characterName === characterName) {
                return res.status(409).json({
                    message: "Konflikt! Ime lika je vec zakljucano!"
                });
            }
        }

        if (global.characterLocks[userId]) 
            delete global.characterLocks[userId];
        

        global.characterLocks[userId] = {
            scenarioId,
            characterName
        };

        return res.status(200).json({
            message: "Ime lika je uspjesno zakljucano!"
        });

    } catch (err) {
        return res.status(500).json({ message: "Greška na serveru!" });
    }
});


router.post("/:scenarioId/characters/update", async (req, res) => {
    const scenarioId = parseInt(req.params.scenarioId);
    const { userId, oldName, newName } = req.body;

    try {
        const scenario = await readScenario(scenarioId);
        if (!scenario) 
            return res.status(404).json({ message: "Scenario ne postoji!" });

        const lock = global.characterLocks[userId];
        if (!lock || lock.scenarioId !== scenarioId || lock.characterName !== oldName) {
            return res.status(409).json({
                message: "Konflikt! Ime lika je vec zakljucano!"
            });
        }

        scenario.content.forEach(line => {
            const words = line.text.split(/\b/);
            line.text = words.map(w => w === oldName ? newName : w).join("");
        });

        await writeScenario(scenarioId, scenario);

        const delta = {
            scenarioId,
            type: "char_rename",
            oldName,
            newName,
            timestamp: Math.floor(Date.now() / 1000)
        };

        const deltas = JSON.parse(await fs.readFile(deltasPath, "utf-8"));
        deltas.push(delta);
        await fs.writeFile(deltasPath, JSON.stringify(deltas, null, 2));

        delete global.characterLocks[userId];

        return res.status(200).json({
            message: "Ime lika je uspjesno promijenjeno!"
        });

    } catch (err) {
        return res.status(500).json({ message: "Greška na serveru!" });
    }
});


router.get("/:scenarioId/deltas", async (req, res) => {
    const scenarioId = parseInt(req.params.scenarioId);
    const since = parseInt(req.query.since) || 0;

    try {
        const scenario = await readScenario(scenarioId);
        if (!scenario) {
            return res.status(404).json({
                message: "Scenario ne postoji!"
            });
        }

        const raw = await fs.readFile(deltasPath, "utf-8");
        const allDeltas = JSON.parse(raw);

        const filtered = allDeltas.filter(d =>
                d.scenarioId === scenarioId &&
                d.timestamp > since
            ).sort((a, b) => a.timestamp - b.timestamp);

        return res.status(200).json({
            deltas: filtered
        });

    } catch (err) {
        return res.status(500).json({
            message: "Greška na serveru!"
        });
    }
});


router.get("/:scenarioId", async (req, res) => {
    const scenarioId = parseInt(req.params.scenarioId);

    try {
        const scenario = await readScenario(scenarioId);

        if (!scenario) {
            return res.status(404).json({
                message: "Scenario ne postoji!"
            });
        }

        const lineMap = {};
        const referenced = new Set();

        scenario.content.forEach(line => {
            lineMap[line.lineId] = line;
            if (line.nextLineId !== null) {
                referenced.add(line.nextLineId);
            }
        });

        let current = scenario.content.find(
            line => !referenced.has(line.lineId)
        );

        const orderedContent = [];

        while (current) {
            orderedContent.push(current);
            current = current.nextLineId ? lineMap[current.nextLineId] : null;
        }

        return res.status(200).json({
            id: scenario.id,
            title: scenario.title,
            content: orderedContent
        });

    } catch (err) {
        return res.status(500).json({
            message: "Greška na serveru!"
        });
    }
});


module.exports = router;