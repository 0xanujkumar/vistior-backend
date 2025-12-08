"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
    class users extends Model {
        static associate(models) {
            // define associations here
        }
    }

    users.init(
        {
            userName: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true,
            },
            password: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            employeeCode: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            employeeName: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            mobileNo: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            isActive: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true,
            },
            createdBy: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0,
            },
            modifiedBy: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0,
            },
            deactivatedAt: {
                type: DataTypes.DATE,
                allowNull: true,
            },
        },
        {
            sequelize,
            modelName: "users",
            tableName: "users",
            timestamps: true,
            createdAt: "createdAt",
            updatedAt: "updatedAt",
        }
    );

    return users;
};
