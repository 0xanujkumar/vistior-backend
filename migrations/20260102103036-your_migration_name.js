'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('visitorRequests', 'visitorSelfie', {
      type: Sequelize.STRING,
      allowNull: true,
      comment: 'Visitor selfie image path or URL'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('visitorRequests', 'visitorSelfie');
  }
};
