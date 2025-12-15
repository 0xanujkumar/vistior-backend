module.exports = class AuthRepo {
    constructor(usersTable, sequelize, sequelizeOp, sequelizeFn, sequelizeCol, error, centralLogger, otpsTable) {
        this.usersTable = usersTable;
        this.sequelize = sequelize;
        this.sequelizeOp = sequelizeOp;
        this.sequelizeFn = sequelizeFn;
        this.sequelizeCol = sequelizeCol;
        this.error = error;
        this.centralLogger = centralLogger;
        this.otpsTable = otpsTable;
    }

    getUserByUsername = async (username) => {
        try {
            const user = await this.usersTable.findOne({
                where: { userName: username },
            });
            return user;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG: ", err);
            throw err;
        }
    };

    storeOtpTransaction = async (txnId, otp) => {
        try {
            await this.otpsTable.create({ txnId, otp });
        } catch (err) {
            this.centralLogger.error("REPO DEBUG: ", err);
            throw err;
        }
    };

    verifyOtpTransaction = async (txnId, otp) => {
        try {
            const otpRecord = await this.otpsTable.findOne({
                where: {
                    txnId,
                    otp,
                    updatedAt: {
                        [this.sequelizeOp.gte]: this.sequelize.literal(`current_timestamp - interval '5 minutes'`),
                    },
                },
            });

            return otpRecord;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG: ", err);
            throw err;
        }
    };
};
