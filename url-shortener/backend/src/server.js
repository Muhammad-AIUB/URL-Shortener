const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth.routes");
const urlRoutes = require("./routes/url.routes");
const globalErrorHandler = require("./middlewares/error.middleware");

const app = express();


app.use(cors());
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));


app.use("/", authRoutes);
app.use("/urls", urlRoutes);
app.use("/dashboard", urlRoutes);


const urlController = require("./controller/url.controller");
app.get("/:code", urlController.redirectUrl);


app.get("/", (_req, res) => {
  res.send("API running");
});


app.use(globalErrorHandler);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
