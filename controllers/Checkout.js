const GearModel = require("../models/Gear");
const MemberModel = require("../models/Member");
const CheckoutModel = require("../models/Checkout");

// The new-checkout form needs the dropdown choices every time it's shown
const renderForm = async (res, form, errors = []) => {
  const gear = await GearModel.getAvailable();
  const members = await MemberModel.getMembers();
  res.status(errors.length ? 400 : 200).render("Checkout/new", {
    title: "Check Out Gear",
    gear,
    members,
    form,
    errors,
  });
};

// GET /checkouts
const index = async (req, res) => {
  const open = await CheckoutModel.getOpen();
  const returned = await CheckoutModel.getRecentlyReturned(5);
  res.render("Checkout/index", { title: "Checkouts", open, returned });
};

// GET /checkouts/new   optional: ?gearId=4 or ?memberId=2 to preselect a dropdown
const newForm = async (req, res) => {
  await renderForm(res, { gearId: req.query.gearId, memberId: req.query.memberId, dueOn: "" });
};

// POST /checkouts   body: { gearId, memberId, dueOn }
const create = async (req, res) => {
  const errors = await CheckoutModel.checkOut(req.body);
  if (errors.length) {
    return renderForm(res, req.body, errors);
  }
  res.redirect("/checkouts");
};

// POST /checkouts/:id/return
const markReturned = async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isSafeInteger(id)) {
    await CheckoutModel.markReturned(id);
  }
  // Send them back to whichever page had the button
  res.redirect(req.get("Referrer") || "/checkouts");
};

module.exports = { index, newForm, create, markReturned };
