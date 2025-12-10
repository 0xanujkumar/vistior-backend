const axios = require("axios");
const { hroneConfig } = require("../../config/general-config");
const centralLogger = require("../../config/logs-config");
const error = require("../errorHelper");

async function fetchEmployeeDetails(employeeId) {
    try {
        let url = hroneConfig.hroneUrl + `/production/api/external/employees`;
        let response = await axios.post(
            url,
            {
                employeeCode: employeeId,
                pagination: {
                    pageNumber: 1,
                    pageSize: 10,
                },
            },
            {
                headers: {
                    "Content-Type": "application/json",
                    apiKey: hroneConfig.apiKey,
                    "Ocp-Apim-Subscription-Key": hroneConfig.subscriptionKey,
                    userId: hroneConfig.userId,
                    domainCode: hroneConfig.domainCode,
                },
            }
        );
        return response.data;
    } catch (err) {
        centralLogger.error(`HRONE DEBUG: ${err.response ? JSON.stringify(err.response.data) : err.stack}`);
        throw error.unexpectedErrorFromExternalService;
    }
}

module.exports = {
    fetchEmployeeDetails,
};
