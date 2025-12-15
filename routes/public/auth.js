const express = require("express");
const router = express.Router();
const passport = require("passport");
const error = require("../../helpers/errorHelper");
const centralLogger = require("../../config/logs-config");
const { requestBodyValidator } = require("../../validator");
const { authService } = require("../../services");


router.post("/login", async (req, res) => {
    try {
        const validatedBody = requestBodyValidator.validateLogin(req);
        if (validatedBody.errorCode) {
            return res.status(400).send(validatedBody);
        }
        const response = await authService.loginUser(validatedBody);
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

router.post("/sendOtp", async (req, res) => {
    try {
        const validatedBody = requestBodyValidator.validateSendOtp(req);
        if (validatedBody.errorCode) {
            return res.status(400).send(validatedBody);
        }
        const response = await authService.sendOtp(validatedBody);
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

router.get("/verifyOtp", async (req, res) => {
    try {
const { txnId, otp } = req.query;
        if (!txnId || !otp) {
            throw error.jsonFieldRequired(!txnId ? "txnId" : "otp");
        }
        const otpNumber = Number(otp);
        if (isNaN(otpNumber)) {
            throw error.otpMustBeNumber;
        }
        const response = await authService.verifyOtp(txnId, otp);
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