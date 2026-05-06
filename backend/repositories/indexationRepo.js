const path = require('path');

const { readJson, writeJson } = require('../services/fileDb');

const indexationsFilePath = path.join(
  __dirname,
  '..',
  'data',
  'taxes',
  'indexations.json',
);

async function getAllIndexations() {
  return readJson(indexationsFilePath);
}

async function createIndexation(value, scheduledDate) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    throw new Error('Indexation value must be a valid number.');
  }

  const existing = await readJson(indexationsFilePath);
  const nextNum = String(existing.length + 1).padStart(2, '0');
  const now = new Date().toISOString();

  const newIndexation = {
    id: `IND${nextNum}`,
    date: scheduledDate || now,
    value: numericValue,
  };

  existing.push(newIndexation);
  await writeJson(indexationsFilePath, existing);
  return newIndexation;
}

module.exports = {
  createIndexation,
  getAllIndexations,
};
