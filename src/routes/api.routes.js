const express = require("express");
const router = express.Router();

const jwt = require("jsonwebtoken");
const fs = require("fs");
const pool = require("../db");
const authenticateToken = require("../middleware/auth.middleware");
const publicKey = fs.readFileSync(process.env.JWT_PUBLIC_KEY_PATH);


// GET /api/profile (protected)
router.get("/profile", authenticateToken, async (req, res) => {
  try {
    const username = req.user.sub;

    const result = await pool.query(
      "SELECT id, username, email FROM users WHERE username = $1",
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "user_not_found",
        message: "User not found",
      });
    }

    const user = result.rows[0];

    return res.status(200).json({
      id: user.id,
      username: user.username,
      email: user.email,
      roles: ["user"],
    });
  } catch (err) {
    console.error("Profile error:", err);
    return res.status(500).json({
      error: "server_error",
      message: "Internal server error",
    });
  }
});

// GET /api/verify-token
router.get("/verify-token", (req, res) => {
  const token = req.query.token;

  if (!token) {
    return res.status(200).json({
      valid: false,
      reason: "Token not provided",
    });
  }

  try {
    const decoded = jwt.verify(token, publicKey, {
      algorithms: ["RS256"],
      issuer: process.env.JWT_ISSUER,
    });

    return res.status(200).json({
      valid: true,
      claims: {
        iss: decoded.iss,
        sub: decoded.sub,
        exp: decoded.exp,
        roles: decoded.roles,
      },
    });
  } catch (err) {
    let reason = "Invalid token";

    if (err.name === "TokenExpiredError") {
      reason = "Token has expired";
    }

    return res.status(200).json({
      valid: false,
      reason,
    });
  }
});



module.exports = router;
