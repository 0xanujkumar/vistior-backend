module.exports = class AuthService {
    constructor(authRepo, sequelize, seqTransaction, Sequelize, error, centralLogger, loginHelper) {
        this.authRepo = authRepo;
        this.sequelize = sequelize;
        this.seqTransaction = seqTransaction;
        this.Sequelize = Sequelize;
        this.error = error;
        this.centralLogger = centralLogger;
        this.loginHelper = loginHelper;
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
};
