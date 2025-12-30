const express = require("express");
const scenariosRoutes = require("./routes/scenarios");
const path = require("path");

const app = express();

const ROOT_DIR = path.join(__dirname, "../../");
app.use(express.static(ROOT_DIR));


// globalni lockovi
global.lineLocks = {};
global.characterLocks = {};

app.use(express.json()); 
app.use("/api/scenarios", scenariosRoutes);

app.listen(3000);