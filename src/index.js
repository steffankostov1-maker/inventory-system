const repository = require("./data/propertyRepository");
const { PROPERTY_TYPES } = require("./config/propertyTypes");

module.exports = {
  PROPERTY_TYPES,
  ...repository,
};
