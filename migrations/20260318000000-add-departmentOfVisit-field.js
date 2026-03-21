"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDescription = await queryInterface.describeTable("visitorRequests");
    
    if (!tableDescription.departmentOfVisit) {
      await queryInterface.addColumn("visitorRequests", "departmentOfVisit", {
        type: Sequelize.STRING,
        allowNull: true,
        comment: "Department to visit",
      });
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("visitorRequests", "departmentOfVisit");
  },
};
