"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
    class comments extends Model {
        static associate(models) {
            comments.belongsTo(models.visitorRequests, { foreignKey: "visitorId" });
            comments.belongsTo(models.users, { foreignKey: "userId" });
        }
    }

    comments.init(
        {
            id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            comment: {
                type: DataTypes.TEXT,
                allowNull: false,
            },
            visitorId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: "visitorRequests",
                    key: "id",
                },
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
            },
            userId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: "users",
                    key: "id",
                },
                onDelete: "SET NULL",
                onUpdate: "CASCADE",
            },
        },
        {
            sequelize,
            modelName: "comments",
            tableName: "comments",
            timestamps: true,
        }
    );

    return comments;
};
