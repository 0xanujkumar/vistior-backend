module.exports = class AuthRepo {
    constructor(usersTable, sequelize, sequelizeOp, sequelizeFn, sequelizeCol, error, centralLogger) {
        this.usersTable = usersTable;
        this.sequelize = sequelize;
        this.sequelizeOp = sequelizeOp;
        this.sequelizeFn = sequelizeFn;
        this.sequelizeCol = sequelizeCol;
        this.error = error;
        this.centralLogger = centralLogger;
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
};
