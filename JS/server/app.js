const express = require("express");
const scenariosRoutes = require("./routes/scenarios");
const path = require("path");
const { sequelize } = require("./models");
const initializeDatabase = require("./utils/initializeDatabase");
const setupDatabase = require("./utils/setupDatabase");

const app = express();

const ROOT_DIR = path.join(__dirname, "../../");
app.use(express.static(ROOT_DIR));


// globalni lockovi
global.lineLocks = {};
global.characterLocks = {};

app.use(express.json()); 
app.use("/api/scenarios", scenariosRoutes);

async function startServer() {
    try {
        const dbSetupSuccess = await setupDatabase();
        if (!dbSetupSuccess) {
            process.exit(1);
        }

        await sequelize.authenticate();
        
        await sequelize.sync({ force: true });
        
        await initializeDatabase();
        
        app.listen(3000);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

startServer();