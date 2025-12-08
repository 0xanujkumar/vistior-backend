require("dotenv").config();

module.exports = {
    development: {
        use_env_variable: "DATABASE_URL",
        username: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        host: process.env.DB_HOST,
        dialect: "postgres",
        port: process.env.DB_PORT,
        dialectOptions: {
            useUTC: false, // for reading from database,
            timezone: "Asia/Calcutta",
        },
        timezone: "+05:30",
    },
    staging: {
        use_env_variable: "DATABASE_URL",
        username: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: "postgres",
        dialectOptions: {
            useUTC: false, // for reading from database,
            timezone: "Asia/Calcutta",
        },
        timezone: "+05:30",
    },
    prod: {
        use_env_variable: "DATABASE_URL",
        username: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        host: process.env.DB_HOST,
        dialect: "postgres",
        port: process.env.DB_PORT,
        dialectOptions: {
            useUTC: false, // for reading from database
            timezone: "Asia/Calcutta",
            ssl: {
                require: true,
                rejectUnauthorized: false,
            },
        },
        timezone: "+05:30",
    },
};
