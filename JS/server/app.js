const express = require("express");
const session = require("express-session");
const scenariosRoutes = require("./routes/scenarios");
const authRoutes = require("./routes/auth");
const usersRoutes = require("./routes/users");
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
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: "wt26-scenarijipro-secret",
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 }
}));

app.use("/api/scenarios", scenariosRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);

app.get("/", (req, res) => {
    res.sendFile(path.join(ROOT_DIR, "HTML", "login.html"));
});

async function startServer() {
    try {
        const dbSetupSuccess = await setupDatabase();
        if (!dbSetupSuccess) {
            process.exit(1);
        }

        await sequelize.authenticate();
        
        await sequelize.sync({ force: true });
        
        await initializeDatabase();
        
        app.listen(3000, () => {
            console.log("Server pokrenut!");    
        });
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

startServer();