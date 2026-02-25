const express = require("express");
const app = express.Router();
const authRoutes = require("./auth");
const visitorRoutes = require("./visitor");
const adminRoutes = require("./admin");
const dashboardRoutes = require("./dashboard");

app.use("/auth", authRoutes);
app.use("/visitor", visitorRoutes);
app.use("/admin", adminRoutes);
app.use("/dashboard", dashboardRoutes);

module.exports = app;