const Joi = require("joi");
const error = require("../helpers/errorHelper");
const centralLogger = require("../config/logs-config");

module.exports = class RequestBodyValidator {
    static loginSchema = Joi.object({
        username: Joi.string()
            .trim()
            .min(3)
            .max(50)
            .pattern(/^[a-zA-Z0-9_.-]+$/)
            .required()
            .label("username")
            .messages({
                "string.pattern.base": "username can only contain letters, numbers, dots, hyphens and underscores",
                "string.min": "username must be at least 3 characters long",
                "string.max": "username cannot exceed 50 characters",
            }),
        password: Joi.string()
            .min(8)
            .max(128)
            .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
            .required()
            .label("password")
            .messages({
                "string.pattern.base":
                    "password must contain at least one uppercase letter, one lowercase letter, one number and one special character",
                "string.min": "password must be at least 8 characters long",
                "string.max": "password cannot exceed 128 characters",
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
};
