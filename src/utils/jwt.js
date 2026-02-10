const jwt = require("jsonwebtoken");
const fs = require("fs");

const privateKey = fs.readFileSync(process.env.JWT_PRIVATE_KEY_PATH);
const publicKey = fs.readFileSync(process.env.JWT_PUBLIC_KEY_PATH);

function generateAccessToken(user) {
  const payload = {
    sub: user.username,
    roles: ["user"],
  };

  return jwt.sign(payload, privateKey, {
    algorithm: "RS256",
    issuer: process.env.JWT_ISSUER,
    expiresIn: "15m",
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, publicKey, {
    algorithms: ["RS256"],
    issuer: process.env.JWT_ISSUER,
  });
}

module.exports = {
  generateAccessToken,
  verifyAccessToken,
};
