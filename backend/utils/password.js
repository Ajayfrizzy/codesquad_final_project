const crypto = require("node:crypto");
const { promisify } = require("node:util");
const scrypt = promisify(crypto.scrypt);
async function passwordHash(password, salt) {
  return (await scrypt(password, salt, 64)).toString("hex");
}
module.exports = { passwordHash };
