const bcrypt = require("bcrypt");

const SALT_ROUNDS = 10;

// Password must be at least 8 chars, one number, one special character
function isStrongPassword(password) {
  const regex = /^(?=.*[0-9])(?=.*[!@#$%^&*])[A-Za-z0-9!@#$%^&*]{8,}$/;
  return regex.test(password);
}

async function hashPassword(password) {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

module.exports = {
  isStrongPassword,
  hashPassword,
  comparePassword,
};
