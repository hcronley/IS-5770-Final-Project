const express = require("express");
const Checkout = require("../controllers/Checkout");

const router = express.Router();

router.get("/", Checkout.index);

const requireLogin = (req, res, next) => {
    if (req.user) return next();
    res.redirect("/auth/google");
};

router.post("/", requireLogin, Checkout.create);
router.get("/new", requireLogin, Checkout.newForm);
router.post("/:id/return", Checkout.markReturned);

module.exports = router;
