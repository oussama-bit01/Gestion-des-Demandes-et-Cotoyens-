const express = require("express");
const router = express.Router();
const demandeController = require("../controllers/demande.controller");

router.get("/", demandeController.getAllDemandes);
router.get("/:id", demandeController.getDemandesById);
router.post("/", demandeController.createDemande);
router.put("/:id", demandeController.updateStatusBydemande);
router.delete("/:id", demandeController.deleteDemande);

module.exports = router;
export {};

