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

    getVisitorRequests = async (skipData, pageSize) => {
        try {
            const { rows, count } = await this.visitorRepo.getVisitorRequests(skipData, pageSize);
            const formattedRows = rows.map((row) => ({
                visitorId: `MV${row.id}`,
                visitType: row.visitType,
                visitorType: row.visitorType,
                visitorName: row.firstName + " " + row.lastName,
                phoneNo: row.phoneNo,
                governmentId: row.governmentId,
                purposeOfVisit: row.visitPurpose,
                departmentToVisit: row.department,
                personToMeet: row.personToMeet,
                visitDuration: row.visitDuration,
                isVerified: row.isVerified,
                officeToVisit: row["office.id"] ? { id: row["office.id"], name: row["office.name"] } : null,
                isGuestHouseProvided: row.isGuestHouseProvided,
                guestHouse: row["guestHouse.id"] ? { id: row["guestHouse.id"], name: row["guestHouse.name"] } : null,
                status: row.status,
                requestedBy: row.requestedBy,
                approvedById: row.approvedById,
                createdAt: row.createdAt,
            }));
            return {
                success: true,
                message: "Visitor requests fetched successfully",
                data: {
                    totalRecords: count,
                    visitorRequests: formattedRows,
                },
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

    addVisitorComment = async (commentData, actionTakenBy) => {
        try {
            if (commentData.guestHouseId != null && commentData.guestHouseId !== undefined) {
                const isValidGuestHouse = await this.visitorRepo.getGuestHouseById(commentData.guestHouseId);
                if (!isValidGuestHouse) {
                    throw this.error.invalidGuestHouseId;
                }
            }
            const visitorId = parseInt(commentData.visitorId.replace("MV", ""));
            commentData.visitorId = visitorId;
            let visitorRequest = await this.visitorRepo.getVisitorRequestById(visitorId);
            if (!visitorRequest) {
                throw this.error.visitorRequestNotFound;
            }
            if (this.generalConfig.visitorRequestStatusArray.slice(-2).includes(visitorRequest.status)) {
                throw this.error.visitorRequestAlreadyCompleted;
            }
            await this.visitorRepo.addVisitorComment(commentData, actionTakenBy);

            return {
                success: true,
                message: "Visitor comment added successfully",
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
};
