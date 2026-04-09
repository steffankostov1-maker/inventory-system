const fs = require('fs');
const path = require('path');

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

  return JSON.parse(normalizedContent);
}

async function writeJson(filePath, data) {
  await ensureJsonFile(filePath);
  await fs.promises.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

async function appendToJson(filePath, item) {
  const currentData = await readJson(filePath);

  if (!Array.isArray(currentData)) {
    throw new Error(`Expected JSON array in ${filePath}`);
  }

  currentData.push(item);
  await writeJson(filePath, currentData);

  return item;
}

module.exports = {
  readJson,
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
