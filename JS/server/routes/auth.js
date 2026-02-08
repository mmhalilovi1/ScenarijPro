const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const { User } = require("../models");

router.post("/register", async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password || typeof username !== "string" || typeof password !== "string") {
            return res.status(400).json({ message: "Korisničko ime i šifra su obavezni." });
        }
        const u = username.trim();
        const p = password.trim();
        if (u.length < 2) {
            return res.status(400).json({ message: "Korisničko ime mora imati najmanje 2 znaka." });
        }
        if (p.length < 4) {
            return res.status(400).json({ message: "Šifra mora imati najmanje 4 znaka." });
        }
        const existing = await User.findOne({ where: { username: u } });
        if (existing) {
            return res.status(409).json({ message: "Korisničko ime je već zauzeto." });
        }
        const hash = await bcrypt.hash(p, 10);
        const user = await User.create({
            username: u,
            password: hash,
            displayName: u
        });
        req.session.userId = user.id;
        req.session.username = user.username;
        return res.status(201).json({
            id: user.id,
            username: user.username,
            displayName: user.displayName || user.username
        });
    } catch (err) {
        return res.status(500).json({ message: "Greška na serveru." });
    }
});

router.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ message: "Korisničko ime i šifra su obavezni." });
        }
        const user = await User.findOne({ where: { username: String(username).trim() } });
        if (!user) {
            return res.status(401).json({ message: "Pogrešno korisničko ime ili šifra." });
        }
        const ok = await bcrypt.compare(String(password), user.password);
        if (!ok) {
            return res.status(401).json({ message: "Pogrešno korisničko ime ili šifra." });
        }
        req.session.userId = user.id;
        req.session.username = user.username;
        return res.status(200).json({
            id: user.id,
            username: user.username,
            displayName: user.displayName || user.username
        });
    } catch (err) {
        return res.status(500).json({ message: "Greška na serveru." });
    }
});

router.post("/logout", (req, res) => {
    req.session.destroy(() => {});
    return res.status(200).json({ message: "Odjavljeni ste." });
});

router.get("/me", async (req, res) => {
    if (!req.session || !req.session.userId) {
        return res.status(401).json({ message: "Niste prijavljeni." });
    }
    try {
        const user = await User.findByPk(req.session.userId, { attributes: ["id", "username", "displayName"] });
        if (!user) return res.status(401).json({ message: "Niste prijavljeni." });
        return res.status(200).json({
            id: user.id,
            username: user.username,
            displayName: user.displayName || user.username
        });
    } catch (err) {
        return res.status(500).json({ message: "Greška na serveru." });
    }
});

module.exports = router;
