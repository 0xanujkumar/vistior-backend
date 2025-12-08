const { sequelize } = require("../models");
const { Transaction: seqTransaction } = require("sequelize");
const Sequelize = require("sequelize");
const error = require("../helpers/errorHelper");
const centralLogger = require("../config/logs-config");
const loginHelper = require("../helpers/loginHelper");

const { authRepo } = require("../repository");

const AuthService = require("./auth");

const authService = new AuthService(authRepo, sequelize, seqTransaction, Sequelize, error, centralLogger, loginHelper);

module.exports = {
    authService,
};
