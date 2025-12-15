const axios = require("axios");
const onextelConfig = require("../../config/general-config");
const error = require("../errorHelper");
const centralLogger = require("../../config/logs-config");

async function sendOnextelSMS(phoneNo, message) {
    try {
        let url = onextelConfig.onextelConfig.apiURL + "/api/sms";
        const params = {
            key: onextelConfig.onextelConfig.apiKey,
            to: phoneNo,
            from: onextelConfig.onextelConfig.sourceAddress,
            body: message,
            entityid: onextelConfig.onextelConfig.smsEntityId,
            templateid: onextelConfig.onextelConfig.smsDltTemplateId,
        };
        const response = await axios.get(url, { params });
        if (response.status === 100) {
            return response.data;
        }
    } catch (err) {
        centralLogger.error(`ONEXTEL SMS DEBUG: ${err.response ? JSON.stringify(err.response.data) : err.stack}`);
        if (err.response.data.status === 200) {
            throw error.userNotFound;
        }
        throw error.unexpectedErrorFromPartner;
    }
}

module.exports = {
    sendOnextelSMS,
};
