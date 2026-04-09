const COMPANY_DEFAULTS = {
  companyName: "",
  EIK: null,
  representative: "",
  pointOfContact: "",
  telephoneNumber: null,
  rentedProperties: [],
  paymentType: "",
};

function createCompanyRecord(overrides = {}) {
  return {
    ...COMPANY_DEFAULTS,
    ...overrides,
    rentedProperties: Array.isArray(overrides.rentedProperties)
      ? overrides.rentedProperties
      : [...COMPANY_DEFAULTS.rentedProperties],
  };
}

module.exports = {
  COMPANY_DEFAULTS,
  createCompanyRecord,
};
