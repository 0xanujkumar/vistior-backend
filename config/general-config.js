require("dotenv").config();

module.exports = {
    serverPort: process.env.PORT,
    jwtSecretKey: process.env.JWT_SECRET_KEY,
    saltRounds: 10,
};
