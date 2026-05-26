module.exports = class VisitorService {
    constructor(
        sequelize,
        seqTransaction,
        Sequelize,
        error,
        centralLogger,
        generalConfig,
        hroneHelper,
        visitorRepo,
        dayjs,
        awsS3,
        awsConfigs,
        uploadHelpers,
        uuid
    ) {
        this.sequelize = sequelize;
        this.seqTransaction = seqTransaction;
        this.Sequelize = Sequelize;
        this.error = error;
        this.centralLogger = centralLogger;
        this.generalConfig = generalConfig;
        this.hroneHelper = hroneHelper;
        this.visitorRepo = visitorRepo;
        this.dayjs = dayjs;
        this.awsS3 = awsS3;
        this.awsConfigs = awsConfigs;
        this.uploadHelpers = uploadHelpers;
        this.uuid = uuid;
    }

    createVisitorRequest = async (visitorData, visitorId) => {
        try {
            const existingVisitorRequest = await this.visitorRepo.getVisitorRequestById(
                parseInt(visitorId.replace("MV", ""))
            );
            if (!existingVisitorRequest) {
                throw this.error.visitorRequestNotFound;
            }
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
            const id = parseInt(visitorId.replace("MV", ""));
            console.log(visitorData);
            const response = await this.visitorRepo.createVisitorRequest(visitorData, requestedBy, id);

            // Check if auto-approved
            const visitPurpose = (visitorData.visitPurpose || "").toLowerCase().trim();
            const isAutoApproved = visitPurpose === "meeting" || visitPurpose === "interview";

            return {
                success: true,
                message: isAutoApproved 
                    ? "Visitor request created and automatically approved" 
                    : "Visitor request created successfully",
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

    getVisitorRequests = async (skipData, pageSize) => {
        try {
            const { rows, count } = await this.visitorRepo.getVisitorRequests(skipData, pageSize);
            const formattedRows = rows.map((row) => ({
                visitorId: `MV${row.id}`,
                visitType: row.visitType,
                visitorType: row.visitorType,
                visitorSelfie: row.visitorSelfie ? `${this.awsConfigs.awsS3Configs.accessLink}${this.generalConfig.visitorSelfieSpacePath}${row.visitorSelfie}` : null,
                visitCategory: row.visitCategory,
                place: row.place,
                visitorName: row.firstName + " " + row.lastName,
                firstName: row.firstName,
                lastName: row.lastName,
                phoneNo: row.phoneNo,
                governmentId: row.governmentId,
                purposeOfVisit: row.visitPurpose,
                departmentToVisit: row.department,
                departmentOfVisit: row.departmentOfVisit,
                personToMeet: row.personToMeet,
                employeeCode: row.employeeCode,
                employeeName: row.employeeName,
                companyName: row.companyName,
                meetingWithWhom: row.meetingWithWhom,
                interviewType: row.interviewType,
                visitDays: row.visitDays,
                visitSubPurpose: row.visitSubPurpose,
                otherVisitPurpose: row.otherVisitPurpose,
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

    generateVisitorPass = async (visitorId) => {
        try {
            const visitorRequestId = parseInt(visitorId.replace("MV", ""));
            const visitorRequest = await this.visitorRepo.getVisitorRequestById(visitorRequestId);

            if (!visitorRequest) {
                throw this.error.visitorRequestNotFound;
            }
            if (visitorRequest.status === this.generalConfig.visitorRequestStatusArray[0]) {
                return {
                    success: true,
                    message: "Visitor pass will be generated after approval",
                    data: null,
                };
            }

            if (visitorRequest.status === this.generalConfig.visitorRequestStatusArray[2]) {
                return {
                    success: false,
                    message: "Visitor request has been rejected",
                    data: null,
                };
            }

            if (visitorRequest.status === this.generalConfig.visitorRequestStatusArray[1]) {
                const approvalDate = this.dayjs(visitorRequest.updatedAt);
                const expiryDate = approvalDate.add(visitorRequest.visitDuration, "day");
                const today = this.dayjs();

                if (expiryDate.isBefore(today, "day")) {
                    return {
                        success: false,
                        message: "Visitor pass has expired",
                        data: null,
                    };
                }
                return {
                    success: true,
                    message: "Visitor pass generated successfully",
                    data: {
                        id: visitorRequest.id,
                        visitorId: `MV${visitorRequest.id}`,
                        visitorName: `${visitorRequest.firstName} ${visitorRequest.lastName}`,
                        firstName: visitorRequest.firstName,
                        lastName: visitorRequest.lastName,
                        phoneNo: visitorRequest.phoneNo,
                        governmentId: visitorRequest.governmentId,
                        visitorSelfie: visitorRequest.visitorSelfie ? `${this.generalConfig.serverUrl}/api/v1/visitor/visitor-selfie-proxy/${visitorRequest.visitorSelfie}` : null,
                        visitorType: visitorRequest.visitorType,
                        visitType: visitorRequest.visitType,
                        visitCategory: visitorRequest.visitCategory,
                        place: visitorRequest.place,
                        companyName: visitorRequest.companyName,
                        meetingWithWhom: visitorRequest.meetingWithWhom,
                        interviewType: visitorRequest.interviewType,
                        employeeCode: visitorRequest.employeeCode,
                        employeeName: visitorRequest.employeeName,
                        visitDays: visitorRequest.visitDays,
                        visitSubPurpose: visitorRequest.visitSubPurpose,
                        otherVisitPurpose: visitorRequest.otherVisitPurpose,
                        departmentOfVisit: visitorRequest.departmentOfVisit,
                        department: visitorRequest.department,
                        personToMeet: visitorRequest.personToMeet,
                        numberOfVisitors: visitorRequest.numberOfVisitors,
                        visitPurpose: visitorRequest.visitPurpose,
                        visitDuration: visitorRequest.visitDuration,
                        isVerified: visitorRequest.isVerified,
                        isGuestHouseProvided: visitorRequest.isGuestHouseProvided,
                        guestHouseId: visitorRequest.guestHouseId,
                        officeName: visitorRequest["office.name"] || null,
                        requestedBy: visitorRequest.requestedBy,
                        approvedById: visitorRequest.approvedById,
                        status: visitorRequest.status,
                        validFrom: approvalDate.format("YYYY-MM-DD"),
                        validUntil: expiryDate.format("YYYY-MM-DD"),
                        createdAt: visitorRequest.createdAt,
                        updatedAt: visitorRequest.updatedAt,
                    },
                };
            }
            return {
                success: false,
                message: "Unable to generate visitor pass",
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

    storeVisitorSelfie = async (selfie, visitType, visitorType, governmentId) => {
        try {
            if (!selfie || !selfie.buffer) {
                throw this.error.jsonFieldRequired("selfie file");
            }

            let visitorSelfieName = this.uuid();
            const fileExtension = this.generalConfig.uploadPictureFileExtensions[selfie.mimetype];

            if (!fileExtension) {
                throw this.error.invalidFileType;
            }

            const uploadParams = {
                Bucket: this.awsConfigs.awsS3Configs.bucket,
                Key: this.generalConfig.visitorSelfieSpacePath + visitorSelfieName + fileExtension,
                Body: selfie.buffer,
                ContentType: selfie.mimetype,
            };

            await this.uploadHelpers.uploadFileToS3(this.awsS3, uploadParams, 0);
            const initialStatus = this.generalConfig.visitorRequestStatusArray[0];
            let response = await this.visitorRepo.storeVisitorSelfie(visitorSelfieName + fileExtension, initialStatus);

            return {
                success: true,
                message: "Visitor selfie stored successfully",
                data: {
                    visitorId: `MV${response.id}`,
                    visitorSelfieUrl: `${this.awsConfigs.awsS3Configs.accessLink}${this.generalConfig.visitorSelfieSpacePath}${visitorSelfieName}${fileExtension}`,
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

    updateVisitDuration = async (visitorId, visitDuration) => {
        try {
            const visitorRequestId = parseInt(visitorId.replace("MV", ""));
            const visitorRequest = await this.visitorRepo.getVisitorRequestById(visitorRequestId);

            if (!visitorRequest) {
                throw this.error.visitorRequestNotFound;
            }

            const updatedResult = await this.visitorRepo.updateVisitDuration(visitorRequestId, visitDuration);

            if (updatedResult[0] === 0) {
                return {
                    success: false,
                    message: "Failed to update visit duration",
                    data: null,
                };
            }

            return {
                success: true,
                message: "Visit duration updated successfully",
                data: {
                    visitorId: visitorId,
                    visitDuration: parseInt(visitDuration),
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
};
