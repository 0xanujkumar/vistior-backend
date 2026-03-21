require("dotenv").config();

module.exports = {
    serverPort: process.env.PORT,
    serverUrl: process.env.SERVER_URL || `http://localhost:${process.env.PORT}`,
    jwtSecretKey: process.env.JWT_SECRET_KEY,
    saltRounds: 10,
    noOfRetries: 5,
    visitorSelfieSpacePath: "visitor-selfies/",
    visitorType: {
        internal: "internal",
        external: "external",
    },
    visitType: {
        business: "business",
        personal: "personal",
    },
    registerdBy: {
        self: "self",
        employee: "employee",
    },
    visitorRequestStatusArray: ["PENDING", "APPROVED", "REJECTED"],
    appHash: process.env.APP_HASH,
    uploadPictureFileExtensions: {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/jpg": ".jpg",
    },

    // Hrone API Config
    hroneConfig: {
        hroneUrl: process.env.HRONE_URL,
        domainCode: process.env.HRONE_DOMAIN_CODE,
        apiKey: process.env.HRONE_API_KEY,
        subscriptionKey: process.env.HRONE_SUBSCRIPTION_KEY,
        userId: process.env.HRONE_USER_ID,
    },

    // Onextel API Config
    onextelConfig: {
        apiURL: process.env.ONEXTEL_API_URL,
        apiKey: process.env.ONEXTEL_API_KEY,
        sourceAddress: process.env.ONEXTEL_SOURCE_ADDRESS,
        smsEntityId: process.env.ONEXTEL_SMS_ENTITY_ID,
        smsDltTemplateId: process.env.ONEXTEL_SMS_DLT_TEMPL_ID,
    },
};
