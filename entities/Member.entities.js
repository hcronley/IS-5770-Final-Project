const { EntitySchema } = require("typeorm");
const MemberModel = require("../models/Member");

const Member = new EntitySchema({
  name: "Member",
  target: MemberModel,
  tableName: "members",
  columns: {
    id: {
      type: "int",
      primary: true,
      generated: "increment",
    },
    firstName: {
      type: "varchar",
      length: 50,
      name: "first_name",
    },
    lastName: {
      type: "varchar",
      length: 50,
      name: "last_name",
    },
    email: {
      type: "varchar",
      length: 100,
      unique: true,
    },
    joinedOn: {
      type: "date",
      name: "joined_on",
    },
  },
  relations: {
    checkouts: {
      type: "one-to-many",
      target: "Checkout",
      inverseSide: "member",
    },
  },
});

module.exports = Member;
