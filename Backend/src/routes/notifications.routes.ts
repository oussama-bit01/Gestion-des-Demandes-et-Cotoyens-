const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notifications.controller");
import authMiddleware from "../middlewares/auth";

router.post("/", authMiddleware, notificationController.createNotification);
router.get("/:id", authMiddleware, notificationController.getNotificationsByUser);
router.put("/:id/read", authMiddleware, notificationController.markAsRead);

module.exports = router;
export {};