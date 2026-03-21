module.exports = class AdminService {
    constructor(
        sequelize,
        seqTransaction,
        Sequelize,
        error,
        centralLogger,
        generalConfig,
        visitorRepo,
        departments,
        adminRepo
    ) {
        this.sequelize = sequelize;
        this.seqTransaction = seqTransaction;
        this.Sequelize = Sequelize;
        this.error = error;
        this.centralLogger = centralLogger;
        this.generalConfig = generalConfig;
        this.visitorRepo = visitorRepo;
        this.departments = departments;
        this.adminRepo = adminRepo;
    }

    getDepartments = async () => {
        try {
            let response = this.departments;
            return {
                success: true,
                message: "Departments fetched successfully",
                data: response,
            };
        } catch (err) {
            this.centralLogger.error(err);
            if (err instanceof this.error.ServiceError) {
                return err.getJSONError();
            } else {
                return this.error.unexpectedError.getJSONError();
            }
        }
    };

    createBuilding = async (buildingData, userId) => {
        try {
            await this.adminRepo.createBuilding(buildingData, userId);
            return {
                success: true,
                message: "Building created successfully",
                data: null,
            };
        } catch (err) {
            this.centralLogger.error(err);
            if (err instanceof this.error.ServiceError) {
                return err.getJSONError();
            } else {
                return this.error.unexpectedError.getJSONError();
            }
        }
    };

    getBuildings = async () => {
        try {
            let response = await this.adminRepo.getAllBuildings();
            return {
                success: true,
                message: "Buildings fetched successfully",
                data: response,
            };
        } catch (err) {
            this.centralLogger.error(err);
            if (err instanceof this.error.ServiceError) {
                return err.getJSONError();
            } else {
                return this.error.unexpectedError.getJSONError();
            }
        }
    };

    getOffices = async () => {
        try {
            let response = await this.adminRepo.getOffices();
            return {
                success: true,
                message: "Offices fetched successfully",
                data: response,
            };
        } catch (err) {
            this.centralLogger.error(err);
            if (err instanceof this.error.ServiceError) {
                return err.getJSONError();
            } else {
                return this.error.unexpectedError.getJSONError();
            }
        }
    };
};
