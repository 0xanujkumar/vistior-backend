const Joi = require("joi");
const error = require("../helpers/errorHelper");
const centralLogger = require("../config/logs-config");

module.exports = class RequestBodyValidator {
    static loginSchema = Joi.object({
        username: Joi.string().trim().required().label("username"),
        password: Joi.string().trim().required().label("password"),
    });

    static visitorRequestSchema = Joi.object({
        visitorType: Joi.string().valid("internal", "external").required().label("visitorType"),
        employeeCode: Joi.string()
            .pattern(/^\d{1,10}$/) // only digits, max 10
            .when("visitorType", {
                is: "internal",
                then: Joi.required().label("employeeCode"),
                otherwise: Joi.forbidden(),
            })
            .messages({
                "string.pattern.base": "employeeCode must be a valid numeric code (up to 10 digits)",
                "any.required": "employeeCode is required for internal visitors",
                "any.unknown": "employeeCode is not allowed for external visitors",
            }),
        visitType: Joi.string().valid("business", "personal").required().label("visitType"),
        companyName: Joi.string().max(200).optional().allow("").label("companyName"),
        firstName: Joi.string().max(100).required().label("firstName"),
        lastName: Joi.string().max(100).optional().allow("").label("lastName"),
        phoneNo: Joi.string()
            .pattern(/^(?:\+91[-\s]?)?(?:0)?([6-9]\d{9})$/)
            .required()
            .label("phoneNo")
            .messages({
                "string.pattern.base": "phoneNo must be a valid phone number",
            }),
        governmentId: Joi.string()
            .trim()
            .pattern(/^[A-Z0-9]+$/)
            .required()
            .label("governmentId"),
        visitDuration: Joi.string()
            .pattern(/^(?:[1-9]|[1-9][0-9]|[12][0-9]{2}|3[0-5][0-9]|36[0-5])$/) // 1–365
            .required()
            .label("visitDuration")
            .messages({
                "string.pattern.base": "visitDuration must be a number between 1 and 365",
            }),
        visitPurpose: Joi.string().max(500).required().label("visitPurpose"),
        department: Joi.string().max(100).required().label("department"),
        personToMeet: Joi.string().max(100).optional().label("personToMeet"),
        officeId: Joi.number().integer().optional().label("officeId"),
        registerdBy: Joi.string().valid("self", "employee").required().label("registerdBy"),
        registerdByEmployeeCode: Joi.string()
            .pattern(/^\d{1,10}$/)
            .when("registerdBy", {
                is: "employee",
                then: Joi.required().label("registerdByEmployeeCode"),
                otherwise: Joi.forbidden(),
            })
            .messages({
                "string.pattern.base": "registerdByEmployeeCode must be a valid numeric code (up to 10 digits)",
                "any.required": "registerdByEmployeeCode is required when registered by employee",
                "any.unknown": "registerdByEmployeeCode is not allowed when registered by self",
            }),
    });

    static otpSchema = Joi.object({
        phoneNo: Joi.string()
            .pattern(/^(?:\+91[-\s]?)?(?:0)?([6-9]\d{9})$/)
            .required()
            .label("phoneNo")
            .messages({
                "string.pattern.base": "phoneNo must be a valid phone number",
            }),
    });

    static buildingSchema = Joi.object({
        buildingType: Joi.string().valid("guestHouses", "offices").required().label("buildingType"),
        name: Joi.string().max(200).required().label("name"),
        address: Joi.string().max(500).required().label("address"),
    });

    static visitorCommentSchema = Joi.object({
        visitorId: Joi.string()
            .pattern(/^MV\d+$/)
            .required()
            .label("visitorId")
            .messages({
                "string.pattern.base": "visitorId must start with 'MV' followed by digits",
            }),
        status: Joi.string().valid("APPROVED", "REJECTED").required().label("status"),
        comment: Joi.string().max(250).required().label("comment"),
        guestHouseId: Joi.number()
            .integer()
            .when("status", {
                is: "APPROVED",
                then: Joi.optional().label("guestHouseId"),
                otherwise: Joi.forbidden(),
            })
            .messages({
                "any.unknown": "guestHouseId is not allowed when status is REJECTED",
            }),
    });

    validateRequestBody(req, schema, options = { abortEarly: false, stripUnknown: true, convert: true }) {
        try {
            if (!req || !req.body) {
                return error.jsonFieldRequired("Request body").getJSONError();
            }

            let validationSchema = schema;
            if (typeof schema === "string") {
                validationSchema = this.constructor[schema];
            } else if (!schema || typeof schema.validate !== "function") {
                centralLogger.error(`Invalid schema provided for validation: ${typeof schema}`);
                return error.validationSchemaError.getJSONError();
            }

            if (!validationSchema || typeof validationSchema.validate !== "function") {
                centralLogger.error(`Could not resolve schema: ${schema}`);
                return error.validationSchemaError.getJSONError();
            }
            const { value, error: validationError } = validationSchema.validate(req.body, options);

            if (validationError) {
                const fieldErrors = validationError.details.map((d) => ({
                    field: d.context?.label || d.path.join("."),
                    message: d.message.replace(/["]/g, ""),
                }));
                const errorMessage =
                    fieldErrors.length === 1
                        ? fieldErrors[0].message
                        : `Please fix the following errors: ${fieldErrors.map((e) => e.message).join(", ")}`;

                centralLogger.error(`Validation failed: ${JSON.stringify(fieldErrors)}`);
                return error.validationFailed(errorMessage).getJSONError();
            }
            return value;
        } catch (err) {
            centralLogger.error("Unexpected error during request validation", err);
            if (err instanceof error.ServiceError) {
                return err.getJSONError();
            } else {
                return error.validationFailed.getJSONError();
            }
        }
    }

    validateLogin(req) {
        return this.validateRequestBody(req, RequestBodyValidator.loginSchema);
    }

    validateVisitorRequest(req) {
        return this.validateRequestBody(req, RequestBodyValidator.visitorRequestSchema);
    }

    validateSendOtp(req) {
        return this.validateRequestBody(req, RequestBodyValidator.otpSchema);
    }

    validateBuildingRequest(req) {
        return this.validateRequestBody(req, RequestBodyValidator.buildingSchema);
    }

    validateVisitorComment(req) {
        return this.validateRequestBody(req, RequestBodyValidator.visitorCommentSchema);
    }
};
