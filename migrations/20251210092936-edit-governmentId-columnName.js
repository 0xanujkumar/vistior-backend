'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.renameColumn('visitorRequests', 'email', 'governmentId');
    await queryInterface.changeColumn('visitorRequests', 'governmentId', {
      type: Sequelize.STRING,
      allowNull: false,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.renameColumn('visitorRequests', 'governmentId', 'email');
    await queryInterface.changeColumn('visitorRequests', 'email', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  }
};
