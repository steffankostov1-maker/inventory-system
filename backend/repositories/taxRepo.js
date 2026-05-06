const path = require('path');

const { readJson, writeJson } = require('../services/fileDb');

const taxesFilePath = path.join(__dirname, '..', 'data', 'taxes', 'taxes.json');

async function getAllTaxes() {
  return readJson(taxesFilePath);
}

async function createTax(taxaVoda, taxaHygiena, date) {
  const existing = await readJson(taxesFilePath);
  const nextNum = String(existing.length + 1).padStart(2, '0');
  const newTax = {
    id: `TAX${nextNum}`,
    date: date || new Date().toISOString(),
    taxaVoda: Number(taxaVoda),
    taxaHygiena: Number(taxaHygiena),
  };

  existing.push(newTax);
  await writeJson(taxesFilePath, existing);
  return newTax;
}

module.exports = { getAllTaxes, createTax };
