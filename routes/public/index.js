const express = require("express");
const app = express.Router();
const authRoutes = require("./auth");
const visitorRoutes = require("./visitor");
const adminRoutes = require("./admin");

app.use("/auth", authRoutes);
app.use("/visitor", visitorRoutes);
app.use("/admin", adminRoutes);

module.exports = app;