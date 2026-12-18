const express = require("express");
const Checkout = require("../controllers/Checkout");

const router = express.Router();

router.get("/", Checkout.index);
router.post("/", Checkout.create);
router.get("/new", Checkout.newForm);
router.post("/:id/return", Checkout.markReturned);

module.exports = router;
