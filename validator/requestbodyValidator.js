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
        visitType: Joi.string().valid("business", "personal").required().label("visitType"),
        firstName: Joi.string().max(100).required().label("firstName"),
        phoneNo: Joi.string()
            .pattern(/^(?:\+91[-\s]?)?(?:0)?([6-9]\d{9})$/)
            .required()
            .label("phoneNo")
            .messages({
                "string.pattern.base": "phoneNo must be a valid phone number",
            }),
        visitPurpose: Joi.string().max(500).required().label("visitPurpose"),
        registerdBy: Joi.string().valid("self", "employee").required().label("registerdBy"),
        
        // Optional fields - can be sent or not
        lastName: Joi.string().max(100).optional().allow("", null).label("lastName"),
        governmentId: Joi.string()
            .max(100)
            .optional()
            .allow("", null)
            .label("governmentId"),
        visitDuration: Joi.alternatives()
            .try(
                Joi.number().integer().min(1).max(365),
                Joi.string().pattern(/^\d+$/)
            )
            .optional()
            .allow("", null)
            .label("visitDuration"),
        department: Joi.string().max(100).optional().allow("", null).label("department"),
        departmentOfVisit: Joi.string().max(100).optional().allow("", null).label("departmentOfVisit"),
        personToMeet: Joi.string().max(100).optional().allow("", null).label("personToMeet"),
        numberOfVisitors: Joi.alternatives()
            .try(
                Joi.number().integer().min(1).max(100),
                Joi.string().pattern(/^\d+$/)
            )
            .optional()
            .allow("", null)
            .label("numberOfVisitors"),
        employeeCode: Joi.string().max(50).optional().allow("", null).label("employeeCode"),
        officeId: Joi.number().integer().optional().allow(null).label("officeId"),
        companyName: Joi.string().max(200).optional().allow("", null).label("companyName"),
        
        // Additional optional fields for future use
        visitorSelfie: Joi.string().max(500).optional().allow("", null).label("visitorSelfie"),
        visitCategory: Joi.string().max(100).optional().allow("", null).label("visitCategory"),
        place: Joi.string().max(200).optional().allow("", null).label("place"),
        meetingWithWhom: Joi.string().max(100).optional().allow("", null).label("meetingWithWhom"),
        interviewType: Joi.string().max(50).optional().allow("", null).label("interviewType"),
        employeeName: Joi.string().max(100).optional().allow("", null).label("employeeName"),
        visitDays: Joi.alternatives()
            .try(
                Joi.number().integer().min(1).max(365),
                Joi.string().pattern(/^\d+$/)
            )
            .optional()
            .allow("", null)
            .label("visitDays"),
        visitSubPurpose: Joi.string().max(100).optional().allow("", null).label("visitSubPurpose"),
        otherVisitPurpose: Joi.string().max(100).optional().allow("", null).label("otherVisitPurpose"),
        
        // Conditional field for employee registration
        registerdByEmployeeCode: Joi.string()
            .pattern(/^\d{1,10}$/)
            .when("registerdBy", {
                is: "employee",
                then: Joi.required().label("registerdByEmployeeCode"),
                otherwise: Joi.optional().allow("", null),
            })
            .messages({
                "string.pattern.base": "registerdByEmployeeCode must be a valid numeric code (up to 10 digits)",
                "any.required": "registerdByEmployeeCode is required when registered by employee",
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

    static updateVisitDurationSchema = Joi.object({
        visitDuration: Joi.alternatives()
            .try(
                Joi.number().integer().min(1).max(365),
                Joi.string().pattern(/^\d+$/)
            )
            .required()
            .label("visitDuration")
            .messages({
                "any.required": "visitDuration is required",
                "number.min": "visitDuration must be at least 1 day",
                "number.max": "visitDuration cannot exceed 365 days",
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

    validateUpdateVisitDuration(req) {
        return this.validateRequestBody(req, RequestBodyValidator.updateVisitDurationSchema);
    }
};
