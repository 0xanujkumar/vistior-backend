const { noOfRetries } = require("../config/general-config")
const centralLogger = require('../config/logs-config');
const axios = require('axios');

function s3Uploader(s3Reference, params) {
    return new Promise((onResolve, onReject) => {
        s3Reference.upload(params, (err, data) => {
            if (err) onReject(err)
            else onResolve(data)
        })
    })
}

function s3Deleter(s3Reference, params) {
    return new Promise((onResolve, onReject) => {
        s3Reference.deleteObject(params, (err, data) => {
            if (err) onReject(err);
            else onResolve(data);
        })
    })
}

async function uploadFileToS3(s3Reference, params, retryCount = 0) {
    try {
        await s3Uploader(s3Reference, params)
        return true
    } catch (err) {
        centralLogger.error("DEBUG: ", err)
        if (retryCount < noOfRetries)
            await uploadFileToS3(s3Reference, params, retryCount + 1)
        else
            return !err
    }
}

async function deleteObjectFromS3(s3Reference, params, retryCount = 0) {
    try {
        await s3Deleter(s3Reference, params);
        return true;
    } catch (err) {
        centralLogger.error("DEBUG: ", err)
        if (retryCount < noOfRetries)
            await uploadFileToS3(s3Reference, params, retryCount + 1)
        else
            return !err
    }
}




module.exports = {
    uploadFileToS3,
    deleteObjectFromS3,
}