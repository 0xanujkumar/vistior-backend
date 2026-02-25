const express = require("express");
const router = express.Router();
const passport = require("passport");
const { userAuth } = require("../../config/passport-config");
const error = require("../../helpers/errorHelper");
const centralLogger = require("../../config/logs-config");
const { dashboardService } = require("../../services");
userAuth(passport);

/**
 * GET /api/v1/dashboard
 * Full dashboard data (cards + all graphs + tables)
 * Query params: period=last30days | startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
 */
router.get("/", passport.authenticate("user-Auth", { session: false }), async (req, res) => {
    try {
        const response = await dashboardService.getDashboardData(req.query);
        if (response.errorCode) {
            return res.status(400).send(response);
        }
        res.status(200).send(response);
    } catch (err) {
        centralLogger.error(err);
        if (err instanceof error.ServiceError) {
            return res.status(400).send(err.getJSONError());
        }
        res.status(400).send(error.unexpectedError.getJSONError());
    }
});

/**
 * GET /api/v1/dashboard/cards
 * Card/KPI stats only (lightweight)
 * Query params: period=last30days | startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
 */
router.get("/cards", passport.authenticate("user-Auth", { session: false }), async (req, res) => {
    try {
        const response = await dashboardService.getCardStats(req.query);
        if (response.errorCode) {
            return res.status(400).send(response);
        }
        res.status(200).send(response);
    } catch (err) {
        centralLogger.error(err);
        if (err instanceof error.ServiceError) {
            return res.status(400).send(err.getJSONError());
        }
        res.status(400).send(error.unexpectedError.getJSONError());
    }
});

/**
 * GET /api/v1/dashboard/graphs
 * All graph/chart data
 * Query params: period=last30days | startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
 */
router.get("/graphs", passport.authenticate("user-Auth", { session: false }), async (req, res) => {
    try {
        const response = await dashboardService.getGraphData(req.query);
        if (response.errorCode) {
            return res.status(400).send(response);
        }
        res.status(200).send(response);
    } catch (err) {
        centralLogger.error(err);
        if (err instanceof error.ServiceError) {
            return res.status(400).send(err.getJSONError());
        }
        res.status(400).send(error.unexpectedError.getJSONError());
    }
});

module.exports = router;
