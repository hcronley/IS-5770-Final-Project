const GearModel = require("../models/Gear");
const MemberModel = require("../models/Member");
const CheckoutModel = require("../models/Checkout");

// GET /
const index = async (req, res) => {
  const stats = {
    gear: await GearModel.count(),
    members: await MemberModel.count(),
    checkedOut: await CheckoutModel.countOpen(),
    overdue: await CheckoutModel.countOverdue(),
  };
  const dueNext = await CheckoutModel.getOpen();
  res.render("index", { title: "Dashboard", stats, dueNext, visitedGear: req.session.visitedGear || [] });
};

module.exports = { index };
