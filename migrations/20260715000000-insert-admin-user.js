"use strict";

const { encryptPassword } = require("../helpers/loginHelper");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        const seedPassword = process.env.ADMIN_SEED_PASSWORD;

        if (!seedPassword) {
            throw new Error("ADMIN_SEED_PASSWORD must be set to run the admin user migration");
        }

        const hashedPassword = await encryptPassword(seedPassword);

        await queryInterface.bulkInsert(
            "users",
            [
                {
                    userName: "Admin",
                    password: hashedPassword,
                    employeeCode: "ADMIN001",
                    employeeName: "Admin",
                    isActive: true,
                    createdBy: 0,
                    modifiedBy: 0,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                },
            ],
            {}
        );
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete("users", { userName: "Admin" }, {});
    },
};
