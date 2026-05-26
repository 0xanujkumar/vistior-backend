"use strict";

module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.addColumn("visitorRequests", "numberOfVisitors", {
            type: Sequelize.INTEGER,
            allowNull: true,
            comment: "Number of visitors in the group",
            defaultValue: 1,
        });
    },

    down: async (queryInterface, Sequelize) => {
        await queryInterface.removeColumn("visitorRequests", "numberOfVisitors");
    },
};
