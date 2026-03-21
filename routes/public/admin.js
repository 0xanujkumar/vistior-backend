const express = require("express");
const router = express.Router();
const passport = require("passport");
const { userAuth } = require("../../config/passport-config");
const error = require("../../helpers/errorHelper");
const centralLogger = require("../../config/logs-config");
const { requestBodyValidator } = require("../../validator");
const { adminService } = require("../../services");
userAuth(passport);

router.get("/department", async (req, res) => {
    try {
        let response = await adminService.getDepartments();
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

router.post("/buidling", passport.authenticate("user-Auth", { session: false }),
    async (req, res) => {
        try {
            const validatedBody = requestBodyValidator.validateBuildingRequest(req);
            if (validatedBody.errorCode) {
                return res.status(400).send(validatedBody);
            }
            const userId = req.user.userId;
            const response = await adminService.createBuilding(validatedBody, userId);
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

router.get("/buildings", passport.authenticate("user-Auth", { session: false }),
    async (req, res) => {
        try {
            let response = await adminService.getBuildings();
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

router.get("/office", async (req, res) => {
    try {
        let response = await adminService.getOffices();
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