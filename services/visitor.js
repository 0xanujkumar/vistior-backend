module.exports = class VisitorService {
    constructor(sequelize, seqTransaction, Sequelize, error, centralLogger, generalConfig, hroneHelper, visitorRepo) {
        this.sequelize = sequelize;
        this.seqTransaction = seqTransaction;
        this.Sequelize = Sequelize;
        this.error = error;
        this.centralLogger = centralLogger;
        this.generalConfig = generalConfig;
        this.hroneHelper = hroneHelper;
        this.visitorRepo = visitorRepo;
    }

    createVisitorRequest = async (visitorData) => {
        try {
            if (
                visitorData.visitorType === this.generalConfig.visitorType.internal ||
                visitorData.registerdBy === this.generalConfig.registerdBy.employee
            ) {
                const [validateEmployeeCode, validateRegisteredByEmployeeCode] = await Promise.all([
                    this.hroneHelper.fetchEmployeeDetails(visitorData.employeeCode),
                    this.hroneHelper.fetchEmployeeDetails(visitorData.registerdByEmployeeCode),
                ]);

                if (
                    !validateEmployeeCode?.employeeInfo?.length ||
                    !validateRegisteredByEmployeeCode?.employeeInfo?.length
                ) {
                    throw this.error.invalidEmployeeCode;
                }
            }
            if (
                visitorData.employeeCode &&
                visitorData.registerdByEmployeeCode &&
                visitorData.employeeCode === visitorData.registerdByEmployeeCode
            ) {
                throw this.error.visitorAndRegisteredBySame;
            }
            const requestedBy =
                visitorData.registerdBy === this.generalConfig.registerdBy.employee
                    ? visitorData.registerdByEmployeeCode
                    : visitorData.registerdBy;

            if (visitorData.visitorType === this.generalConfig.visitorType.internal) {
                visitorData.visitorType = visitorData.employeeCode;
            }

            const initialStatus = this.generalConfig.visitorRequestStatusArray[0];
            const response = await this.visitorRepo.createVisitorRequest(visitorData, requestedBy, initialStatus);
            const formattedResponse = { visitorId: `MV${response.id}` };

            return {
                success: true,
                message: "Visitor request created successfully",
                data: formattedResponse,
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
