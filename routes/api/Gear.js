const express = require("express");
const GearApi = require("../../controllers/api/Gear");

const router = express.Router();

router.get("/", GearApi.getAll);
router.post("/", GearApi.create);
router.put("/:id", GearApi.replace);
router.delete("/:id", GearApi.remove);

module.exports = router;