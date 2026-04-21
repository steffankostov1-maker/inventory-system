const path = require('path');

const {
  appendToJson,
  generateNextId,
  readJson,
  writeJson,
} = require('../services/fileDb');

const companiesFilePath = path.join(__dirname, '..', 'data', 'companies.json');

async function getAllCompanies() {
  const companies = await readJson(companiesFilePath);
  const normalizedCompanies = normalizeCompanies(companies);

  await persistIfChanged(companies, normalizedCompanies);
  return normalizedCompanies;
}

async function createCompany(payload) {
  const companies = await getAllCompanies();
  const normalizedCandidate = normalizeCompany({
    ...payload,
    id: generateNextId('CO', companies),
  });

  if (isDuplicateCompany(normalizedCandidate, companies)) {
    throw new Error('Company already exists.');
  }

  await appendToJson(companiesFilePath, normalizedCandidate);
  return normalizedCandidate;
}

async function syncCompanies() {
  await getAllCompanies();
}

function normalizeCompanies(items) {
  return dedupeById(items)
    .map(normalizeCompany)
    .sort(compareByPrefix('CO'))
    .map((company, index) => ({
      ...company,
      id: `CO${String(index + 1).padStart(2, '0')}`,
    }));
}

function normalizeCompany(company) {
  return {
    id: String(company.id || '').trim(),
    companyName: String(company.companyName || '').trim(),
    EIK: company.EIK ?? null,
    representative: String(company.representative || '').trim(),
    pointOfContact: String(company.pointOfContact || '').trim(),
    telephoneNumber:
      company.telephoneNumber != null && String(company.telephoneNumber).trim() !== ''
        ? String(company.telephoneNumber).trim()
        : null,
    rentedProperties: Array.isArray(company.rentedProperties)
      ? [...new Set(company.rentedProperties.filter(Boolean))]
      : [],
    paymentType: String(company.paymentType || '').trim(),
  };
}

function isDuplicateCompany(candidate, companies) {
  return companies.some((company) => {
    const sameName =
      candidate.companyName &&
      company.companyName.toLowerCase() === candidate.companyName.toLowerCase();
    const sameEik =
      candidate.EIK !== null &&
      company.EIK !== null &&
      String(company.EIK) === String(candidate.EIK);

    return sameName || sameEik;
  });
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

async function persistIfChanged(originalItems, normalizedItems) {
  if (JSON.stringify(originalItems) !== JSON.stringify(normalizedItems)) {
    await writeJson(companiesFilePath, normalizedItems);
  }
}

module.exports = {
  createCompany,
  getAllCompanies,
  syncCompanies,
};
