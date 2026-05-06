const path = require('path');

const { readJson, writeJson } = require('../services/fileDb');

const propertyConfigs = {
  warehouses: {
    filePath: path.join(__dirname, '..', 'data', 'properties', 'warehouses.json'),
    prefix: 'WH',
    schema: normalizeProperty,
  },
  's-warehouses': {
    filePath: path.join(__dirname, '..', 'data', 'properties', 's-warehouses.json'),
    prefix: 'SWH',
    schema: normalizeProperty,
  },
  pavilions: {
    filePath: path.join(__dirname, '..', 'data', 'properties', 'pavilions.json'),
    prefix: 'PA',
    schema: normalizeProperty,
  },
  parking: {
    filePath: path.join(__dirname, '..', 'data', 'properties', 'parking.json'),
    prefix: 'PS',
    schema: normalizeProperty,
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

async function createProperty(type, payload) {
  const config = propertyConfigs[type];

  if (!config) {
    throw new Error('Unknown property type');
  }

  const existing = await readJson(config.filePath);
  const nextNum = existing.length + 1;
  const newItem = {
    id: `${config.prefix}${nextNum}`,
    startDate: payload.startDate || new Date().toISOString().split('T')[0],
    coordinates: {
      X: Number(payload.coordinates?.X) || 0,
      Y: Number(payload.coordinates?.Y) || 0,
    },
    busy: false,
    systemName: String(payload.systemName || '').trim(),
  };

  existing.push(newItem);
  await writeJson(config.filePath, existing);

  return newItem;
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
      id: `${prefix}${index + 1}`,
    }));
}

function normalizeProperty(property) {
  const normalizedSystemName = String(property.systemName || '').trim();

  return {
    id: String(property.id || '').trim(),
    startDate: property.startDate ?? null,
    coordinates: normalizeCoordinates(property.coordinates),
    busy: Boolean(property.busy),
    ...(normalizedSystemName ? { systemName: normalizedSystemName } : {}),
  };
}

function normalizeCoordinates(coordinates) {
  const normalizedX = Number(coordinates && coordinates.X);
  const normalizedY = Number(coordinates && coordinates.Y);

  return {
    X: Number.isFinite(normalizedX) ? normalizedX : 0,
    Y: Number.isFinite(normalizedY) ? normalizedY : 0,
  };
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
  createProperty,
  getPropertiesByType,
  syncProperties,
};
