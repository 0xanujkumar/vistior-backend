const { sequelize } = require("../models");
const Sequelize = require("sequelize");
const sequelizeOp = Sequelize.Op;
const sequelizeFn = Sequelize.fn;
const sequelizeCol = Sequelize.col;
const usersTable = require("../models").users;
const visitorRequestsTable = require("../models").visitorRequests;
const otpsTable = require("../models").otps;
const guestHousesTable = require("../models").guestHouses;
const officesTable = require("../models").offices;
const commentsTable = require("../models").comments;

const error = require("../helpers/errorHelper");
const centralLogger = require("../config/logs-config");

const AuthRepo = require("./auth");
const VisitorRepo = require("./visitor");
const AdminRepo = require("./admin");
const DashboardRepo = require("./dashboard");

const authRepo = new AuthRepo(
    usersTable,
    sequelize,
    sequelizeOp,
    sequelizeFn,
    sequelizeCol,
    error,
    centralLogger,
    otpsTable
);
const visitorRepo = new VisitorRepo(
    visitorRequestsTable,
    usersTable,
    sequelize,
    sequelizeOp,
    sequelizeFn,
    sequelizeCol,
    error,
    centralLogger,
    guestHousesTable,
    officesTable,
    commentsTable
);

const adminRepo = new AdminRepo(
    officesTable,
    guestHousesTable,
    usersTable,
    sequelize,
    sequelizeOp,
    sequelizeFn,
    sequelizeCol,
    error,
    centralLogger
);

const dashboardRepo = new DashboardRepo(
    visitorRequestsTable,
    usersTable,
    officesTable,
    guestHousesTable,
    commentsTable,
    sequelize,
    sequelizeOp,
    sequelizeFn,
    sequelizeCol,
    error,
    centralLogger
);

module.exports = {
    authRepo,
    visitorRepo,
    adminRepo,
    dashboardRepo,
};
