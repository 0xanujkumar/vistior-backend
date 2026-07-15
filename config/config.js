require("dotenv").config();

// DB_TARGET=supabase points every environment at the Supabase instance instead
// of the default DB_* host. Unset or "local" keeps the original connection.
const useSupabase = process.env.DB_TARGET === "supabase";

const credentials = useSupabase
    ? {
          use_env_variable: "SUPABASE_DATABASE_URL",
          username: process.env.SUPABASE_DB_USER,
          password: process.env.SUPABASE_DB_PASSWORD,
          database: process.env.SUPABASE_DB_NAME,
          host: process.env.SUPABASE_DB_HOST,
          port: process.env.SUPABASE_DB_PORT,
      }
    : {
          use_env_variable: "DATABASE_URL",
          username: process.env.DB_USER,
          password: process.env.DB_PASSWORD,
          database: process.env.DB_NAME,
          host: process.env.DB_HOST,
          port: process.env.DB_PORT,
      };

// Supabase terminates connections that don't negotiate TLS.
const ssl = useSupabase ? { require: true, rejectUnauthorized: false } : undefined;

module.exports = {
    development: {
        ...credentials,
        dialect: "postgres",
        dialectOptions: {
            useUTC: false, // for reading from database,
            timezone: "Asia/Calcutta",
            ...(ssl ? { ssl } : {}),
        },
        timezone: "+05:30",
    },
    staging: {
        ...credentials,
        dialect: "postgres",
        dialectOptions: {
            useUTC: false, // for reading from database,
            timezone: "Asia/Calcutta",
            ...(ssl ? { ssl } : {}),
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
