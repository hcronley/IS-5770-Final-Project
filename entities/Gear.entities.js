const { EntitySchema } = require("typeorm");
const GearModel = require("../models/Gear");

const Gear = new EntitySchema({
  name: "Gear",
  target: GearModel,
  tableName: "gear",
  columns: {
    id: {
      type: "int",
      primary: true,
      generated: "increment",
    },
    name: {
      type: "varchar",
      length: 100,
    },
    category: {
      type: "varchar",
      length: 50,
    },
    condition: {
      type: "varchar",
      length: 30,
      default: "Good",
    },
    dailyFee: {
      type: "float",
      default: 0,
      name: "daily_fee",
    },
    description: {
      type: "text",
      nullable: true,
    },
  },
  relations: {
    checkouts: {
      type: "one-to-many",
      target: "Checkout",
      inverseSide: "gear",
    },
  },
});

module.exports = Gear;
