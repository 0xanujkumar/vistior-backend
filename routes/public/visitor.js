const express = require("express");
const router = express.Router();
const passport = require("passport");
const multer = require("multer");
const axios = require("axios");
const { userAuth } = require("../../config/passport-config");
const error = require("../../helpers/errorHelper");
const centralLogger = require("../../config/logs-config");
const { requestBodyValidator } = require("../../validator");
const { visitorService } = require("../../services");
const upload = multer({
    onError: function (err, next) {
        centralLogger.error("Multer Error:", err)
        next(err)
    }
});
userAuth(passport);

router.post("/visitor-request/:visitorId", async (req, res) => {
    try {
        const visitorId = req.params.visitorId;
        const validatedBody = requestBodyValidator.validateVisitorRequest(req);
        if (validatedBody.errorCode) {
            return res.status(400).send(validatedBody);
        }
        const response = await visitorService.createVisitorRequest(validatedBody, visitorId);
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
        // Set explicit CORS headers
        res.header('Access-Control-Allow-Origin', '*');
        res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
        res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        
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

router.post("/visitor-selfie", async (req, res) => {
    try {
        const uploadSingle = upload.single('selfie');
        uploadSingle(req, res, async (err) => {
            if (err instanceof multer.MulterError) {
                centralLogger.error("DEBUG: ", err);
                return res.status(400).send(error.formFieldError.getJSONError());
            } else if (err) {
                centralLogger.error("DEBUG: ", err);
                return res.status(400).send(error.unexpectedError.getJSONError());
            }
            if (!req.file) {
                return res.status(400).send(error.jsonFieldRequired("selfie").getJSONError());
            }

            req.body.selfie = req.file;

            try {
                const response = await visitorService.storeVisitorSelfie(req.body.selfie);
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
    } catch (err) {
        centralLogger.error(err);
        if (err instanceof error.ServiceError) {
            return res.status(400).send(err.getJSONError());
        }
        res.status(400);
        res.send(error.unexpectedError.getJSONError());
    }
});

router.patch("/update-visit-duration/:visitorId", passport.authenticate("user-Auth", { session: false }),
    async (req, res) => {
        try {
            const visitorId = req.params.visitorId;
            const validatedBody = requestBodyValidator.validateUpdateVisitDuration(req);
            if (validatedBody.errorCode) {
                return res.status(400).send(validatedBody);
            }
            const response = await visitorService.updateVisitDuration(visitorId, validatedBody.visitDuration);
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

router.get("/visitor-selfie-proxy/:fileName", async (req, res) => {
    try {
        const fileName = req.params.fileName;
        const imageUrl = `https://d3nmq8etfgl8gn.cloudfront.net/visitor-selfies/${fileName}`;
        
        // Set CORS headers
        res.header('Access-Control-Allow-Origin', '*');
        res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
        res.header('Access-Control-Allow-Headers', 'Content-Type');
        
        // Fetch image from CloudFront
        const response = await axios.get(imageUrl, {
            responseType: 'arraybuffer'
        });
        
        // Set content type from CloudFront response
        res.set('Content-Type', response.headers['content-type'] || 'image/jpeg');
        res.set('Cache-Control', 'public, max-age=31536000');
        
        // Send the image
        res.send(response.data);
    } catch (err) {
        centralLogger.error("Error proxying visitor selfie:", err.message);
        res.status(404).send({ success: false, message: "Image not found" });
    }
});

module.exports = router;