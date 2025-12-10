const express = require("express");
const app = express.Router();
const authRoutes = require("./auth");
const visitorRoutes = require("./visitor");

app.use("/auth", authRoutes);
app.use("/visitor", visitorRoutes);

module.exports = app;