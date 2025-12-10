"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
    class guestHouses extends Model {
        static associate(models) {
            // define associations here
            guestHouses.belongsTo(models.users, { foreignKey: "createdBy" });
        }
    }

    guestHouses.init(
        {
            name: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true,
            },
            address: {
                type: DataTypes.TEXT,
                allowNull: false,
            },
            createdBy: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: null,
                references: {
                    model: "users",
                    key: "id",
                },
                onDelete: "SET NULL",
            },
        },
        {
            sequelize,
            modelName: "guestHouses",
            tableName: "guestHouses",
            timestamps: true,
            createdAt: "createdAt",
            updatedAt: "updatedAt",
        }
    );
    return guestHouses;
};
