const fs = require('fs');
const path = require('path');

const logger = require('../utils/logger');

async function ensureJsonFile(filePath) {
  const directoryPath = path.dirname(filePath);
  await fs.promises.mkdir(directoryPath, { recursive: true });

  try {
    await fs.promises.access(filePath, fs.constants.F_OK);
  } catch (error) {
    await fs.promises.writeFile(filePath, '[]\n', 'utf8');
  }
}

async function readJson(filePath) {
  await ensureJsonFile(filePath);
  const fileContent = await fs.promises.readFile(filePath, 'utf8');
  const normalizedContent = fileContent.replace(/^\uFEFF/, '');

  if (!normalizedContent.trim()) {
    return [];
  }

  try {
    return JSON.parse(normalizedContent);
  } catch (error) {
    logger.error('[ERROR]', `Invalid JSON repaired for ${filePath}`);
    await fs.promises.writeFile(filePath, '[]\n', 'utf8');
    return [];
  }
}

async function safeArrayRead(filePath) {
  const currentData = await readJson(filePath);

  if (Array.isArray(currentData)) {
    return currentData;
  }

  if (currentData === null || currentData === undefined) {
    await writeJson(filePath, []);
    return [];
  }

  const repairedData = [currentData];
  await writeJson(filePath, repairedData);
  logger.warn('[ERROR]', `Non-array JSON repaired for ${filePath}`);
  return repairedData;
}

async function writeJson(filePath, data) {
  await ensureJsonFile(filePath);
  await fs.promises.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

async function appendToJson(filePath, item) {
  const currentData = await safeArrayRead(filePath);

  currentData.push(item);
  await writeJson(filePath, currentData);

  return item;
}

module.exports = {
  readJson,
  safeArrayRead,
  writeJson,
  appendToJson,
  generateNextId,
};

function generateNextId(prefix, existingItems) {
  const maxNumber = existingItems.reduce((currentMax, item) => {
    const itemId = String(item && item.id ? item.id : '');

    if (!itemId.startsWith(prefix)) {
      return currentMax;
    }

    const parsedNumber = Number(itemId.slice(prefix.length));
    return Number.isNaN(parsedNumber) ? currentMax : Math.max(currentMax, parsedNumber);
  }, 0);

  return `${prefix}${String(maxNumber + 1).padStart(2, '0')}`;
}
