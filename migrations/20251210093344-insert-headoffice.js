'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      'offices',
      [
        {
          name: 'Head Office',
          address:
            'The Axis, Plot No. 1 Badri Dass Colony, BMC Chowk Jalandhar-144001, Jalandhar, Punjab 144001',
          createdBy: null, 
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete(
      'offices',
      { name: 'Head Office' }, 
      {}
    );
  },
};
