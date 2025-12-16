module.exports = class VisitorService {
    constructor(
        visitorRequestsTable,
        usersTable,
        sequelize,
        sequelizeOp,
        sequelizeFn,
        sequelizeCol,
        error,
        centralLogger,
        guestHousesTable,
        officesTable
    ) {
        this.visitorRequestsTable = visitorRequestsTable;
        this.usersTable = usersTable;
        this.sequelize = sequelize;
        this.sequelizeOp = sequelizeOp;
        this.sequelizeFn = sequelizeFn;
        this.sequelizeCol = sequelizeCol;
        this.error = error;
        this.centralLogger = centralLogger;
        this.guestHousesTable = guestHousesTable;
        this.officesTable = officesTable;
    }

    createVisitorRequest = async (visitorData, requestedBy, status) => {
        try {
            const newVisitorRequest = await this.visitorRequestsTable.create({
                ...visitorData,
                requestedBy,
                status,
                isVerified: true,
            });
            return newVisitorRequest;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG: ", err);
            throw err;
        }
    };

    getVisitorRequests = async (skipData, pageSize) => {
        try {
            const { count, rows } = await this.visitorRequestsTable.findAndCountAll({
                offset: skipData,
                limit: pageSize,
                include: [
                    {
                        model: this.officesTable,
                        attributes: ["id", "name"],
                    },
                    {
                        model: this.guestHousesTable,
                        attributes: ["id", "name"],
                    },
                ],
                order: [["createdAt", "DESC"]],
                raw: true,
            });
            return { count, rows };
        } catch (err) {
            this.centralLogger.error("REPO DEBUG: ", err);
            throw err;
        }
    };
};
