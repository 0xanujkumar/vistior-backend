const generalConfigs = require("../config/general-config");
class ServiceError extends Error {
    constructor(errorCode, errorDescription) {
        super(errorCode);
        this.errorCode = errorCode;
        this.errorDescription = errorDescription;
    }
    getJSONError() {
        return {
            errorCode: this.errorCode,
            errorDescription: this.errorDescription,
        };
    }
}

module.exports = {
    ServiceError,
    unexpectedError: new ServiceError(
        "unexpectedError",
        "Apologies for the inconvenience! We're fixing it. Please try again later."
    ),
    jsonFieldRequired: (fieldName) =>
        new ServiceError("invalidOrMissingField", `Please check, the field ${fieldName} is either missing or invalid`),
    validationFailed: (details) => new ServiceError("validationFailed", `Validation failed: ${details}`),
    invalidCredentials: new ServiceError("invalidCredentials", "The provided credentials are incorrect."),
};
