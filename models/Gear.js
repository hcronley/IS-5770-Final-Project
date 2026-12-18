const postgres = require("../app-data-source");
const Checkout = require("./Checkout");
const gearRepo = postgres.getRepository("Gear");

class Gear {
    // TypeORM calls this with no arguments when it loads a row, so default to an empty object
    constructor({ id, name, category, condition, dailyFee, description } = {}) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.condition = condition;
        this.dailyFee = dailyFee;
        this.description = description;
    }

    // The choices in the form's Condition dropdown
    static conditions = ["Excellent", "Good", "Fair", "Needs Repair"];

    // A gear item is available when none of its checkouts are still open
    static async markAvailability(gear) {
        const open = await Checkout.getOpen();
        const checkedOutIds = new Set(open.map(checkout => checkout.gear.id));
        gear.forEach(item => {
            item.isAvailable = !checkedOutIds.has(item.id);
        });
        return gear;
    }

    // Get all gear sorted by name, and filter by category if needed
    static async getGear(category = null) {
        const gear = await gearRepo.find({
            where: category ? { category } : {},
            order: { name: "ASC" },
        });
        return Gear.markAvailability(gear);
    }

    // Only the gear that can be checked out right now
    static async getAvailable() {
        const gear = await Gear.getGear();
        return gear.filter(item => item.isAvailable);
    }

    // Every category that's actually in the database, A to Z
    static async getCategories() {
        const gear = await gearRepo.find({ select: { category: true }, order: { category: "ASC" } });
        return [...new Set(gear.map(item => item.category))];
    }

    static async count() {
        return gearRepo.count();
    }

    static async findById(id) {
        const gear = await gearRepo.findOneBy({ id });
        if (!gear) {
            return null;
        }
        gear.isAvailable = !(await Checkout.isGearCheckedOut(id));
        return gear;
    }

    // Turns the form fields into a Gear. Returns the problems with them (empty list = all good).
    static fromForm(body, gear = new Gear()) {
        const errors = [];
        gear.name = (body.name || "").trim();
        gear.category = (body.category || "").trim();
        gear.condition = Gear.conditions.includes(body.condition) ? body.condition : "Good";
        gear.dailyFee = body.dailyFee === "" || body.dailyFee === undefined ? 0 : Number(body.dailyFee);
        gear.description = (body.description || "").trim() || null;

        if (!gear.name) {
            errors.push("Name is required.");
        }
        if (!gear.category) {
            errors.push("Category is required.");
        }
        if (!Number.isFinite(gear.dailyFee) || gear.dailyFee < 0) {
            errors.push("Daily fee must be 0 or more.");
        }
        return { gear, errors };
    }

    // Works for both new gear and edits: save() inserts when there's no id and updates when there is
    async save() {
        const saved = await gearRepo.save(this);
        this.id = saved.id;
        return this;
    }
}

module.exports = Gear;
