"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
    class officeUsersMappings extends Model {
        static associate(models) {
            // define associations here
            officeUsersMappings.belongsTo(models.offices, { foreignKey: "officeId" });
            officeUsersMappings.belongsTo(models.users, { foreignKey: "userId" });
        }
    }
    officeUsersMappings.init(
        {
            officeId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: "offices",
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
            modelName: "officeUsersMappings",
            tableName: "officeUsersMappings",
            timestamps: true,
            createdAt: "createdAt",
            updatedAt: "updatedAt",
        }
    );
    return officeUsersMappings;
};
