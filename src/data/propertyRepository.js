const warehouses = require("../../backend/data/warehouses.json");
const smallWarehouses = require("../../backend/data/s-warehouses.json");
const pavillions = require("../../backend/data/pavilions.json");
const parkingSpots = require("../../backend/data/parking.json");
const companies = require("../../backend/data/companies.json");
const { PROPERTY_TYPES } = require("../config/propertyTypes");
const { createCompanyRecord } = require("../lib/company");
const { createPropertyRecord, getNextPropertyId } = require("../lib/propertyId");

const propertyCollections = {
  [PROPERTY_TYPES.warehouse.key]: warehouses,
  [PROPERTY_TYPES.smallWarehouse.key]: smallWarehouses,
  [PROPERTY_TYPES.pavillion.key]: pavillions,
  [PROPERTY_TYPES.parkingSpot.key]: parkingSpots,
};

const propertyDefaults = {
  [PROPERTY_TYPES.smallWarehouse.key]: {
    rentedBy: "",
    priceWithVAT: null,
    waterFee: null,
    hygieneFee: null,
    indexation: null,
    startDate: null,
    endDate: null,
    paymentDate: null,
  },
  [PROPERTY_TYPES.pavillion.key]: {
    rentedBy: "",
    priceWithVAT: null,
    waterFee: null,
    hygieneFee: null,
    indexation: null,
    startDate: null,
    endDate: null,
    paymentDate: null,
  },
  [PROPERTY_TYPES.parkingSpot.key]: {
    type: "",
    priceWithVAT: null,
    hygieneFee: null,
    indexation: null,
    startDate: null,
    endDate: null,
    rentedBy: "",
    cycle: null,
    service: "",
  },
};

const companyRecords = companies.map((company) => createCompanyRecord(company));

function getPropertiesByType(typeKey) {
  const properties = propertyCollections[typeKey];

  if (!properties) {
    throw new Error(`Unknown property type "${typeKey}".`);
  }

  return properties;
}

function getAllProperties() {
  return Object.values(propertyCollections).flat();
}

function getNextIdByType(typeKey) {
  const typeConfig = Object.values(PROPERTY_TYPES).find((propertyType) => propertyType.key === typeKey);

  if (!typeConfig) {
    throw new Error(`Unknown property type "${typeKey}".`);
  }

  return getNextPropertyId(
    getPropertiesByType(typeKey).map((property) => property.id),
    typeConfig.prefix,
  );
}

function addProperty(typeKey, extraFields = {}) {
  const typeConfig = Object.values(PROPERTY_TYPES).find((propertyType) => propertyType.key === typeKey);

  if (!typeConfig) {
    throw new Error(`Unknown property type "${typeKey}".`);
  }

  const properties = getPropertiesByType(typeKey);
  const defaults = propertyDefaults[typeKey] || {};
  const record = createPropertyRecord(properties, typeConfig.prefix, {
    ...defaults,
    ...extraFields,
  });
  properties.push(record);
  return record;
}

function getCompanies() {
  return companyRecords;
}

function addCompany(extraFields = {}) {
  const company = createCompanyRecord(extraFields);
  companyRecords.push(company);
  return company;
}

module.exports = {
  addCompany,
  addProperty,
  companies: companyRecords,
  getAllProperties,
  getCompanies,
  getNextIdByType,
  getPropertiesByType,
  propertyCollections,
};
