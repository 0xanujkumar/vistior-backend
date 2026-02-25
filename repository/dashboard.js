module.exports = class DashboardRepo {
    constructor(
        visitorRequestsTable,
        usersTable,
        officesTable,
        guestHousesTable,
        commentsTable,
        sequelize,
        sequelizeOp,
        sequelizeFn,
        sequelizeCol,
        error,
        centralLogger
    ) {
        this.visitorRequestsTable = visitorRequestsTable;
        this.usersTable = usersTable;
        this.officesTable = officesTable;
        this.guestHousesTable = guestHousesTable;
        this.commentsTable = commentsTable;
        this.sequelize = sequelize;
        this.sequelizeOp = sequelizeOp;
        this.sequelizeFn = sequelizeFn;
        this.sequelizeCol = sequelizeCol;
        this.error = error;
        this.centralLogger = centralLogger;
    }

    // ─── CARD STATS ───────────────────────────────────────────────────────
    getOverviewStats = async (startDate, endDate) => {
        try {
            const dateFilter = {};
            if (startDate && endDate) {
                dateFilter.createdAt = { [this.sequelizeOp.between]: [startDate, endDate] };
            }

            const [totalVisitors, statusCounts, verifiedCount, guestHouseCount, totalOffices, totalGuestHouses, totalUsers] =
                await Promise.all([
                    // Total visitor requests
                    this.visitorRequestsTable.count({ where: dateFilter }),

                    // Count by status
                    this.visitorRequestsTable.findAll({
                        attributes: [
                            "status",
                            [this.sequelizeFn("COUNT", this.sequelizeCol("id")), "count"],
                        ],
                        where: dateFilter,
                        group: ["status"],
                        raw: true,
                    }),

                    // Verified visitors
                    this.visitorRequestsTable.count({
                        where: { ...dateFilter, isVerified: true },
                    }),

                    // Guest house provided
                    this.visitorRequestsTable.count({
                        where: { ...dateFilter, isGuestHouseProvided: true },
                    }),

                    // Total offices
                    this.officesTable.count(),

                    // Total guest houses
                    this.guestHousesTable.count(),

                    // Total active users
                    this.usersTable.count({ where: { isActive: true } }),
                ]);

            return {
                totalVisitors,
                statusCounts,
                verifiedCount,
                guestHouseCount,
                totalOffices,
                totalGuestHouses,
                totalUsers,
            };
        } catch (err) {
            this.centralLogger.error("REPO DEBUG (getOverviewStats): ", err);
            throw err;
        }
    };

    // ─── TODAY'S STATS ────────────────────────────────────────────────────
    getTodayStats = async (todayStart, todayEnd) => {
        try {
            const dateFilter = {
                createdAt: { [this.sequelizeOp.between]: [todayStart, todayEnd] },
            };

            const [todayTotal, todayStatusCounts] = await Promise.all([
                this.visitorRequestsTable.count({ where: dateFilter }),
                this.visitorRequestsTable.findAll({
                    attributes: [
                        "status",
                        [this.sequelizeFn("COUNT", this.sequelizeCol("id")), "count"],
                    ],
                    where: dateFilter,
                    group: ["status"],
                    raw: true,
                }),
            ]);

            return { todayTotal, todayStatusCounts };
        } catch (err) {
            this.centralLogger.error("REPO DEBUG (getTodayStats): ", err);
            throw err;
        }
    };

    // ─── GRAPH: DAILY VISITOR TREND (last N days) ─────────────────────────
    getDailyVisitorTrend = async (startDate, endDate) => {
        try {
            const trend = await this.visitorRequestsTable.findAll({
                attributes: [
                    [this.sequelizeFn("DATE", this.sequelizeCol("createdAt")), "date"],
                    "status",
                    [this.sequelizeFn("COUNT", this.sequelizeCol("id")), "count"],
                ],
                where: {
                    createdAt: { [this.sequelizeOp.between]: [startDate, endDate] },
                },
                group: [this.sequelizeFn("DATE", this.sequelizeCol("createdAt")), "status"],
                order: [[this.sequelizeFn("DATE", this.sequelizeCol("createdAt")), "ASC"]],
                raw: true,
            });
            return trend;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG (getDailyVisitorTrend): ", err);
            throw err;
        }
    };

    // ─── GRAPH: MONTHLY VISITOR TREND (last 12 months) ────────────────────
    getMonthlyVisitorTrend = async (startDate, endDate) => {
        try {
            const trend = await this.visitorRequestsTable.findAll({
                attributes: [
                    [this.sequelizeFn("TO_CHAR", this.sequelizeCol("createdAt"), "YYYY-MM"), "month"],
                    "status",
                    [this.sequelizeFn("COUNT", this.sequelizeCol("id")), "count"],
                ],
                where: {
                    createdAt: { [this.sequelizeOp.between]: [startDate, endDate] },
                },
                group: [this.sequelizeFn("TO_CHAR", this.sequelizeCol("createdAt"), "YYYY-MM"), "status"],
                order: [[this.sequelizeFn("TO_CHAR", this.sequelizeCol("createdAt"), "YYYY-MM"), "ASC"]],
                raw: true,
            });
            return trend;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG (getMonthlyVisitorTrend): ", err);
            throw err;
        }
    };

    // ─── GRAPH: DEPARTMENT-WISE VISITOR COUNT ─────────────────────────────
    getDepartmentWiseCount = async (startDate, endDate) => {
        try {
            const dateFilter = {};
            if (startDate && endDate) {
                dateFilter.createdAt = { [this.sequelizeOp.between]: [startDate, endDate] };
            }

            const result = await this.visitorRequestsTable.findAll({
                attributes: [
                    "department",
                    [this.sequelizeFn("COUNT", this.sequelizeCol("id")), "count"],
                ],
                where: { ...dateFilter, department: { [this.sequelizeOp.ne]: null } },
                group: ["department"],
                order: [[this.sequelizeFn("COUNT", this.sequelizeCol("id")), "DESC"]],
                raw: true,
            });
            return result;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG (getDepartmentWiseCount): ", err);
            throw err;
        }
    };

    // ─── GRAPH: OFFICE-WISE VISITOR COUNT ─────────────────────────────────
    getOfficeWiseCount = async (startDate, endDate) => {
        try {
            const dateFilter = {};
            if (startDate && endDate) {
                dateFilter.createdAt = { [this.sequelizeOp.between]: [startDate, endDate] };
            }

            const result = await this.visitorRequestsTable.findAll({
                attributes: [
                    "officeId",
                    [this.sequelizeFn("COUNT", this.sequelizeCol("visitorRequests.id")), "count"],
                ],
                where: { ...dateFilter, officeId: { [this.sequelizeOp.ne]: null } },
                include: [
                    {
                        model: this.officesTable,
                        attributes: ["name"],
                    },
                ],
                group: ["visitorRequests.officeId", "office.id"],
                order: [[this.sequelizeFn("COUNT", this.sequelizeCol("visitorRequests.id")), "DESC"]],
                raw: true,
            });
            return result;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG (getOfficeWiseCount): ", err);
            throw err;
        }
    };

    // ─── GRAPH: VISITOR TYPE DISTRIBUTION (internal vs external) ──────────
    getVisitorTypeDistribution = async (startDate, endDate) => {
        try {
            const dateFilter = {};
            if (startDate && endDate) {
                dateFilter.createdAt = { [this.sequelizeOp.between]: [startDate, endDate] };
            }

            // Internal visitors have an employee code as visitorType; external = "external"
            const caseLiteral = `CASE WHEN "visitorType" = 'external' OR "visitorType" IS NULL THEN 'External' ELSE 'Internal' END`;
            const result = await this.visitorRequestsTable.findAll({
                attributes: [
                    [this.sequelize.literal(caseLiteral), "category"],
                    [this.sequelizeFn("COUNT", this.sequelizeCol("id")), "count"],
                ],
                where: dateFilter,
                group: [this.sequelize.literal(caseLiteral)],
                raw: true,
            });
            return result;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG (getVisitorTypeDistribution): ", err);
            throw err;
        }
    };

    // ─── GRAPH: VISIT TYPE DISTRIBUTION (business vs personal) ────────────
    getVisitTypeDistribution = async (startDate, endDate) => {
        try {
            const dateFilter = {};
            if (startDate && endDate) {
                dateFilter.createdAt = { [this.sequelizeOp.between]: [startDate, endDate] };
            }

            const result = await this.visitorRequestsTable.findAll({
                attributes: [
                    "visitType",
                    [this.sequelizeFn("COUNT", this.sequelizeCol("id")), "count"],
                ],
                where: { ...dateFilter, visitType: { [this.sequelizeOp.ne]: null } },
                group: ["visitType"],
                raw: true,
            });
            return result;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG (getVisitTypeDistribution): ", err);
            throw err;
        }
    };

    // ─── GRAPH: HOURLY VISITOR DISTRIBUTION ───────────────────────────────
    getHourlyDistribution = async (startDate, endDate) => {
        try {
            const dateFilter = {};
            if (startDate && endDate) {
                dateFilter.createdAt = { [this.sequelizeOp.between]: [startDate, endDate] };
            }

            const result = await this.visitorRequestsTable.findAll({
                attributes: [
                    [this.sequelizeFn("EXTRACT", this.sequelize.literal('HOUR FROM "createdAt"')), "hour"],
                    [this.sequelizeFn("COUNT", this.sequelizeCol("id")), "count"],
                ],
                where: dateFilter,
                group: [this.sequelizeFn("EXTRACT", this.sequelize.literal('HOUR FROM "createdAt"'))],
                order: [[this.sequelizeFn("EXTRACT", this.sequelize.literal('HOUR FROM "createdAt"')), "ASC"]],
                raw: true,
            });
            return result;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG (getHourlyDistribution): ", err);
            throw err;
        }
    };

    // ─── GRAPH: AVERAGE VISIT DURATION BY DEPARTMENT ──────────────────────
    getAvgVisitDurationByDepartment = async (startDate, endDate) => {
        try {
            const dateFilter = {};
            if (startDate && endDate) {
                dateFilter.createdAt = { [this.sequelizeOp.between]: [startDate, endDate] };
            }

            const result = await this.visitorRequestsTable.findAll({
                attributes: [
                    "department",
                    [this.sequelizeFn("AVG", this.sequelizeCol("visitDuration")), "avgDuration"],
                    [this.sequelizeFn("COUNT", this.sequelizeCol("id")), "totalVisitors"],
                ],
                where: {
                    ...dateFilter,
                    department: { [this.sequelizeOp.ne]: null },
                    visitDuration: { [this.sequelizeOp.ne]: null },
                },
                group: ["department"],
                order: [[this.sequelizeFn("AVG", this.sequelizeCol("visitDuration")), "DESC"]],
                raw: true,
            });
            return result;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG (getAvgVisitDurationByDepartment): ", err);
            throw err;
        }
    };

    // ─── RECENT VISITORS (latest 10) ──────────────────────────────────────
    getRecentVisitors = async (limit = 10) => {
        try {
            const result = await this.visitorRequestsTable.findAll({
                attributes: [
                    "id",
                    "firstName",
                    "lastName",
                    "phoneNo",
                    "department",
                    "personToMeet",
                    "visitPurpose",
                    "status",
                    "visitorType",
                    "visitType",
                    "createdAt",
                ],
                include: [
                    {
                        model: this.officesTable,
                        attributes: ["id", "name"],
                    },
                ],
                order: [["createdAt", "DESC"]],
                limit,
                raw: true,
            });
            return result;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG (getRecentVisitors): ", err);
            throw err;
        }
    };

    // ─── TOP PERSONS TO MEET ──────────────────────────────────────────────
    getTopPersonsToMeet = async (startDate, endDate, limit = 10) => {
        try {
            const dateFilter = {};
            if (startDate && endDate) {
                dateFilter.createdAt = { [this.sequelizeOp.between]: [startDate, endDate] };
            }

            const result = await this.visitorRequestsTable.findAll({
                attributes: [
                    "personToMeet",
                    [this.sequelizeFn("COUNT", this.sequelizeCol("id")), "visitorCount"],
                ],
                where: { ...dateFilter, personToMeet: { [this.sequelizeOp.ne]: null } },
                group: ["personToMeet"],
                order: [[this.sequelizeFn("COUNT", this.sequelizeCol("id")), "DESC"]],
                limit,
                raw: true,
            });
            return result;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG (getTopPersonsToMeet): ", err);
            throw err;
        }
    };

    // ─── GUEST HOUSE UTILIZATION ──────────────────────────────────────────
    getGuestHouseUtilization = async (startDate, endDate) => {
        try {
            const dateFilter = {};
            if (startDate && endDate) {
                dateFilter.createdAt = { [this.sequelizeOp.between]: [startDate, endDate] };
            }

            const result = await this.visitorRequestsTable.findAll({
                attributes: [
                    "guestHouseId",
                    [this.sequelizeFn("COUNT", this.sequelizeCol("visitorRequests.id")), "bookingCount"],
                ],
                where: {
                    ...dateFilter,
                    guestHouseId: { [this.sequelizeOp.ne]: null },
                    isGuestHouseProvided: true,
                },
                include: [
                    {
                        model: this.guestHousesTable,
                        attributes: ["name", "address"],
                    },
                ],
                group: ["visitorRequests.guestHouseId", "guestHouse.id"],
                order: [[this.sequelizeFn("COUNT", this.sequelizeCol("visitorRequests.id")), "DESC"]],
                raw: true,
            });
            return result;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG (getGuestHouseUtilization): ", err);
            throw err;
        }
    };

    // ─── DAY-OF-WEEK DISTRIBUTION ─────────────────────────────────────────
    getDayOfWeekDistribution = async (startDate, endDate) => {
        try {
            const dateFilter = {};
            if (startDate && endDate) {
                dateFilter.createdAt = { [this.sequelizeOp.between]: [startDate, endDate] };
            }

            const result = await this.visitorRequestsTable.findAll({
                attributes: [
                    [this.sequelizeFn("TO_CHAR", this.sequelizeCol("createdAt"), "Day"), "dayName"],
                    [this.sequelizeFn("EXTRACT", this.sequelize.literal('DOW FROM "createdAt"')), "dayIndex"],
                    [this.sequelizeFn("COUNT", this.sequelizeCol("id")), "count"],
                ],
                where: dateFilter,
                group: [
                    this.sequelizeFn("TO_CHAR", this.sequelizeCol("createdAt"), "Day"),
                    this.sequelizeFn("EXTRACT", this.sequelize.literal('DOW FROM "createdAt"')),
                ],
                order: [[this.sequelizeFn("EXTRACT", this.sequelize.literal('DOW FROM "createdAt"')), "ASC"]],
                raw: true,
            });
            return result;
        } catch (err) {
            this.centralLogger.error("REPO DEBUG (getDayOfWeekDistribution): ", err);
            throw err;
        }
    };
};
