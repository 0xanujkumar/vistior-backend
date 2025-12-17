const express = require("express");
const router = express.Router();
const passport = require("passport");
const { userAuth } = require("../../config/passport-config");
const error = require("../../helpers/errorHelper");
const centralLogger = require("../../config/logs-config");
const { requestBodyValidator } = require("../../validator");
const { visitorService } = require("../../services");
userAuth(passport);

router.post("/visitor-request", async (req, res) => {
    try {
        const validatedBody = requestBodyValidator.validateVisitorRequest(req);
        if (validatedBody.errorCode) {
            return res.status(400).send(validatedBody);
        }
        const response = await visitorService.createVisitorRequest(validatedBody);
        if (response.errorCode) {
            return res.status(400).send(response);
        }
        res.status(200).send(response);
    } catch (err) {
        centralLogger.error(err);
        if (err instanceof error.ServiceError) {
            return res.status(400).send(err.getJSONError());
        }
        res.status(400);
        res.send(error.unexpectedError.getJSONError());
    }
});

router.get("/visitor-requests/:page/:pageSize", passport.authenticate("user-Auth", { session: false }),
    async (req, res) => {
        try {
            const page = parseInt(req.params.page);
            const pageSize = parseInt(req.params.pageSize);

            if (!Number.isInteger(page) || page <= 0) throw error.invalidPage;
            if (!Number.isInteger(pageSize) || pageSize <= 0 || pageSize > 100) throw error.invalidPageSize;

            let skipData = (page - 1) * pageSize;

            const response = await visitorService.getVisitorRequests(skipData, pageSize);
            if (response.errorCode) {
                return res.status(400).send(response);
            }
            res.status(200).send(response);
        } catch (err) {
            centralLogger.error(err);
            if (err instanceof error.ServiceError) {
                return res.status(400).send(err.getJSONError());
            }
            res.status(400);
            res.send(error.unexpectedError.getJSONError());
        }
    });

router.post("/visitor-request-action", passport.authenticate("user-Auth", { session: false }),
    async (req, res) => {
        try {
            const validatedBody = requestBodyValidator.validateVisitorComment(req);
            const actionTakenBy = req.user.userId;;
            if (validatedBody.errorCode) {
                return res.status(400).send(validatedBody);
            }
            const response = await visitorService.addVisitorComment(validatedBody, actionTakenBy);
            if (response.errorCode) {
                return res.status(400).send(response);
            }
            res.status(200).send(response);
        } catch (err) {
            centralLogger.error(err);
            if (err instanceof error.ServiceError) {
                return res.status(400).send(err.getJSONError());
            }
            res.status(400);
            res.send(error.unexpectedError.getJSONError());
        }
    });

router.get("/visitor-pass/:visitorId", async (req, res) => {
        try {
            const visitorId = req.params.visitorId;
            const response = await visitorService.generateVisitorPass(visitorId);
            if (response.errorCode) {
                return res.status(400).send(response);
            }
            res.status(200).send(response);
        } catch (err) {
            centralLogger.error(err);
            if (err instanceof error.ServiceError) {
                return res.status(400).send(err.getJSONError());
            }
            res.status(400);
            res.send(error.unexpectedError.getJSONError());
        }
    });


module.exports = router;