const postgres = require("../app-data-source");
const { IsNull, Not, LessThan } = require("typeorm");
// Use the entity's name (not the entity file) so this model and its entity don't require each other
const checkoutRepo = postgres.getRepository("Checkout");

class Checkout {
    // TypeORM calls this with no arguments when it loads a row, so default to an empty object
    constructor({ id, checkedOutOn, dueOn, returnedOn = null, gear, member } = {}) {
        this.id = id;
        this.checkedOutOn = checkedOutOn;
        this.dueOn = dueOn;
        this.returnedOn = returnedOn;
        this.gear = gear;
        this.member = member;
    }

    // Date columns come back as "YYYY-MM-DD" strings, so build today in that same shape.
    // Uses local time (not toISOString, which is UTC and is "tomorrow" every evening in Utah).
    static today() {
        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        return `${now.getFullYear()}-${month}-${day}`;
    }

    get isOpen() {
        return !this.returnedOn;
    }

    get isOverdue() {
        return this.isOpen && this.dueOn < Checkout.today();
    }

    // Every checkout we show on a page needs its gear and member names
    static relations = { gear: true, member: true };

    // Open checkouts, soonest due date first. Pass extra conditions to narrow it down (one member, one gear item...)
    static async getOpen(where = {}) {
        return checkoutRepo.find({
            where: { ...where, returnedOn: IsNull() },
            relations: Checkout.relations,
            order: { dueOn: "ASC", id: "ASC" },
        });
    }

    static async getRecentlyReturned(amt = 5) {
        return checkoutRepo.find({
            where: { returnedOn: Not(IsNull()) },
            relations: Checkout.relations,
            order: { returnedOn: "DESC", id: "DESC" },
            take: amt,
        });
    }

    static async countOpen() {
        return checkoutRepo.countBy({ returnedOn: IsNull() });
    }

    static async countOverdue() {
        return checkoutRepo.countBy({ returnedOn: IsNull(), dueOn: LessThan(Checkout.today()) });
    }

    // Full history for one gear item, newest first
    static async getForGear(gearId) {
        return checkoutRepo.find({
            where: { gear: { id: gearId } },
            relations: Checkout.relations,
            order: { checkedOutOn: "DESC", id: "DESC" },
        });
    }

    // Splits a member's checkouts into what they have now and what they already brought back
    static async getForMember(memberId) {
        const current = await Checkout.getOpen({ member: { id: memberId } });
        const past = await checkoutRepo.find({
            where: { member: { id: memberId }, returnedOn: Not(IsNull()) },
            relations: Checkout.relations,
            order: { returnedOn: "DESC", id: "DESC" },
        });
        return { current, past };
    }

    static async isGearCheckedOut(gearId) {
        return checkoutRepo.existsBy({ gear: { id: gearId }, returnedOn: IsNull() });
    }

    // Returns a list of problems. An empty list means the checkout was saved.
    static async checkOut({ gearId, memberId, dueOn }) {
        const errors = [];
        gearId = Number(gearId);
        memberId = Number(memberId);

        if (!Number.isSafeInteger(gearId)) {
            errors.push("Choose the gear to check out.");
        } else if (await Checkout.isGearCheckedOut(gearId)) {
            errors.push("That gear is already checked out.");
        }
        if (!Number.isSafeInteger(memberId)) {
            errors.push("Choose a member.");
        }
        if (!dueOn) {
            errors.push("Pick a due date.");
        } else if (dueOn < Checkout.today()) {
            errors.push("The due date can't be in the past.");
        }

        if (errors.length) {
            return errors;
        }

        // { id } is all TypeORM needs to save the relation
        await checkoutRepo.save(new Checkout({
            checkedOutOn: Checkout.today(),
            dueOn,
            gear: { id: gearId },
            member: { id: memberId },
        }));
        return errors;
    }

    static async markReturned(id) {
        const checkout = await checkoutRepo.findOneBy({ id, returnedOn: IsNull() });
        if (!checkout) {
            return null;
        }
        checkout.returnedOn = Checkout.today();
        return checkoutRepo.save(checkout);
    }
}

module.exports = Checkout;
