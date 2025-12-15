const onextelSMS = require("../helpers/external/onextel");
const messageTemplates = require("../config/smsTemplates.json");
const error = require("./errorHelper");
const centralLogger = require("../config/logs-config");

module.exports = class SMSHelper {
    constructor() {
        this.locale = "en";
    }

    async sendSMS(phoneNo, smsTemplateName, smsTemplateParams, message) {
        try {
            if (smsTemplateName && smsTemplateParams) {
                message = messageTemplates[this.locale][smsTemplateName].message;
                let curr_ind = 0;
                for (let i = 0; i < message.length; i++) {
                    if (message.substr(i, 7) === "{#var#}") {
                        message =
                            message.substr(0, i) +
                            (curr_ind < smsTemplateParams.length ? smsTemplateParams[curr_ind++] : "-") +
                            message.substr(i + 7);
                    }
                }
            }

            let destinationAddress = phoneNo.replace(/^\+91[-]?/, "");
            await onextelSMS.sendOnextelSMS(destinationAddress, message);
            return { status: "success" };
        } catch (err) {
            centralLogger.error("SMS HELPER ERROR: ", err);
            throw error.unableToSendMessage.getJSONError();
        }
    }
};
