"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // Check if columns exist before adding them
    const tableDescription = await queryInterface.describeTable("visitorRequests");
    
    if (!tableDescription.companyName) {
      await queryInterface.addColumn("visitorRequests", "companyName", {
        type: Sequelize.STRING,
        allowNull: true,
        comment: "Company name",
      });
    }

    if (!tableDescription.meetingWithWhom) {
      await queryInterface.addColumn("visitorRequests", "meetingWithWhom", {
        type: Sequelize.STRING,
        allowNull: true,
        comment: "Person to meet with",
      });
    }

    if (!tableDescription.visitCategory) {
      await queryInterface.addColumn("visitorRequests", "visitCategory", {
        type: Sequelize.STRING,
        allowNull: true,
        comment: "Category of visit",
      });
    }

    if (!tableDescription.place) {
      await queryInterface.addColumn("visitorRequests", "place", {
        type: Sequelize.STRING,
        allowNull: true,
        comment: "Place/Location of visit",
      });
    }

    if (!tableDescription.interviewType) {
      await queryInterface.addColumn("visitorRequests", "interviewType", {
        type: Sequelize.STRING,
        allowNull: true,
        comment: "Interview type",
      });
    }

    if (!tableDescription.employeeCode) {
      await queryInterface.addColumn("visitorRequests", "employeeCode", {
        type: Sequelize.STRING,
        allowNull: true,
        comment: "Employee code",
      });
    }

    if (!tableDescription.employeeName) {
      await queryInterface.addColumn("visitorRequests", "employeeName", {
        type: Sequelize.STRING,
        allowNull: true,
        comment: "Employee name",
      });
    }

    if (!tableDescription.visitDays) {
      await queryInterface.addColumn("visitorRequests", "visitDays", {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: "Number of visit days",
      });
    }

    if (!tableDescription.visitSubPurpose) {
      await queryInterface.addColumn("visitorRequests", "visitSubPurpose", {
        type: Sequelize.STRING,
        allowNull: true,
        comment: "Sub-purpose for visits",
      });
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("visitorRequests", "companyName");
    await queryInterface.removeColumn("visitorRequests", "meetingWithWhom");
    await queryInterface.removeColumn("visitorRequests", "visitCategory");
    await queryInterface.removeColumn("visitorRequests", "place");
    await queryInterface.removeColumn("visitorRequests", "interviewType");
    await queryInterface.removeColumn("visitorRequests", "employeeCode");
    await queryInterface.removeColumn("visitorRequests", "employeeName");
    await queryInterface.removeColumn("visitorRequests", "visitDays");
    await queryInterface.removeColumn("visitorRequests", "visitSubPurpose");
  },
};
