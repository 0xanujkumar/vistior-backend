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
const awsConfigs = require("../config/aws-config");
const smsHelper = new SMSHelper();
const aws = require("aws-sdk");
const departments = require("../config/department-config.json");
const { awsGeneralConfigs } = require("../config/aws-config");
const uploadHelpers = require("../helpers/uploadHelper");
const dayjs = require("dayjs");
const { v4: uuidv4 } = require("uuid");
aws.config.update(awsGeneralConfigs);
awsS3 = new aws.S3(awsGeneralConfigs);

const { authRepo, visitorRepo, adminRepo, dashboardRepo } = require("../repository");

const AuthService = require("./auth");
const VisitorService = require("./visitor");
const AdminService = require("./admin");
const DashboardService = require("./dashboard");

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
    visitorRepo,
    dayjs,
    awsS3,
    awsConfigs,
    uploadHelpers,
    uuidv4
);

const adminService = new AdminService(
    sequelize,
    seqTransaction,
    Sequelize,
    error,
    centralLogger,
    generalConfig,
    visitorRepo,
    departments,
    adminRepo
);

const dashboardService = new DashboardService(
    sequelize,
    seqTransaction,
    Sequelize,
    error,
    centralLogger,
    generalConfig,
    dashboardRepo,
    dayjs
);

module.exports = {
    authService,
    visitorService,
    adminService,
    dashboardService,
};
