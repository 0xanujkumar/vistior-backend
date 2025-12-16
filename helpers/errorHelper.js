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
    invalidEmployeeCode: new ServiceError("invalidEmployeeCode", "The provided employee code is invalid."),
    visitorAndRegisteredBySame: new ServiceError(
        "visitorAndRegisteredBySame",
        "Employees cannot register themselves as visitors by their own"
    ),
    otpMustBeNumber: new ServiceError("otpMustBeNumber", "The OTP must be a numeric value."),
    invalidOtp: new ServiceError("invalidOtp", "The provided OTP is invalid or has expired."),
    invalidPage: new ServiceError("invalidPage", "The page number must be a positive integer."),
    invalidPageSize: new ServiceError(
        "invalidPageSize",
        "The page size must be a positive integer and not exceed the maximum limit of 100."
    ),
    invalidGuestHouseId: new ServiceError("invalidGuestHouseId", "The provided guest house ID is invalid."),
    visitorRequestNotFound: new ServiceError("visitorRequestNotFound", "The specified visitor request does not exist."),
    visitorRequestAlreadyCompleted: new ServiceError(
        "visitorRequestAlreadyCompleted",
        "This visitor request has already been processed and cannot be modified."
    ),
};
