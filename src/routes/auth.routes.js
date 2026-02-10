const express = require("express");
const router = express.Router();

const { comparePassword } = require("../utils/password");
const { generateAccessToken } = require("../utils/jwt");
const crypto=require("crypto");
const loginRateLimiter = require("../middleware/loginRateLimiter");


const pool = require("../db");
const { isStrongPassword, hashPassword } = require("../utils/password");

// POST /auth/register
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // 1. Validate input
    if (!username || !email || !password) {
      return res.status(400).json({
        error: "invalid_input",
        message: "Username, email, and password are required",
      });
    }

    // 2. Validate password strength
    if (!isStrongPassword(password)) {
      return res.status(400).json({
        error: "weak_password",
        message:
          "Password must be at least 8 characters long and include one number and one special character",
      });
    }

    // 3. Check if username or email already exists
    const existingUser = await pool.query(
      "SELECT id FROM users WHERE username = $1 OR email = $2",
      [username, email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        error: "user_exists",
        message: "Username or email already exists",
      });
    }

    // 4. Hash password
    const passwordHash = await hashPassword(password);

    // 5. Insert user into DB
    const result = await pool.query(
      "INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username",
      [username, email, passwordHash]
    );

    // 6. Success response
    return res.status(201).json({
      id: result.rows[0].id,
      username: result.rows[0].username,
      message: "User registered successfully",
    });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({
      error: "server_error",
      message: "Internal server error",
    });
  }
});

// POST /auth/login
router.post("/login", loginRateLimiter, async (req, res) => {

  try {
    const { username, password } = req.body;

    // 1. Validate input
    if (!username || !password) {
      return res.status(401).json({
        error: "invalid_credentials",
        message: "Invalid username or password",
      });
    }

    // 2. Find user
    const userResult = await pool.query(
      "SELECT id, username, password_hash FROM users WHERE username = $1",
      [username]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        error: "invalid_credentials",
        message: "Invalid username or password",
      });
    }

    const user = userResult.rows[0];

    // 3. Compare password
    const passwordMatch = await comparePassword(
      password,
      user.password_hash
    );

    if (!passwordMatch) {
      return res.status(401).json({
        error: "invalid_credentials",
        message: "Invalid username or password",
      });
    }

    // 4. Generate access token (JWT)
    const accessToken = generateAccessToken(user);

    // 5. Generate refresh token
const refreshToken = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    // 6. Store refresh token
    await pool.query(
      "INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)",
      [user.id, refreshToken, expiresAt]
    );

    // 7. Success response
    return res.status(200).json({
      token_type: "Bearer",
      access_token: accessToken,
      expires_in: 900,
      refresh_token: refreshToken,
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({
      error: "server_error",
      message: "Internal server error",
    });
  }
});

// POST /auth/refresh
router.post("/refresh", async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return res.status(401).json({
        error: "invalid_refresh_token",
        message: "Refresh token is required",
      });
    }

    // 1. Find refresh token in DB
    const tokenResult = await pool.query(
      "SELECT rt.id, rt.user_id, rt.expires_at, u.username FROM refresh_tokens rt JOIN users u ON rt.user_id = u.id WHERE rt.token = $1",
      [refresh_token]
    );

    if (tokenResult.rows.length === 0) {
      return res.status(401).json({
        error: "invalid_refresh_token",
        message: "Refresh token is invalid or revoked",
      });
    }

    const tokenData = tokenResult.rows[0];

    // 2. Check expiry
    if (new Date(tokenData.expires_at) < new Date()) {
      return res.status(401).json({
        error: "refresh_token_expired",
        message: "Refresh token has expired",
      });
    }

    // 3. Generate new access token
    const accessToken = generateAccessToken({
      username: tokenData.username,
    });

    return res.status(200).json({
      token_type: "Bearer",
      access_token: accessToken,
      expires_in: 900,
    });
  } catch (err) {
    console.error("Refresh error:", err);
    return res.status(500).json({
      error: "server_error",
      message: "Internal server error",
    });
  }
});

// POST /auth/logout
router.post("/logout", async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return res.status(204).send();
    }

    await pool.query(
      "DELETE FROM refresh_tokens WHERE token = $1",
      [refresh_token]
    );

    return res.status(204).send();
  } catch (err) {
    console.error("Logout error:", err);
    return res.status(500).json({
      error: "server_error",
      message: "Internal server error",
    });
  }
});

module.exports = router;
