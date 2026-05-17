const express = require("express");
const router = express.Router();
const citizenController = require("../controllers/citizens.controller");

import { errorHandler } from "../error-handler";
import authMiddleware, { adminMiddleware, citizenOwnerMiddleware } from "../middlewares/auth";


router.get("/", authMiddleware, adminMiddleware, errorHandler(citizenController.getAllcitizen));
router.post("/", authMiddleware, adminMiddleware, errorHandler(citizenController.createCitizen));
router.delete("/:id", authMiddleware, adminMiddleware, errorHandler(citizenController.deleteCitizenById));


router.get("/:id", authMiddleware, citizenOwnerMiddleware, errorHandler(citizenController.getCitizenByID));
router.put("/:id", authMiddleware, citizenOwnerMiddleware, errorHandler(citizenController.updateCitizen));
router.get("/:id/demandes", authMiddleware, citizenOwnerMiddleware, errorHandler(citizenController.getDemandeByIdCitizen));
router.post("/:id/upload", authMiddleware, citizenOwnerMiddleware, citizenController.upload.single("avatar"), citizenController.uploadPhoto);

module.exports = router;

export {};