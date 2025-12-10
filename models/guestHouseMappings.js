"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
    class guestHouseMappings extends Model {
        static associate(models) {
            // define associations here
            guestHouseMappings.belongsTo(models.guestHouses, { foreignKey: "guestHouseId" });
            guestHouseMappings.belongsTo(models.offices, { foreignKey: "officeId" });
        }
    }
    guestHouseMappings.init(
        {
            guestHouseId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: "guestHouses",
                    key: "id",
                },
                onDelete: "CASCADE",
            },
            userId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: "users",
                    key: "id",
                },
                onDelete: "CASCADE",
            },
        },
        {
            sequelize,
            modelName: "guestHouseMappings",
            tableName: "guestHouseMappings",
            timestamps: true,
            createdAt: "createdAt",
            updatedAt: "updatedAt",
        }
    );
    return guestHouseMappings;
};
