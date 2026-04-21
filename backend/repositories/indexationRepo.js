const path = require('path');

const { appendToJson, generateNextId, readJson } = require('../services/fileDb');

const indexationsFilePath = path.join(
  __dirname,
  '..',
  'data',
  'indexations',
  'indexations.json',
);

async function getAllIndexations() {
  return readJson(indexationsFilePath);
}

async function createIndexation(value) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    throw new Error('Indexation value must be a valid number.');
  }

  const indexations = await getAllIndexations();
  const now = new Date().toISOString();
  const indexation = {
    id: generateNextId('IND', indexations),
    date: now,
    value: numericValue,
  };

  await appendToJson(indexationsFilePath, indexation);
  return indexation;
}

module.exports = {
  createIndexation,
  getAllIndexations,
};
