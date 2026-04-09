const { PREFIX_TO_TYPE } = require("../config/propertyTypes");

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getNumericWidth(ids, prefix) {
  const pattern = new RegExp(`^${escapeRegExp(prefix)}(\\d+)$`);
  const widths = ids
    .map((id) => {
      const match = id.match(pattern);
      return match ? match[1].length : 0;
    })
    .filter(Boolean);

  return Math.max(2, ...widths, 0);
}

function extractSequenceNumber(id, prefix) {
  const pattern = new RegExp(`^${escapeRegExp(prefix)}(\\d+)$`);
  const match = id.match(pattern);

  if (!match) {
    throw new Error(`Invalid property ID "${id}" for prefix "${prefix}".`);
  }

  return Number.parseInt(match[1], 10);
}

function getNextPropertyId(existingIds, prefix) {
  if (!PREFIX_TO_TYPE[prefix]) {
    throw new Error(`Unsupported property prefix "${prefix}".`);
  }

  const currentIds = Array.isArray(existingIds) ? existingIds : [];
  const width = getNumericWidth(currentIds, prefix);
  const nextNumber =
    currentIds.length === 0
      ? 1
      : Math.max(...currentIds.map((id) => extractSequenceNumber(id, prefix))) + 1;

  return `${prefix}${String(nextNumber).padStart(width, "0")}`;
}

function createPropertyRecord(existingRecords, prefix, extraFields = {}) {
  const nextId = getNextPropertyId(
    existingRecords.map((record) => record.id),
    prefix,
  );

  const typeConfig = PREFIX_TO_TYPE[prefix];
  const baseRecord = { id: nextId };

  if (typeConfig.key === "parkingSpot") {
    baseRecord.type = "";
  } else if (typeConfig.key !== "pavillion" && typeConfig.key !== "smallWarehouse") {
    baseRecord.type = typeConfig.key;
  }

  return {
    ...baseRecord,
    ...extraFields,
  };
}

module.exports = {
  createPropertyRecord,
  getNextPropertyId,
};
