const express = require("express");
const Member = require("../controllers/Member");

const router = express.Router();

router.get("/", Member.index);
router.post("/", Member.create);
router.get("/:id", Member.show);

module.exports = router;
