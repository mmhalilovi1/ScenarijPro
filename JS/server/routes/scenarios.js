const express = require("express");
const router = express.Router();    
const { Op } = require("sequelize");
const { Scenario, Line, Delta, Checkpoint } = require("../models");    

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


router.get("/", async (req, res) => {
    try {
        const scenarios = await Scenario.findAll({
            attributes: ['id', 'title'],
            order: [['id', 'ASC']]
        });
        return res.status(200).json(
            scenarios.map(s => ({ id: s.id, title: s.title }))
        );
    } catch (err) {
        return res.status(500).json({ message: "Greška na serveru!" });
    }
});

router.post("/", async (req, res) => {
    try {   
        let title = req.body.title;
        if (!title || title.trim() === "") {
            title = "Neimenovani scenarij";
        }

        const scenario = await Scenario.create({
            title: title
        });

        await Line.create({
            scenarioId: scenario.id,
            lineId: 1,
            nextLineId: null,
            text: ""
        });

        res.status(201).json({
            id: scenario.id,
            title: scenario.title,
            content: [
                {
                    lineId: 1,
                    nextLineId: null,
                    text: ""
                }
            ]
        });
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
        const scenario = await Scenario.findByPk(scenarioId);
        if (!scenario) 
            return res.status(404).json({ message: "Scenario ne postoji!" });
        
        const line = await Line.findOne({
            where: {
                scenarioId: scenarioId,
                lineId: lineId
            }
        });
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

router.post("/:scenarioId/lines/:lineId/unlock", async (req, res) => {
    const scenarioId = parseInt(req.params.scenarioId);
    const lineId = parseInt(req.params.lineId);
    const userId = req.body.userId;

    if (!userId) {
        return res.status(400).json({ message: "Nedostaje userId!" });
    }

    try {
        const scenario = await Scenario.findByPk(scenarioId);
        if (!scenario)
            return res.status(404).json({ message: "Scenario ne postoji!" });

        const lock = global.lineLocks[userId];
        if (!lock || lock.scenarioId !== scenarioId || lock.lineId !== lineId) {
            return res.status(409).json({ message: "Linija nije zakljucana od strane ovog korisnika!" });
        }

        delete global.lineLocks[userId];
        return res.status(200).json({ message: "Linija je uspjesno otkljucana!" });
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
        const scenario = await Scenario.findByPk(scenarioId);
        if (!scenario) 
            return res.status(404).json({ message: "Scenario ne postoji!" });
        
        const allLines = await Line.findAll({
            where: { scenarioId: scenarioId }
        });

        const currentLine = allLines.find(l => l.lineId === lineId);
        if (!currentLine) 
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

        const oldNext = currentLine.nextLineId;

        const lineMap = {};
        allLines.forEach(l => { lineMap[l.lineId] = l; });

        const tailLineIds = [];
        let walk = oldNext;
        while (walk != null && lineMap[walk]) {
            tailLineIds.push(walk);
            walk = lineMap[walk].nextLineId;
        }

        await Line.destroy({
            where: {
                scenarioId: scenarioId,
                lineId: lineId
            }
        });

        if (tailLineIds.length > 0) {
            await Line.destroy({
                where: {
                    scenarioId: scenarioId,
                    lineId: { [Op.in]: tailLineIds }
                }
            });
        }

        const maxId = Math.max(...allLines.map(l => l.lineId), ...tailLineIds, 0);
        let nextId = maxId + 1;

        const newLinesData = wrappedLines.map((txt, i) => ({
            scenarioId: scenarioId,
            lineId: i === 0 ? lineId : nextId++,
            nextLineId: null,
            text: txt
        }));

        for (let i = 0; i < newLinesData.length - 1; i++) {
            newLinesData[i].nextLineId = newLinesData[i + 1].lineId;
        }
        newLinesData[newLinesData.length - 1].nextLineId = null;

        await Line.bulkCreate(newLinesData);

        delete global.lineLocks[userId];

        await Delta.create({
            scenarioId: scenarioId,
            type: "line_update",
            lineId: lineId,
            nextLineId: oldNext,
            content: newText.join(" "),
            timestamp: Math.floor(Date.now() / 1000)
        });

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
        const scenario = await Scenario.findByPk(scenarioId);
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
        const scenario = await Scenario.findByPk(scenarioId);
        if (!scenario) 
            return res.status(404).json({ message: "Scenario ne postoji!" });

        const lock = global.characterLocks[userId];
        if (!lock || lock.scenarioId !== scenarioId || lock.characterName !== oldName) {
            return res.status(409).json({
                message: "Konflikt! Ime lika je vec zakljucano!"
            });
        }

        const allLines = await Line.findAll({
            where: { scenarioId: scenarioId }
        });

        for (const line of allLines) {
            const words = line.text.split(/\b/);
            const newText = words.map(w => w === oldName ? newName : w).join("");
            await line.update({ text: newText });
        }

        await Delta.create({
            scenarioId: scenarioId,
            type: "char_rename",
            oldName: oldName,
            newName: newName,
            timestamp: Math.floor(Date.now() / 1000)
        });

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
        const scenario = await Scenario.findByPk(scenarioId);
        if (!scenario) {
            return res.status(404).json({
                message: "Scenario ne postoji!"
            });
        }

        const deltas = await Delta.findAll({
            where: {
                scenarioId: scenarioId,
                timestamp: {
                    [Op.gt]: since
                }
            },
            order: [['timestamp', 'ASC']]
        });

        const deltasArray = deltas.map(d => ({
            scenarioId: d.scenarioId,
            type: d.type,
            lineId: d.lineId,
            nextLineId: d.nextLineId,
            content: d.content,
            oldName: d.oldName,
            newName: d.newName,
            timestamp: d.timestamp
        }));

        return res.status(200).json({
            deltas: deltasArray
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
        const scenario = await Scenario.findByPk(scenarioId);
        if (!scenario) {
            return res.status(404).json({
                message: "Scenario ne postoji!"
            });
        }
        const allLines = await Line.findAll({
            where: { scenarioId: scenarioId }
        });

        const content = allLines.map(line => ({
            lineId: line.lineId,
            nextLineId: line.nextLineId,
            text: line.text
        }));

        const lineMap = {};
        const referenced = new Set();

        content.forEach(line => {
            lineMap[line.lineId] = line;
            if (line.nextLineId !== null) {
                referenced.add(line.nextLineId);
            }
        });

        let current = content.find(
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

router.post("/:scenarioId/checkpoint", async (req, res) => {
    const scenarioId = parseInt(req.params.scenarioId);
    const { userId } = req.body;

    try {
        const scenario = await Scenario.findByPk(scenarioId);
        if (!scenario) {
            return res.status(404).json({
                message: "Scenario ne postoji!"
            });
        }

        const timestamp = Math.floor(Date.now() / 1000);
        await Checkpoint.create({
            scenarioId: scenarioId,
            timestamp: timestamp
        });

        return res.status(200).json({
            message: "Checkpoint je uspjesno kreiran!"
        });

    } catch (err) {
        return res.status(500).json({
            message: "Greška na serveru!"
        });
    }
});

router.get("/:scenarioId/checkpoints", async (req, res) => {
    const scenarioId = parseInt(req.params.scenarioId);

    try {
        const scenario = await Scenario.findByPk(scenarioId);
        if (!scenario) {
            return res.status(404).json({
                message: "Scenario ne postoji!"
            });
        }

        const checkpoints = await Checkpoint.findAll({
            where: { scenarioId: scenarioId },
            attributes: ['id', 'timestamp'],
            order: [['timestamp', 'ASC']]
        });

        return res.status(200).json(checkpoints);

    } catch (err) {
        return res.status(500).json({
            message: "Greška na serveru!"
        });
    }
});

router.get("/:scenarioId/restore/:checkpointId", async (req, res) => {
    const scenarioId = parseInt(req.params.scenarioId);
    const checkpointId = parseInt(req.params.checkpointId);

    try {
        const scenario = await Scenario.findByPk(scenarioId);
        if (!scenario) {
            return res.status(404).json({
                message: "Scenario ne postoji!"
            });
        }

        const checkpoint = await Checkpoint.findByPk(checkpointId);
        if (!checkpoint || checkpoint.scenarioId !== scenarioId) {
            return res.status(404).json({
                message: "Checkpoint ne postoji!"
            });
        }

        const checkpointTimestamp = checkpoint.timestamp;

        let content = [
            {
                lineId: 1,
                nextLineId: null,
                text: ""
            }
        ];
        
        const deltas = await Delta.findAll({
            where: {
                scenarioId: scenarioId,
                timestamp: {
                    [Op.lte]: checkpointTimestamp
                }
            },
            order: [['timestamp', 'ASC']]
        });

        for (const delta of deltas) {
            if (delta.type === "line_update") {
                const lineIndex = content.findIndex(l => l.lineId === delta.lineId);
                if (lineIndex === -1) continue;

                const currentLine = content[lineIndex];
                const oldNext = currentLine.nextLineId;

                const words = delta.content.trim().split(/\s+/);
                let wrappedLines = [];
                if (words.length <= 20) {
                    wrappedLines = [delta.content];
                } else {
                    for (let i = 0; i < words.length; i += 20) {
                        wrappedLines.push(words.slice(i, i + 20).join(" "));
                    }
                }

                const maxId = Math.max(...content.map(l => l.lineId));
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

                content.splice(lineIndex, 1, ...newLines);

            } else if (delta.type === "char_rename") {
                content.forEach(line => {
                    const words = line.text.split(/\b/);
                    line.text = words.map(w => w === delta.oldName ? delta.newName : w).join("");
                });
            }
        }

        const lineMap = {};
        const referenced = new Set();

        content.forEach(line => {
            lineMap[line.lineId] = line;
            if (line.nextLineId !== null) {
                referenced.add(line.nextLineId);
            }
        });

        let current = content.find(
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