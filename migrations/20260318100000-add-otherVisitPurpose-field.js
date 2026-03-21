'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const tableInfo = await queryInterface.describeTable('visitorRequests');
    
    if (!tableInfo.otherVisitPurpose) {
      await queryInterface.addColumn('visitorRequests', 'otherVisitPurpose', {
        type: Sequelize.STRING,
        allowNull: true,
        comment: "Other visit purpose details"
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const tableInfo = await queryInterface.describeTable('visitorRequests');
    
    if (tableInfo.otherVisitPurpose) {
      await queryInterface.removeColumn('visitorRequests', 'otherVisitPurpose');
    }
  }
};
