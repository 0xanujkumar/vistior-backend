"use strict";

const fs = require("fs");
const path = require("path");
const Sequelize = require("sequelize");
const basename = path.basename(__filename);
const config = require(path.join(__dirname, "../config/config.js"))[
    process.env.NODE_ENV ? process.env.NODE_ENV : "development"
];
const db = {};
const centralLogger = require("../config/logs-config");

let sequelize;
if (config.use_env_variable) {
    centralLogger.info("Initiating DB services....");
    centralLogger.info(
        `Test: postgres://${config.username}:${config.password}@${config.host}:${config.port}/${config.database}`
    );
    sequelize = new Sequelize(config.database, config.username, config.password, {
        host: config.host,
        port: config.port,
        dialect: "postgres",
        dialectOptions: config.dialectOptions,
        timezone: "Asia/Calcutta",
        pool: {
            max: 20,
            min: 2,
            idle: 20000,
            evict: 15000,
            acquire: 30000,
        },
        logging: (msg) => centralLogger.info(msg),
    });
    centralLogger.info("DB services initiated successfully....");
} else {
    centralLogger.info("Initiating DB services....");
    centralLogger.info(
        `Test: postgres://${config.username}:${config.password}@${config.host}:${config.port}/${config.database}`
    );
    sequelize = new Sequelize(
        `postgres://${config.username}:${config.password}@${config.host}:${config.port}/${config.database}`,
        { logging: (msg) => centralLogger.info(msg) }
    );
}

fs.readdirSync(__dirname)
    .filter((file) => {
        return file.indexOf(".") !== 0 && file !== basename && file.slice(-3) === ".js";
    })
    .forEach((file) => {
        const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
        db[model.name] = model;
    });

Object.keys(db).forEach((modelName) => {
    if (db[modelName].associate) {
        db[modelName].associate(db);
    }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
