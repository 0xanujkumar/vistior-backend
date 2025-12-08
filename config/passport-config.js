const Strategy = require("passport-jwt").Strategy;
const ExtractJwt = require("passport-jwt").ExtractJwt;
const generalConfigs = require("./general-config");
// Add logging library (e.g., winston, pino)
// const logger = require('./logger');

const userJwtOptions = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: generalConfigs.jwtSecretKey,
    // Add these for production
    algorithms: ["HS256"], // Specify allowed algorithms
    ignoreExpiration: false, // Ensure tokens expire
};

function userAuth(passport, userRepository) {
    passport.use(
        "user-Auth",
        new Strategy(userJwtOptions, async function (jwt_payload, done) {
            try {
                // Validate payload structure
                if (!jwt_payload?.client?.id) {
                    // logger.warn('Invalid JWT payload structure');
                    return done(null, false, { message: "Invalid token payload" });
                }

                // Verify user exists and is active (add your DB check here)
                // const user = await userRepository.findById(jwt_payload.client.id);
                // if (!user || !user.isActive) {
                //     logger.warn(`Authentication failed for user ${jwt_payload.client.id}`);
                //     return done(null, false, { message: 'User not found or inactive' });
                // }

                // Create authenticated user object
                const authenticatedUser = {
                    ...jwt_payload.client,
                    userId: jwt_payload.client.id,
                };

                // logger.info(`User ${authenticatedUser.userId} authenticated successfully`);
                return done(null, authenticatedUser);
            } catch (error) {
                // logger.error('Authentication error:', error);
                return done(error, false);
            }
        })
    );
}

module.exports = {
    userAuth,
};
