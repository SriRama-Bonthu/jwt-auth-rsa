const jwt = require("jsonwebtoken");
const fs = require("fs");

const publicKey = fs.readFileSync(process.env.JWT_PUBLIC_KEY_PATH);

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      error: "no_token",
      message: "Access token is required",
    });
  }

  jwt.verify(
    token,
    publicKey,
    { algorithms: ["RS256"], issuer: process.env.JWT_ISSUER },
    (err, decoded) => {
      if (err) {
        if (err.name === "TokenExpiredError") {
          return res.status(401).json({
            error: "token_expired",
            message: "Access token has expired",
          });
        }

        return res.status(401).json({
          error: "invalid_token",
          message: "Invalid access token",
        });
      }

      req.user = decoded;
      next();
    }
  );
}

module.exports = authenticateToken;
