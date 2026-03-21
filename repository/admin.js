module.exports = class adminRepo {
    constructor(
        officesTable,
        guestHousesTable,
        usersTable,
        sequelize,
        sequelizeOp,
        sequelizeFn,
        sequelizeCol,
        error,
        centralLogger
    ) {
        this.officesTable = officesTable;
        this.guestHousesTable = guestHousesTable;
        this.usersTable = usersTable;
        this.sequelize = sequelize;
        this.sequelizeOp = sequelizeOp;
        this.sequelizeFn = sequelizeFn;
        this.sequelizeCol = sequelizeCol;
        this.error = error;
        this.centralLogger = centralLogger;
    }

    createBuilding = async (data, userId) => {
        try {
            if (data.buildingType === "offices") {
                await this.officesTable.create({
                    name: data.name,
                    address: data.address,
                    createdBy: userId,
                });
            } else if (data.buildingType === "guestHouses") {
                await this.guestHousesTable.create({
                    name: data.name,
                    address: data.address,
                    createdBy: userId,
                });
            }
        } catch (err) {
            this.centralLogger.error("REPO DEBUG: ", err);
            throw err;
        }
    };

    getAllBuildings = async () => {
        try {
            const offices = await this.officesTable.findAndCountAll({
                attributes: ["id", "name", "address", "createdAt"],
                include: [
                    {
                        model: this.usersTable,
                        attributes: ["id", "employeeCode", "employeeName"],
                    },
                ],
            });
            const guestHouses = await this.guestHousesTable.findAndCountAll({
                attributes: ["id", "name", "address", "createdAt"],
                include: [
                    {
                        model: this.usersTable,
                        attributes: ["id", "employeeCode", "employeeName"],
                    },
                ],
            });
            return {
                officesCount: offices.count,
                guestHousesCount: guestHouses.count,
                offices: offices.rows,
                guestHouses: guestHouses.rows,
            };
        } catch (err) {
            this.centralLogger.error("REPO DEBUG: ", err);
            throw err;
        }
    };

    getOffices = async () => {
        try {
            const offices = await this.officesTable.findAll({
                attributes: ["id", "name"],
                order: [["name", "ASC"]],
            });
            return offices;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG: ", err);
            throw err;
        }
    };
};
