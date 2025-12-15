const { randomUUID } = require("crypto");
const { sequelize } = require("../models");
const { Transaction: seqTransaction } = require("sequelize");
const Sequelize = require("sequelize");
const error = require("../helpers/errorHelper");
const centralLogger = require("../config/logs-config");
const loginHelper = require("../helpers/loginHelper");
const generalConfig = require("../config/general-config");
const hroneHelper = require("../helpers/external/hroneHelper");
const SMSHelper = require("../helpers/smsHelper");
const smsHelper = new SMSHelper();

const { authRepo, visitorRepo } = require("../repository");

const AuthService = require("./auth");
const VisitorService = require("./visitor");

const authService = new AuthService(
    authRepo,
    sequelize,
    seqTransaction,
    Sequelize,
    error,
    centralLogger,
    loginHelper,
    randomUUID,
    smsHelper,
    generalConfig
);
const visitorService = new VisitorService(
    sequelize,
    seqTransaction,
    Sequelize,
    error,
    centralLogger,
    generalConfig,
    hroneHelper,
    visitorRepo
);

module.exports = {
    authService,
    visitorService,
};
