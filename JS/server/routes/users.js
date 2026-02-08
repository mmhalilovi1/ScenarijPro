const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const { User } = require("../models");

function requireAuth(req, res, next) {
    if (!req.session || !req.session.userId) {
        return res.status(401).json({ message: "Niste prijavljeni." });
    }
    next();
}

router.get("/me", requireAuth, async (req, res) => {
    try {
        const user = await User.findByPk(req.session.userId, {
            attributes: ["id", "username", "displayName", "email", "brElemenata", "notificationChannel", "notificationFrequency", "tfaEnabled"]
        });
        if (!user) {
            return res.status(404).json({ message: "Korisnik nije pronađen." });
        }
        return res.status(200).json({
            id: user.id,
            username: user.username,
            displayName: user.displayName || user.username,
            email: user.email || "",
            brElemenata: user.brElemenata ?? 10,
            notificationChannel: user.notificationChannel || "email",
            notificationFrequency: user.notificationFrequency || "daily",
            tfaEnabled: !!user.tfaEnabled
        });
    } catch (err) {
        return res.status(500).json({ message: "Greška na serveru." });
    }
});

router.put("/me", requireAuth, async (req, res) => {
    try {
        const user = await User.findByPk(req.session.userId);
        if (!user) {
            return res.status(404).json({ message: "Korisnik nije pronađen." });
        }
        const { displayName, email, brElemenata, newPassword, notificationChannel, notificationFrequency, tfaEnabled } = req.body;
        if (displayName !== undefined) user.displayName = String(displayName).trim();
        if (email !== undefined) user.email = String(email).trim();
        if (brElemenata !== undefined) {
            const n = parseInt(brElemenata, 10);
            if (n >= 1 && n <= 100) user.brElemenata = n;
        }
        if (notificationChannel !== undefined) user.notificationChannel = String(notificationChannel).trim() || "email";
        if (notificationFrequency !== undefined) user.notificationFrequency = String(notificationFrequency).trim() || "daily";
        if (tfaEnabled !== undefined) user.tfaEnabled = !!tfaEnabled;
        if (newPassword && String(newPassword).trim().length >= 4) {
            user.password = await bcrypt.hash(String(newPassword).trim(), 10);
        }
        await user.save();
        return res.status(200).json({
            message: "Profil ažuriran.",
            displayName: user.displayName,
            email: user.email,
            brElemenata: user.brElemenata,
            notificationChannel: user.notificationChannel,
            notificationFrequency: user.notificationFrequency,
            tfaEnabled: user.tfaEnabled
        });
    } catch (err) {
        return res.status(500).json({ message: "Greška na serveru." });
    }
});

module.exports = router;
