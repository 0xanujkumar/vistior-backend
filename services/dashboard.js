module.exports = class DashboardService {
    constructor(sequelize, seqTransaction, Sequelize, error, centralLogger, generalConfig, dashboardRepo, dayjs) {
        this.sequelize = sequelize;
        this.seqTransaction = seqTransaction;
        this.Sequelize = Sequelize;
        this.error = error;
        this.centralLogger = centralLogger;
        this.generalConfig = generalConfig;
        this.dashboardRepo = dashboardRepo;
        this.dayjs = dayjs;
    }

    // ─── HELPER: parse date filters from query ────────────────────────────
    _parseDateRange = (query) => {
        // Normalize query keys (trim whitespace/tabs from keys)
        const normalizedQuery = {};
        Object.keys(query).forEach((key) => {
            normalizedQuery[key.trim()] = typeof query[key] === 'string' ? query[key].trim() : query[key];
        });
        const { startDate, endDate, period } = normalizedQuery;

        if (startDate && endDate) {
            return {
                start: this.dayjs(startDate).startOf("day").toDate(),
                end: this.dayjs(endDate).endOf("day").toDate(),
            };
        }

        // Predefined periods
        const now = this.dayjs();
        switch (period) {
            case "today":
                return { start: now.startOf("day").toDate(), end: now.endOf("day").toDate() };
            case "yesterday":
                return {
                    start: now.subtract(1, "day").startOf("day").toDate(),
                    end: now.subtract(1, "day").endOf("day").toDate(),
                };
            case "last7days":
                return { start: now.subtract(6, "day").startOf("day").toDate(), end: now.endOf("day").toDate() };
            case "last30days":
                return { start: now.subtract(29, "day").startOf("day").toDate(), end: now.endOf("day").toDate() };
            case "thisMonth":
                return { start: now.startOf("month").toDate(), end: now.endOf("month").toDate() };
            case "lastMonth":
                return {
                    start: now.subtract(1, "month").startOf("month").toDate(),
                    end: now.subtract(1, "month").endOf("month").toDate(),
                };
            case "thisYear":
                return { start: now.startOf("year").toDate(), end: now.endOf("year").toDate() };
            default:
                // Default: last 30 days
                return { start: now.subtract(29, "day").startOf("day").toDate(), end: now.endOf("day").toDate() };
        }
    };

    // ─── 1. COMPLETE DASHBOARD (all-in-one) ───────────────────────────────
    getDashboardData = async (query) => {
        try {
            const { start, end } = this._parseDateRange(query);
            const todayStart = this.dayjs().startOf("day").toDate();
            const todayEnd = this.dayjs().endOf("day").toDate();
            const last12MonthsStart = this.dayjs().subtract(11, "month").startOf("month").toDate();
            const last12MonthsEnd = this.dayjs().endOf("month").toDate();

            const [
                overviewStats,
                todayStats,
                dailyTrend,
                monthlyTrend,
                departmentWise,
                officeWise,
                visitorTypeDist,
                avgDuration,
                guestHouseUtil,
                dayOfWeekDist,
            ] = await Promise.all([
                this.dashboardRepo.getOverviewStats(start, end),
                this.dashboardRepo.getTodayStats(todayStart, todayEnd),
                this.dashboardRepo.getDailyVisitorTrend(start, end),
                this.dashboardRepo.getMonthlyVisitorTrend(last12MonthsStart, last12MonthsEnd),
                this.dashboardRepo.getDepartmentWiseCount(start, end),
                this.dashboardRepo.getOfficeWiseCount(start, end),
                this.dashboardRepo.getVisitorTypeDistribution(start, end),
                this.dashboardRepo.getAvgVisitDurationByDepartment(start, end),
                this.dashboardRepo.getGuestHouseUtilization(start, end),
                this.dashboardRepo.getDayOfWeekDistribution(start, end),
            ]);

            // ── Format Card Data ──────────────────────────────────────────
            const statusMap = {};
            overviewStats.statusCounts.forEach((s) => {
                statusMap[s.status] = parseInt(s.count);
            });

            const todayStatusMap = {};
            todayStats.todayStatusCounts.forEach((s) => {
                todayStatusMap[s.status] = parseInt(s.count);
            });

            const approvalRate =
                overviewStats.totalVisitors > 0
                    ? (((statusMap["APPROVED"] || 0) / overviewStats.totalVisitors) * 100).toFixed(1)
                    : 0;

            const rejectionRate =
                overviewStats.totalVisitors > 0
                    ? (((statusMap["REJECTED"] || 0) / overviewStats.totalVisitors) * 100).toFixed(1)
                    : 0;

            const cards = {
                totalVisitors: overviewStats.totalVisitors,
                pendingRequests: statusMap["PENDING"] || 0,
                approvedRequests: statusMap["APPROVED"] || 0,
                rejectedRequests: statusMap["REJECTED"] || 0,
                approvalRate: parseFloat(approvalRate),
                rejectionRate: parseFloat(rejectionRate),
                verifiedVisitors: overviewStats.verifiedCount,
                guestHouseAllocations: overviewStats.guestHouseCount,
                totalOffices: overviewStats.totalOffices,
                totalGuestHouses: overviewStats.totalGuestHouses,
                activeUsers: overviewStats.totalUsers,
                todaySummary: {
                    total: todayStats.todayTotal,
                    pending: todayStatusMap["PENDING"] || 0,
                    approved: todayStatusMap["APPROVED"] || 0,
                    rejected: todayStatusMap["REJECTED"] || 0,
                },
            };

            // ── Format Daily Trend (for line/bar chart) ───────────────────
            const dailyTrendFormatted = this._formatDailyTrend(dailyTrend, start, end);

            // ── Format Monthly Trend ──────────────────────────────────────
            const monthlyTrendFormatted = this._formatMonthlyTrend(monthlyTrend);

            // ── Format Department Data (bar chart) ────────────────────────
            const departmentData = departmentWise.map((d) => ({
                department: d.department,
                visitorCount: parseInt(d.count),
            }));

            // ── Format Office Data (bar chart) ────────────────────────────
            const officeData = officeWise.map((o) => ({
                officeId: o.officeId,
                officeName: o["office.name"],
                visitorCount: parseInt(o.count),
            }));

            // ── Format Visitor Type (pie chart) ───────────────────────────
            const visitorTypeData = visitorTypeDist.map((v) => ({
                type: v.category,
                count: parseInt(v.count),
            }));

            // ── Format Avg Duration (bar chart) ──────────────────────────
            const avgDurationData = avgDuration.map((a) => ({
                department: a.department,
                avgDurationDays: parseFloat(parseFloat(a.avgDuration).toFixed(1)),
                totalVisitors: parseInt(a.totalVisitors),
            }));

            // ── Format Guest House Utilization ────────────────────────────
            const guestHouseData = guestHouseUtil.map((g) => ({
                guestHouseId: g.guestHouseId,
                guestHouseName: g["guestHouse.name"],
                guestHouseAddress: g["guestHouse.address"],
                bookingCount: parseInt(g.bookingCount),
            }));

            // ── Format Day-of-Week Distribution (bar chart) ───────────────
            const dayOfWeekData = dayOfWeekDist.map((d) => ({
                day: d.dayName ? d.dayName.trim() : "",
                dayIndex: parseInt(d.dayIndex),
                count: parseInt(d.count),
            }));

            return {
                success: true,
                message: "Dashboard data fetched successfully",
                data: {
                    dateRange: {
                        from: this.dayjs(start).format("YYYY-MM-DD"),
                        to: this.dayjs(end).format("YYYY-MM-DD"),
                    },
                    cards,
                    graphs: {
                        dailyVisitorTrend: {
                            chartType: "line",
                            description: "Day-wise visitor count with status breakdown",
                            data: dailyTrendFormatted,
                        },
                        monthlyVisitorTrend: {
                            chartType: "bar",
                            description: "Month-wise visitor count (last 12 months)",
                            data: monthlyTrendFormatted,
                        },
                        departmentWiseVisitors: {
                            chartType: "horizontalBar",
                            description: "Number of visitors per department",
                            data: departmentData,
                        },
                        officeWiseVisitors: {
                            chartType: "bar",
                            description: "Number of visitors per office",
                            data: officeData,
                        },
                        visitorTypeDistribution: {
                            chartType: "doughnut",
                            description: "Internal vs External visitors",
                            data: visitorTypeData,
                        },
                        avgVisitDuration: {
                            chartType: "bar",
                            description: "Average visit duration (days) by department",
                            data: avgDurationData,
                        },
                        dayOfWeekDistribution: {
                            chartType: "bar",
                            description: "Visitor distribution by day of week",
                            data: dayOfWeekData,
                        },
                        guestHouseUtilization: {
                            chartType: "bar",
                            description: "Guest house booking frequency",
                            data: guestHouseData,
                        },
                    },

                },
            };
        } catch (err) {
            this.centralLogger.error(err);
            if (err instanceof this.error.ServiceError) {
                return err.getJSONError();
            }
            return this.error.unexpectedError.getJSONError();
        }
    };

    // ─── 2. CARDS ONLY ────────────────────────────────────────────────────
    getCardStats = async (query) => {
        try {
            const { start, end } = this._parseDateRange(query);
            const todayStart = this.dayjs().startOf("day").toDate();
            const todayEnd = this.dayjs().endOf("day").toDate();

            const [overviewStats, todayStats] = await Promise.all([
                this.dashboardRepo.getOverviewStats(start, end),
                this.dashboardRepo.getTodayStats(todayStart, todayEnd),
            ]);

            const statusMap = {};
            overviewStats.statusCounts.forEach((s) => {
                statusMap[s.status] = parseInt(s.count);
            });

            const todayStatusMap = {};
            todayStats.todayStatusCounts.forEach((s) => {
                todayStatusMap[s.status] = parseInt(s.count);
            });

            const approvalRate =
                overviewStats.totalVisitors > 0
                    ? (((statusMap["APPROVED"] || 0) / overviewStats.totalVisitors) * 100).toFixed(1)
                    : 0;

            return {
                success: true,
                message: "Card stats fetched successfully",
                data: {
                    dateRange: {
                        from: this.dayjs(start).format("YYYY-MM-DD"),
                        to: this.dayjs(end).format("YYYY-MM-DD"),
                    },
                    totalVisitors: overviewStats.totalVisitors,
                    pendingRequests: statusMap["PENDING"] || 0,
                    approvedRequests: statusMap["APPROVED"] || 0,
                    rejectedRequests: statusMap["REJECTED"] || 0,
                    approvalRate: parseFloat(approvalRate),
                    verifiedVisitors: overviewStats.verifiedCount,
                    guestHouseAllocations: overviewStats.guestHouseCount,
                    totalOffices: overviewStats.totalOffices,
                    totalGuestHouses: overviewStats.totalGuestHouses,
                    activeUsers: overviewStats.totalUsers,
                    todaySummary: {
                        total: todayStats.todayTotal,
                        pending: todayStatusMap["PENDING"] || 0,
                        approved: todayStatusMap["APPROVED"] || 0,
                        rejected: todayStatusMap["REJECTED"] || 0,
                    },
                },
            };
        } catch (err) {
            this.centralLogger.error(err);
            if (err instanceof this.error.ServiceError) {
                return err.getJSONError();
            }
            return this.error.unexpectedError.getJSONError();
        }
    };

    // ─── 3. GRAPH DATA ONLY ──────────────────────────────────────────────
    getGraphData = async (query) => {
        try {
            const { start, end } = this._parseDateRange(query);
            const last12MonthsStart = this.dayjs().subtract(11, "month").startOf("month").toDate();
            const last12MonthsEnd = this.dayjs().endOf("month").toDate();

            const [
                dailyTrend,
                monthlyTrend,
                departmentWise,
                officeWise,
                visitorTypeDist,
                avgDuration,
                dayOfWeekDist,
                guestHouseUtil,
            ] = await Promise.all([
                this.dashboardRepo.getDailyVisitorTrend(start, end),
                this.dashboardRepo.getMonthlyVisitorTrend(last12MonthsStart, last12MonthsEnd),
                this.dashboardRepo.getDepartmentWiseCount(start, end),
                this.dashboardRepo.getOfficeWiseCount(start, end),
                this.dashboardRepo.getVisitorTypeDistribution(start, end),
                this.dashboardRepo.getAvgVisitDurationByDepartment(start, end),
                this.dashboardRepo.getDayOfWeekDistribution(start, end),
                this.dashboardRepo.getGuestHouseUtilization(start, end),
            ]);

            return {
                success: true,
                message: "Graph data fetched successfully",
                data: {
                    dateRange: {
                        from: this.dayjs(start).format("YYYY-MM-DD"),
                        to: this.dayjs(end).format("YYYY-MM-DD"),
                    },
                    dailyVisitorTrend: {
                        chartType: "line",
                        data: this._formatDailyTrend(dailyTrend, start, end),
                    },
                    monthlyVisitorTrend: {
                        chartType: "bar",
                        data: this._formatMonthlyTrend(monthlyTrend),
                    },
                    departmentWiseVisitors: {
                        chartType: "horizontalBar",
                        data: departmentWise.map((d) => ({
                            department: d.department,
                            visitorCount: parseInt(d.count),
                        })),
                    },
                    officeWiseVisitors: {
                        chartType: "bar",
                        data: officeWise.map((o) => ({
                            officeId: o.officeId,
                            officeName: o["office.name"],
                            visitorCount: parseInt(o.count),
                        })),
                    },
                    visitorTypeDistribution: {
                        chartType: "doughnut",
                        data: visitorTypeDist.map((v) => ({
                            type: v.category,
                            count: parseInt(v.count),
                        })),
                    },
                    avgVisitDuration: {
                        chartType: "bar",
                        data: avgDuration.map((a) => ({
                            department: a.department,
                            avgDurationDays: parseFloat(parseFloat(a.avgDuration).toFixed(1)),
                            totalVisitors: parseInt(a.totalVisitors),
                        })),
                    },
                    dayOfWeekDistribution: {
                        chartType: "bar",
                        data: dayOfWeekDist.map((d) => ({
                            day: d.dayName ? d.dayName.trim() : "",
                            dayIndex: parseInt(d.dayIndex),
                            count: parseInt(d.count),
                        })),
                    },
                    guestHouseUtilization: {
                        chartType: "bar",
                        data: guestHouseUtil.map((g) => ({
                            guestHouseName: g["guestHouse.name"],
                            bookingCount: parseInt(g.bookingCount),
                        })),
                    },
                },
            };
        } catch (err) {
            this.centralLogger.error(err);
            if (err instanceof this.error.ServiceError) {
                return err.getJSONError();
            }
            return this.error.unexpectedError.getJSONError();
        }
    };

    // ─── HELPER: Format daily trend with filled gaps ──────────────────────
    _formatDailyTrend = (rawTrend, startDate, endDate) => {
        const dateMap = {};
        const start = this.dayjs(startDate);
        const end = this.dayjs(endDate);
        const diffDays = end.diff(start, "day");

        // Initialize all dates in range
        for (let i = 0; i <= diffDays; i++) {
            const dateStr = start.add(i, "day").format("YYYY-MM-DD");
            dateMap[dateStr] = { date: dateStr, total: 0, PENDING: 0, APPROVED: 0, REJECTED: 0 };
        }

        // Fill with actual data
        rawTrend.forEach((row) => {
            const dateStr = this.dayjs(row.date).format("YYYY-MM-DD");
            if (dateMap[dateStr]) {
                dateMap[dateStr][row.status] = parseInt(row.count);
                dateMap[dateStr].total += parseInt(row.count);
            }
        });

        return Object.values(dateMap);
    };

    // ─── HELPER: Format monthly trend ─────────────────────────────────────
    _formatMonthlyTrend = (rawTrend) => {
        const monthMap = {};

        rawTrend.forEach((row) => {
            if (!monthMap[row.month]) {
                monthMap[row.month] = { month: row.month, total: 0, PENDING: 0, APPROVED: 0, REJECTED: 0 };
            }
            monthMap[row.month][row.status] = parseInt(row.count);
            monthMap[row.month].total += parseInt(row.count);
        });

        return Object.values(monthMap);
    };
};
