'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // visitType -> allow null
    await queryInterface.changeColumn('visitorRequests', 'visitType', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    // visitorType -> allow null
    await queryInterface.changeColumn('visitorRequests', 'visitorType', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    // governmentId -> allow null
    await queryInterface.changeColumn('visitorRequests', 'governmentId', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    // revert back to NOT NULL (as originally defined)
    await queryInterface.changeColumn('visitorRequests', 'visitType', {
      type: Sequelize.STRING,
      allowNull: false,
    });

    await queryInterface.changeColumn('visitorRequests', 'visitorType', {
      type: Sequelize.STRING,
      allowNull: false,
    });

    await queryInterface.changeColumn('visitorRequests', 'governmentId', {
      type: Sequelize.STRING,
      allowNull: false,
    });
  }
};
