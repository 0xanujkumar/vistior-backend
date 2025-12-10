require("dotenv").config();

module.exports = {
    serverPort: process.env.PORT,
    jwtSecretKey: process.env.JWT_SECRET_KEY,
    saltRounds: 10,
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

    // Hrone API Config
    hroneConfig: {
        hroneUrl: process.env.HRONE_URL,
        domainCode: process.env.HRONE_DOMAIN_CODE,
        apiKey: process.env.HRONE_API_KEY,
        subscriptionKey: process.env.HRONE_SUBSCRIPTION_KEY,
        userId: process.env.HRONE_USER_ID,
    },
};
