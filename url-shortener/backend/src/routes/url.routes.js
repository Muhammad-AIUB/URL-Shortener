const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/auth.middleware");
const urlController = require("../controller/url.controller");

router.post("/", authMiddleware, urlController.createUrl);
router.get("/", authMiddleware, urlController.getDashboard);
router.get("/:code", urlController.redirectUrl);
router.delete("/:id", authMiddleware, urlController.deleteUrl);

module.exports = router;
