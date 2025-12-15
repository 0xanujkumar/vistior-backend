"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
    class otps extends Model {
        static associate(models) {
            // define associations here
        }
    }

    otps.init(
        {
            id: {
                allowNull: false,
                unique: true,
                autoIncrement: true,
                primaryKey: true,
                type: DataTypes.INTEGER,
            },
            otp: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            txnId: {
                type: DataTypes.STRING,
                unique: true,
                allowNull: false,
            },
            type: {
                type: DataTypes.STRING,
                allowNull: false,
                defaultValue: "VERIFICATION_OTP",
            },
            isVerified: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
        },
        {
            sequelize,
            modelName: "otps",
            tableName: "otps",
            timestamps: true,
            createdAt: "createdAt",
            updatedAt: "updatedAt",
        }
    );
    return otps;
};
