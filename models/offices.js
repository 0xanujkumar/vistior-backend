"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
    class offices extends Model {
        static associate(models) {
            // define associations here
            offices.belongsTo(models.users, { foreignKey: "createdBy" });
        }
    }

    offices.init(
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
            modelName: "offices",
            tableName: "offices",
            timestamps: true,
            createdAt: "createdAt",
            updatedAt: "updatedAt",
        }
    );

    return offices;
};
