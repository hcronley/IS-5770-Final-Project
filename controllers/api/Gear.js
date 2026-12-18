const GearModel = require("../../models/Gear");
const CheckoutModel = require("../../models/Checkout");
const postgres = require("../../app-data-source");
const gearRepo = postgres.getRepository("Gear");
const checkoutRepo = postgres.getRepository("Checkout");

// Returns the gear for :id, or sends a 404 and returns null
const findGear = async (req, res) => {
    const id = Number(req.params.id);
    const gear = Number.isSafeInteger(id) ? await gearRepo.findOneBy({ id }) : null;
    if (!gear) {
        res.status(404).json({ error: `Gear #${req.params.id} not found` });
    }
    return gear;
};

// GET /api/gear
const getAll = async (req, res) => {
    res.json(await GearModel.getGear());
};

// POST /api/gear
const create = async (req, res) => {
    const { gear, errors } = GearModel.fromForm(req.body);
    if (errors.length) {
        return res.status(400).json({ errors });
    }
    await gear.save();
    res.status(201).json(gear);
};

// PUT /api/gear/:id  (replaces every field; anything left out goes back to its default)
const replace = async (req, res) => {
    const existing = await findGear(req, res);
    if (!existing) return;
    const { gear, errors } = GearModel.fromForm(req.body, new GearModel({ id: existing.id }));
    if (errors.length) {
        return res.status(400).json({ errors });
    }
    await gear.save();
    res.json(gear);
};

// DELETE /api/gear/:id  (removes its checkout history first so Postgres allows the delete)
const remove = async (req, res) => {
    const gear = await findGear(req, res);
    if (!gear) return;
    const history = await CheckoutModel.getForGear(gear.id);
    await checkoutRepo.remove(history);
    await gearRepo.delete(gear.id);
    res.sendStatus(204);
};

module.exports = { getAll, create, replace, remove };