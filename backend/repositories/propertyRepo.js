const path = require('path');

const { readJson, writeJson } = require('../services/fileDb');

const propertyConfigs = {
  warehouses: {
    filePath: path.join(__dirname, '..', 'data', 'warehouses.json'),
    prefix: 'WH',
    schema: normalizeWarehouseLikeProperty,
  },
  's-warehouses': {
    filePath: path.join(__dirname, '..', 'data', 's-warehouses.json'),
    prefix: 'SWH',
    schema: normalizeWarehouseLikeProperty,
  },
  pavilions: {
    filePath: path.join(__dirname, '..', 'data', 'pavilions.json'),
    prefix: 'PA',
    schema: normalizeWarehouseLikeProperty,
  },
  parking: {
    filePath: path.join(__dirname, '..', 'data', 'parking.json'),
    prefix: 'PS',
    schema: normalizeParkingProperty,
  },
};

async function getPropertiesByType(type) {
  const config = propertyConfigs[type];

  if (!config) {
    throw new Error('Unknown property type');
  }

  const properties = await readJson(config.filePath);
  const normalizedProperties = normalizeProperties(properties, config.prefix, config.schema);

  if (JSON.stringify(properties) !== JSON.stringify(normalizedProperties)) {
    await writeJson(config.filePath, normalizedProperties);
  }

  return normalizedProperties;
}

async function syncProperties() {
  const propertyTypes = Object.keys(propertyConfigs);

  for (const type of propertyTypes) {
    await getPropertiesByType(type);
  }
}

function normalizeProperties(items, prefix, schemaNormalizer) {
  return dedupeById(items)
    .map(schemaNormalizer)
    .sort(compareByPrefix(prefix))
    .map((item, index) => ({
      ...item,
      id: `${prefix}${String(index + 1).padStart(2, '0')}`,
    }));
}

function normalizeWarehouseLikeProperty(property) {
  return {
    id: String(property.id || '').trim(),
    rentedBy: String(property.rentedBy || '').trim(),
    priceWithVAT: parseNullableNumber(property.priceWithVAT),
    waterFee: parseNullableNumber(property.waterFee),
    hygieneFee: parseNullableNumber(property.hygieneFee),
    indexation: parseNullableNumber(property.indexation),
    startDate: property.startDate || null,
    endDate: property.endDate || null,
    paymentDate: property.paymentDate ?? null,
  };
}

function normalizeParkingProperty(property) {
  return {
    id: String(property.id || '').trim(),
    type: String(property.type || '').trim(),
    priceWithVAT: parseNullableNumber(property.priceWithVAT),
    hygieneFee: parseNullableNumber(property.hygieneFee),
    indexation: parseNullableNumber(property.indexation),
    startDate: property.startDate || null,
    endDate: property.endDate || null,
    rentedBy: String(property.rentedBy || '').trim(),
    cycle: property.cycle ?? null,
    service: String(property.service || '').trim(),
  };
}

function parseNullableNumber(value) {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  const parsedValue = Number(value);
  return Number.isNaN(parsedValue) ? null : parsedValue;
}

function dedupeById(items) {
  const seenIds = new Set();

  return items.filter((item) => {
    const itemId = String(item && item.id ? item.id : '').trim();

    if (!itemId || seenIds.has(itemId)) {
      return false;
    }

    seenIds.add(itemId);
    return true;
  });
}

function compareByPrefix(prefix) {
  return (left, right) =>
    numericIdValue(left.id, prefix) - numericIdValue(right.id, prefix);
}

function numericIdValue(id, prefix) {
  const parsedNumber = Number(String(id).replace(prefix, ''));
  return Number.isNaN(parsedNumber) ? Number.MAX_SAFE_INTEGER : parsedNumber;
}

module.exports = {
  getPropertiesByType,
  syncProperties,
};
