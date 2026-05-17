const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");

import authMiddleware, { adminMiddleware } from "../middlewares/auth";


router.get("/", authMiddleware, adminMiddleware, userController.getAllUser);
router.delete("/:id", authMiddleware, adminMiddleware, userController.deleteUserById);
router.put("/:id", authMiddleware, adminMiddleware, userController.updateUser);
router.put("/:id/admin", authMiddleware, adminMiddleware, userController.updateUserByAdmin);


router.get("/:id", authMiddleware, userController.getUserByID);

module.exports = router;

export {};