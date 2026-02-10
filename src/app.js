const express = require("express");
const authRoutes = require("./routes/auth.routes");
const apiRoutes = require("./routes/api.routes");


const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRoutes);
app.use("/api", apiRoutes);
module.exports = app;
