require("dotenv").config({ quiet: true });
const jwt = require("jsonwebtoken");

const TOKEN_EXPIRY_SECONDS = 3 * 24 * 60 * 60;

module.exports.createSecretToken = (id) => {
  if (!process.env.TOKEN_KEY) {
    throw new Error("TOKEN_KEY is not configured. Check the backend .env file.");
  }

  return jwt.sign({ id }, process.env.TOKEN_KEY, {
    algorithm: "HS256",
    expiresIn: TOKEN_EXPIRY_SECONDS,
  });
};
