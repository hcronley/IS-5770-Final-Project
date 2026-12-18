const postgres = require("../app-data-source");
const Checkout = require("./Checkout");
const memberRepo = postgres.getRepository("Member");

class Member {
    // TypeORM calls this with no arguments when it loads a row, so default to an empty object
    constructor({ id, firstName, lastName, email, joinedOn } = {}) {
        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.joinedOn = joinedOn;
    }

    getFullName() {
        return `${this.firstName} ${this.lastName}`;
    }

    // Every member sorted by last name, with how many items each one has out right now
    static async getMembers() {
        const members = await memberRepo.find({ order: { lastName: "ASC", firstName: "ASC" } });
        const open = await Checkout.getOpen();
        members.forEach(member => {
            member.outNow = open.filter(checkout => checkout.member.id === member.id).length;
        });
        return members;
    }

    static async count() {
        return memberRepo.count();
    }

    static async findById(id) {
        return memberRepo.findOneBy({ id });
    }

    // Saves a new member who joins today. Returns { member, errors } (empty errors = saved).
    static async create({ firstName, lastName, email }) {
        const member = new Member({
            firstName: (firstName || "").trim(),
            lastName: (lastName || "").trim(),
            email: (email || "").trim().toLowerCase(),
            joinedOn: Checkout.today(),
        });

        const errors = [];
        if (!member.firstName || !member.lastName) {
            errors.push("First and last name are required.");
        }
        if (!member.email) {
            errors.push("Email is required.");
        } else if (await memberRepo.existsBy({ email: member.email })) {
            errors.push(`${member.email} already belongs to a member.`);
        }

        if (!errors.length) {
            const saved = await memberRepo.save(member);
            member.id = saved.id;
        }
        return { member, errors };
    }
}

module.exports = Member;
