const express = require("express");
const Gear = require("../controllers/Gear");

const router = express.Router();

router.get("/", Gear.index);
router.post("/", Gear.create);
// /new has to come before /:id or Express would treat "new" as an id
router.get("/new", Gear.newForm);
router.get("/:id", Gear.show);
router.get("/:id/edit", Gear.edit);
router.post("/:id/edit", Gear.update);

module.exports = router;
