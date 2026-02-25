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
        officesTable,
        commentsTable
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
        this.commentsTable = commentsTable;
    }

    createVisitorRequest = async (visitorData, requestedBy, visitorId) => {
        try {
            const newVisitorRequest = await this.visitorRequestsTable.update(
                {
                    ...visitorData,
                    status: "PENDING",
                    requestedBy,
                    isVerified: true,
                },
                { where: { id: visitorId } }
            );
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

    getGuestHouseById = async (guestHouseId) => {
        try {
            let guestHouse = await this.guestHousesTable.findOne({
                where: { id: guestHouseId },
                raw: true,
            });
            return guestHouse;
            n;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG: ", err);
            throw err;
        }
    };

    getVisitorRequestById = async (visitorId) => {
        try {
            const visitorRequest = await this.visitorRequestsTable.findOne({
                where: { id: visitorId },
                include: [
                    {
                        model: this.guestHousesTable,
                        attributes: ["id", "name", "address"],
                    },
                ],
                raw: true,
                nest: true,
            });
            return visitorRequest;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG: ", err);
            throw err;
        }
    };

    addVisitorComment = async (commentData, actionTakenBy) => {
        const transaction = await this.sequelize.transaction();
        try {
            const { visitorId, status, comment, guestHouseId } = commentData;

            const updateData = {
                approvedById: actionTakenBy,
            };

            // Only update status if explicitly provided (for approval/rejection actions)
            if (status && (status === "APPROVED" || status === "REJECTED")) {
                updateData.status = status;
            }

            if (guestHouseId) {
                updateData.guestHouseId = guestHouseId;
                updateData.isGuestHouseProvided = true;
            }
            
            await this.visitorRequestsTable.update(updateData, {
                where: { id: visitorId },
                transaction,
            });
            const newComment = await this.commentsTable.create(
                {
                    visitorId,
                    comment,
                    userId: actionTakenBy,
                },
                { transaction }
            );

            await transaction.commit();
            return newComment;
        } catch (err) {
            await transaction.rollback();
            this.centralLogger.error("REPO DEBUG: ", err);
            throw err;
        }
    };

    storeVisitorSelfie = async (selfieUrl, initialStatus) => {
        try {
            const result = await this.visitorRequestsTable.create(
                { visitorSelfie: selfieUrl, status: initialStatus, requestedBy: "self" },
                { raw: true }
            );
            return result;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG: ", err);
            throw err;
        }
    };
};
