module.exports = class AuthService {
    constructor(
        authRepo,
        sequelize,
        seqTransaction,
        Sequelize,
        error,
        centralLogger,
        loginHelper,
        randomUUID,
        smsHelper,
        generalConfig
    ) {
        this.authRepo = authRepo;
        this.sequelize = sequelize;
        this.seqTransaction = seqTransaction;
        this.Sequelize = Sequelize;
        this.error = error;
        this.centralLogger = centralLogger;
        this.loginHelper = loginHelper;
        this.randomUUID = randomUUID;
        this.smsHelper = smsHelper;
        this.generalConfig = generalConfig;
    }

    loginUser = async (validatedBody) => {
        try {
            const userData = await this.authRepo.getUserByUsername(validatedBody.username);
            if (!userData || userData.isActive === false) throw this.error.invalidCredentials;
            const hashedPassword = userData["password"];
            const passwordMatch = await this.loginHelper.checkPassword(validatedBody.password, hashedPassword);
            if (!passwordMatch) throw this.error.invalidCredentials;
            const payload = {
                id: userData.id,
                userName: userData.userName,
            };
            payload.token = this.loginHelper.generateUserToken(payload);
            return {
                success: true,
                message: "Login successful",
                data: payload,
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

    sendOtp = async (validatedBody) => {
        try {
            let txnId = this.randomUUID();
            let phoneNo = validatedBody.phoneNo;
            const otp = Math.floor(1000 + Math.random() * 9000).toString();
            await this.smsHelper.sendSMS(phoneNo, "loginOTPMessage", [otp, 5, this.generalConfig.appHash]);
            await this.authRepo.storeOtpTransaction(txnId, otp);

            return {
                success: true,
                message: `OTP sent successfully to ${validatedBody.phoneNo}`,
                data: { txnId },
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

    verifyOtp = async (txnId, otp) => {
        try {
            const isValidOtp = await this.authRepo.verifyOtpTransaction(txnId, otp);
            if (!isValidOtp) throw this.error.invalidOtp;
            return {
                success: true,
                message: "OTP verified successfully",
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
