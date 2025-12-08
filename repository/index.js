const { sequelize } = require("../models");
const Sequelize = require("sequelize");
const sequelizeOp = Sequelize.Op;
const sequelizeFn = Sequelize.fn;
const sequelizeCol = Sequelize.col;
const usersTable = require("../models").users;

const error = require("../helpers/errorHelper");
const centralLogger = require("../config/logs-config");

const AuthRepo = require("./auth");

const authRepo = new AuthRepo(usersTable, sequelize, sequelizeOp, sequelizeFn, sequelizeCol, error, centralLogger);

module.exports = {
    authRepo,
};
