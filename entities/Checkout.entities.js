const { EntitySchema } = require("typeorm");
const CheckoutModel = require("../models/Checkout");

const Checkout = new EntitySchema({
  name: "Checkout",
  target: CheckoutModel,
  tableName: "checkouts",
  columns: {
    id: {
      type: "int",
      primary: true,
      generated: "increment",
    },
    checkedOutOn: {
      type: "date",
      name: "checked_out_on",
    },
    dueOn: {
      type: "date",
      name: "due_on",
    },
    // Empty until the gear comes back
    returnedOn: {
      type: "date",
      nullable: true,
      name: "returned_on",
    },
  },
  relations: {
    gear: {
      type: "many-to-one",
      target: "Gear",
      inverseSide: "checkouts",
      joinColumn: { name: "gear_id" },
    },
    member: {
      type: "many-to-one",
      target: "Member",
      inverseSide: "checkouts",
      joinColumn: { name: "member_id" },
    },
  },
});

module.exports = Checkout;
