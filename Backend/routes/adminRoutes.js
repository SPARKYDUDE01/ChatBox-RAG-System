const express = require("express");
const jwt = require("jsonwebtoken");
const verifyToken = require("../middleware/authMiddleware");
const verifyAdmin = require("../middleware/adminMiddleware");

const router = express.Router();

router.post("/admin-login", (req, res) => {

    const { username, password } = req.body;

    if (
        username === process.env.ADMIN_USERNAME &&
        password === process.env.ADMIN_PASSWORD
    ) {

        const token = jwt.sign(
            {
                username,
                role: "admin"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES
            }
        );

        return res.json({
            success: true,
            token,
            admin: {
                username,
                role: "admin"
            }
        });
    }

    return res.status(401).json({
        success: false,
        message: "Invalid Admin Credentials"
    });
});

module.exports = router;
