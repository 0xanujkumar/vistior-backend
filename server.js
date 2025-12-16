const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rTracer = require("cls-rtracer");
const { logRequestResponse } = require("./helpers/loggingHelper");
const generalConfig = require("./config/general-config");
const centralLogger = require("./config/logs-config");
const publicRoutes = require("./routes/public");

const intializeServer = (port) => {
    try {
        const server = express();

        server.use(helmet());
        server.use(cors());
        server.use(
            rTracer.expressMiddleware({
                useHeader: true,
                headerName: "X-Request-Id",
            })
        );
        server.use(express.json({ extended: false, limit: "20mb" }));
        server.use(express.text({ type: "*/xml" }));
        server.use(logRequestResponse);

        server.get("/status", (req, res) => {
            res.send({ status: "success", message: "Visitor Management APIs are running" });
        });
        server.use("/api/v1", publicRoutes);

        server.listen(port, () => {
            centralLogger.info(`Server is running on port ${port}`);
        });
        return server;
    } catch (err) {
        centralLogger.error("Unable to initialize server:", err);
        process.exit(1);
    }
};

module.exports = intializeServer(generalConfig.serverPort);
