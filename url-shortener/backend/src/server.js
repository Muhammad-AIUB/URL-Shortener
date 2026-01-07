const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth.routes");
const urlRoutes = require("./routes/url.routes");
const globalErrorHandler = require("./middlewares/error.middleware");

const app = express();

/**
 * 🔥🔥🔥 CRITICAL MIDDLEWARES 🔥🔥🔥
 */
app.use(cors());
app.use(express.json()); // ✅ THIS WAS MISSING OR MISPLACED
app.use(express.urlencoded({ extended: true }));

/**
 * Routes
 */
app.use("/", authRoutes);
app.use("/urls", urlRoutes);
app.use("/dashboard", urlRoutes);

/**
 * Public redirect route (must be AFTER other routes but BEFORE health check)
 */
const urlController = require("./controller/url.controller");
app.get("/:code", urlController.redirectUrl);

/**
 * Health check
 */
app.get("/", (_req, res) => {
  res.send("API running");
});

/**
 * Global Error Handler (must be after all routes)
 */
app.use(globalErrorHandler);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
