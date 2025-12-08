const centralLogger = require("../config/logs-config");

function logRequestResponse(req, res, next) {
    const start = Date.now();
    const { method, url, body } = req;
    centralLogger.info(`${method}  ${url} - ${req.ip} - ${JSON.stringify(body)}`);

    res.on("finish", () => {
        const duration = Date.now() - start;
        centralLogger.info(`${method} ${url} ${res.statusCode}  ${duration}ms`); // res.locals.data
    });

    next();
}

module.exports = {
    logRequestResponse,
};
