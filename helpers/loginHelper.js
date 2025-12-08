const jwt = require("jsonwebtoken");
const jwtDecode = require("jwt-decode");
const bcrypt = require("bcryptjs");
const generalConfigs = require("../config/general-config");

function generateUserToken(payload) {
    return jwt.sign(payload, generalConfigs.jwtSecretKey, { expiresIn: "1d" });
}

function verifyUserToken(token) {
    try {
        return jwt.verify(token, generalConfigs.jwtSecretKey);
    } catch (err) {
        return null;
    }
}

function decodeUserJWTToken(token) {
    try {
        return jwtDecode(token);
    } catch (err) {
        return null;
    }
}

async function encryptPassword(pass) {
    return bcrypt.hash(pass, generalConfigs.saltRounds);
}

async function checkPassword(givenPass, hashedPass) {
    return bcrypt.compare(givenPass, hashedPass);
}

module.exports = {
    generateUserToken,
    verifyUserToken,
    decodeUserJWTToken,
    encryptPassword,
    checkPassword,
};
