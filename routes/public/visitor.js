const express = require("express");
const router = express.Router();
const passport = require("passport");
const error = require("../../helpers/errorHelper");
const centralLogger = require("../../config/logs-config");
const { requestBodyValidator } = require("../../validator");
const { visitorService } = require("../../services");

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

module.exports = router;