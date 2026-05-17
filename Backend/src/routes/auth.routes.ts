import { errorHandler } from "../error-handler";
import authMiddleware from "../middlewares/auth";

const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");

router.post("/register", errorHandler(authController.register));
router.post("/completeProfile",authMiddleware,errorHandler(authController.completeProfile));
router.post("/login", errorHandler(authController.login));
router.get("/me", [authMiddleware], errorHandler(authController.me));
router.put("/changePassword", [authMiddleware], errorHandler(authController.changePassword));


module.exports = router;
