const QRCode = require("qrcode");
const GearModel = require("../models/Gear");
const CheckoutModel = require("../models/Checkout");

// Postgres throws on an int column lookup like id = "abc", so check the id before querying
const findGear = async (req, res) => {
  const id = Number(req.params.id);
  const gear = Number.isSafeInteger(id) ? await GearModel.findById(id) : null;
  if (!gear) {
    res.status(404).render("404", { title: "Not Found", message: `Gear #${req.params.id} doesn't exist (or was removed).` });
  }
  return gear;
};

// Add and Edit share one form view. A new item has no id yet.
const renderForm = (res, gear, title, errors = []) => {
  res.status(errors.length ? 400 : 200).render("Gear/form", {
    title,
    gear,
    action: gear.id ? `/gear/${gear.id}/edit` : "/gear",
    conditions: GearModel.conditions,
    errors,
  });
};

// GET /gear   optional: ?category=Winter
const index = async (req, res) => {
  const category = req.query.category || null;
  const gear = await GearModel.getGear(category);
  const categories = await GearModel.getCategories();
  res.render("Gear/index", { title: "Gear Catalog", gear, categories, category });
};

// GET /gear/:id
const show = async (req, res) => {
  const gear = await findGear(req, res);
  if (!gear) {
    return;
  }
  if (!req.session.visitedGear) {
    req.session.visitedGear = [];
  }
  if (!req.session.visitedGear.some(item => item.id === gear.id)) {
    req.session.visitedGear.push({ id: gear.id, name: gear.name });
  }
  const history = await CheckoutModel.getForGear(gear.id);

  // Question 11: a printable QR tag that points back to this page
  const pageUrl = `${req.protocol}://${req.get("host")}/gear/${gear.id}`;
  const qrCode = await QRCode.toDataURL(pageUrl, { width: 180, margin: 1 });

  res.render("Gear/show", { title: gear.name, gear, history, qrCode, pageUrl });
};

// GET /gear/new
const newForm = (req, res) => {
  renderForm(res, new GearModel({ condition: "Good" }), "Add Gear");
};

// POST /gear
const create = async (req, res) => {
  const { gear, errors } = GearModel.fromForm(req.body);
  if (errors.length) {
    return renderForm(res, gear, "Add Gear", errors);
  }
  await gear.save();
  res.redirect(`/gear/${gear.id}`);
};

// GET /gear/:id/edit
const edit = async (req, res) => {
  const gear = await findGear(req, res);
  if (!gear) {
    return;
  }
  renderForm(res, gear, `Edit ${gear.name}`);
};

// POST /gear/:id/edit
const update = async (req, res) => {
  const existing = await findGear(req, res);
  if (!existing) {
    return;
  }
  // Keep the saved name for the title in case they blanked it out
  const title = `Edit ${existing.name}`;
  const { gear, errors } = GearModel.fromForm(req.body, existing);
  if (errors.length) {
    return renderForm(res, gear, title, errors);
  }
  await gear.save();
  res.redirect(`/gear/${gear.id}`);
};

module.exports = { index, show, newForm, create, edit, update };
