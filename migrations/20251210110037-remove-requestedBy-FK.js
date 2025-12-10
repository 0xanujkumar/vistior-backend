"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.removeConstraint("visitorRequests", "visitorRequests_requestedBy_fkey").catch(() => {});
    await queryInterface.changeColumn("visitorRequests", "requestedBy", {
      type: Sequelize.STRING,
      allowNull: false
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn("visitorRequests", "requestedBy", {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: "users",
        key: "id"
      },
      onDelete: "SET NULL"
    });
    await queryInterface.addConstraint("visitorRequests", {
      fields: ["requestedBy"],
      type: "foreign key",
      name: "visitorRequests_requestedBy_fkey",
      references: {
        table: "users",
        key: "id"
      },
      onDelete: "SET NULL"
    });
  },
};
