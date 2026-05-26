"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
    class visitorRequests extends Model {
        static associate(models) {
            // define associations here
            visitorRequests.belongsTo(models.users, { foreignKey: "approvedById", as: "approver" });
            visitorRequests.belongsTo(models.guestHouses, { foreignKey: "guestHouseId" });
            visitorRequests.belongsTo(models.offices, { foreignKey: "officeId" });
        }
    }
    visitorRequests.init(
        {
            id: {
                type: DataTypes.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            visitorType: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            visitorSelfie: {
                type: DataTypes.STRING,
                allowNull: true,
                comment: "Visitor selfie image path or URL",
            },
            visitType: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            visitCategory: {
                type: DataTypes.STRING,
                allowNull: true,
                comment: "Category of visit",
            },
            place: {
                type: DataTypes.STRING,
                allowNull: true,
                comment: "Place/Location of visit",
            },
            companyName: {
                type: DataTypes.STRING,
                allowNull: true,
                comment: "Company name",
            },
            meetingWithWhom: {
                type: DataTypes.STRING,
                allowNull: true,
                comment: "Person to meet with",
            },
            interviewType: {
                type: DataTypes.STRING,
                allowNull: true,
                comment: "Interview type",
            },
            employeeCode: {
                type: DataTypes.STRING,
                allowNull: true,
                comment: "Employee code",
            },
            employeeName: {
                type: DataTypes.STRING,
                allowNull: true,
                comment: "Employee name",
            },
            visitDays: {
                type: DataTypes.INTEGER,
                allowNull: true,
                comment: "Number of visit days",
            },
            visitSubPurpose: {
                type: DataTypes.STRING,
                allowNull: true,
                comment: "Sub-purpose for visits",
            },
            otherVisitPurpose: {
                type: DataTypes.STRING,
                allowNull: true,
                comment: "Other visit purpose details",
            },
            departmentOfVisit: {
                type: DataTypes.STRING,
                allowNull: true,
                comment: "Department to visit",
            },
            firstName: {
                type: DataTypes.STRING,
            },
            lastName: {
                type: DataTypes.STRING,
            },
            phoneNo: {
                type: DataTypes.STRING,
            },
            governmentId: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            isVerified: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
            },
            visitDuration: {
                type: DataTypes.INTEGER,
            },
            visitPurpose: {
                type: DataTypes.TEXT,
            },
            department: {
                type: DataTypes.STRING,
            },
            personToMeet: {
                type: DataTypes.STRING,
            },
            numberOfVisitors: {
                type: DataTypes.INTEGER,
                allowNull: true,
                comment: "Number of visitors in the group",
                defaultValue: 1,
            },
            status: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            isGuestHouseProvided: {
                type: DataTypes.BOOLEAN,
            },
            guestHouseId: {
                type: DataTypes.INTEGER,
                references: { model: "guestHouses", key: "id" },
                onDelete: "SET NULL",
                defaultValue: null,
            },
            officeId: {
                type: DataTypes.INTEGER,
                references: { model: "offices", key: "id" },
                onDelete: "SET NULL",
                defaultValue: null,
            },
            requestedBy: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            approvedById: {
                type: DataTypes.INTEGER,
                references: { model: "users", key: "id" },
                onDelete: "SET NULL",
                defaultValue: null,
            },
        },
        {
            sequelize,
            modelName: "visitorRequests",
            tableName: "visitorRequests",
            timestamps: true,
            createdAt: "createdAt",
            updatedAt: "updatedAt",
        }
    );
    return visitorRequests;
};
