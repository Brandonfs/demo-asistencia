const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('./config');

function createAuthToken(payload) {
  return jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

function verifyAuthToken(token) {
  return jwt.verify(token, config.jwtSecret);
}

function hashPassword(password) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (error, derivedKey) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

function comparePassword(password, storedHash) {
  return new Promise((resolve, reject) => {
    if (!storedHash) {
      resolve(false);
      return;
    }

    if (!storedHash.includes(':')) {
      const legacyHash = crypto.createHash('sha256').update(password).digest('hex');
      resolve(storedHash === legacyHash);
      return;
    }

    const [salt, hash] = storedHash.split(':');
    if (!salt || !hash) {
      resolve(false);
      return;
    }

    crypto.scrypt(password, salt, 64, (error, derivedKey) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(derivedKey.toString('hex') === hash);
    });
  });
}

module.exports = {
  createAuthToken,
  verifyAuthToken,
  hashPassword,
  comparePassword,
};
