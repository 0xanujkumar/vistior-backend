"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    //
    // 1. offices
    //
    await queryInterface.createTable("offices", {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      name: { type: Sequelize.STRING, allowNull: false },
      address: { type: Sequelize.TEXT, allowNull: false },
      createdBy: {
        type: Sequelize.INTEGER,
        references: { model: "users", key: "id" },
        onDelete: "SET NULL",
        defaultValue: null,
      },
      createdAt: { type: Sequelize.DATE, allowNull: false,  defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { type: Sequelize.DATE, allowNull: false,  defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    //
    // 2. guestHouses
    //
    await queryInterface.createTable("guestHouses", {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      name: { type: Sequelize.STRING, allowNull: false },
      address: { type: Sequelize.TEXT, allowNull: false },
      createdBy: {
        type: Sequelize.INTEGER,
        references: { model: "users", key: "id" },
        onDelete: "SET NULL",
        defaultValue: null,
      },
      createdAt: { type: Sequelize.DATE, allowNull: false,  defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { type: Sequelize.DATE, allowNull: false,  defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    //
    // 3. officeUsersMappings
    //
    await queryInterface.createTable("officeUsersMappings", {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true,
      },

      officeId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "offices", key: "id" },
        onDelete: "CASCADE",
      },

      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
      },

      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    //
    // 4. guestHouseMappings
    //
    await queryInterface.createTable("guestHouseMappings", {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      guestHouseId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "guestHouses", key: "id" },
        onDelete: "CASCADE",
      },

      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
      },

      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    //
    // 5. visitorRequests
    //
    await queryInterface.createTable("visitorRequests", {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },

      visitorType:{ type: Sequelize.STRING, allowNull: false },
      visitType: { type: Sequelize.STRING, allowNull: false },
      firstName: Sequelize.STRING,
      lastName: Sequelize.STRING,
      phoneNo: Sequelize.STRING,
      email: { type: Sequelize.STRING },
      isVerified: { type: Sequelize.BOOLEAN, defaultValue: false },
      visitDuration: Sequelize.INTEGER,
      visitPurpose: Sequelize.TEXT,
      department: Sequelize.STRING,
      personToMeet: Sequelize.STRING,
      status: { type: Sequelize.STRING, allowNull: false },
      isGuestHouseProvided: Sequelize.BOOLEAN,

      guestHouseId: {
        type: Sequelize.INTEGER,
        references: { model: "guestHouses", key: "id" },
        onDelete: "SET NULL",
        defaultValue: null,
      },

      officeId: {
        type: Sequelize.INTEGER,
        references: { model: "offices", key: "id" },
        onDelete: "SET NULL",
        defaultValue: null,
      },

      requestedBy: {
        type: Sequelize.INTEGER,
        references: { model: "users", key: "id" },
        onDelete: "SET NULL",
        defaultValue: null,
      },

      approvedById: {
        type: Sequelize.INTEGER,
        references: { model: "users", key: "id" },
        onDelete: "SET NULL",
        defaultValue: null,
      },

      createdAt: { type: Sequelize.DATE, allowNull: false,  defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { type: Sequelize.DATE, allowNull: false,  defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("visitorRequests");
    await queryInterface.dropTable("guestHouseMappings");
    await queryInterface.dropTable("officeUsersMappings");
    await queryInterface.dropTable("guestHouses");
    await queryInterface.dropTable("offices");
  },
};
