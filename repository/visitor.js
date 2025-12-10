module.exports = class VisitorService {
    constructor(
        visitorRequestsTable,
        usersTable,
        sequelize,
        sequelizeOp,
        sequelizeFn,
        sequelizeCol,
        error,
        centralLogger
    ) {
        this.visitorRequestsTable = visitorRequestsTable;
        this.usersTable = usersTable;
        this.sequelize = sequelize;
        this.sequelizeOp = sequelizeOp;
        this.sequelizeFn = sequelizeFn;
        this.sequelizeCol = sequelizeCol;
        this.error = error;
        this.centralLogger = centralLogger;
    }

    createVisitorRequest = async (visitorData, requestedBy, status) => {
        try {
            const newVisitorRequest = await this.visitorRequestsTable.create({
                ...visitorData,
                requestedBy,
                status,
            });
            return newVisitorRequest;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG: ", err);
            throw err;
        }
    };
};
