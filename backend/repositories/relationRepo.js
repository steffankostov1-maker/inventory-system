const fs = require('fs');
const path = require('path');

const { appendToJson, readJson, writeJson } = require('../services/fileDb');
const {
  generateNextRelationId,
  getAllRelationIds,
  relationsDataPath,
} = require('../src/utils/idGenerator');

const legacyRelationsFilePath = path.join(__dirname, '..', 'data', 'relations.json');
const legacyParkingRelationsFilePath = path.join(relationsDataPath, 'parking-relations.json');
const legacyPavilionRelationsFilePath = path.join(relationsDataPath, 'pavilion-relations.json');

const relationTypeConfigs = {
  parking: {
    filePath: path.join(relationsDataPath, 'parkingRelations.json'),
    labels: ['parking', 'паркинг'],
  },
  pavilion: {
    filePath: path.join(relationsDataPath, 'pavilionRelations.json'),
    labels: ['pavilion', 'pavillion', 'павилион'],
  },
  's-warehouse': {
    filePath: path.join(relationsDataPath, 's-warehouse-relations.json'),
    labels: ['s-warehouse', 'swh', 'с-склад', 'съ-склад', 'с-_-склад'],
  },
  warehouse: {
    filePath: path.join(relationsDataPath, 'warehouse-relations.json'),
    labels: ['warehouse', 'склад', 'енд-склад'],
  },
};

async function getAllRelations() {
  const relationBuckets = await readRelationBuckets();
  return flattenBuckets(relationBuckets);
}

async function getParkingRelations() {
  const relationBuckets = await readRelationBuckets();
  return relationBuckets.parking;
}

async function getPavilionRelations() {
  const relationBuckets = await readRelationBuckets();
  return relationBuckets.pavilion;
}

async function createRelation(payload) {
  return createRelationByType(payload, payload.contractType);
}

async function createParkingRelation(payload) {
  return createRelationByType(
    {
      ...payload,
      mainContractType: payload.mainContractType || 'Паркинг',
      contractType: payload.contractType || 'Паркинг',
    },
    'parking',
  );
}

async function createPavilionRelation(payload) {
  return createRelationByType(payload, 'pavilion');
}

async function createRelationByType(payload, relationTypeInput) {
  console.log('ENTER createRelationByType');
  const relationBuckets = await readRelationBuckets();
    console.log('AFTER readRelationBuckets');
  const allRelations = flattenBuckets(relationBuckets);
  const relationTypeKey = resolveRelationTypeKey(relationTypeInput);

  if (!relationTypeKey) {
    throw new Error('Unknown relation type.');
  }

  const nextId = await generateNextRelationId();
  const normalizedCandidate = buildRelationByType(relationTypeKey, payload, nextId);
  const relationToSave = normalizedCandidate;

  if (isDuplicateRelation(relationToSave, allRelations, relationTypeKey)) {
    throw new Error('Relation already exists.');
  }

  await assertNoDuplicateIds();
  if (relationTypeKey === 'pavilion') {
    console.log('4 FINAL SAVE OBJECT', relationToSave);
    console.log('FINAL PAVILION BEFORE SAVE', relationToSave);
  }
  await appendToJson(relationTypeConfigs[relationTypeKey].filePath, relationToSave);

  return relationToSave;
}

async function syncRelations() {
  const relationBuckets = await migrateLegacyRelationsIfNeeded();
  const normalizedBuckets = normalizeRelationBuckets(relationBuckets);
  await writeRelationBuckets(normalizedBuckets);
  await removeLegacyFiles();
}

async function migrateLegacyRelationsIfNeeded() {
  await fs.promises.mkdir(relationsDataPath, { recursive: true });

  const bucketedRelations = createEmptyBuckets();

  for (const [typeKey, config] of Object.entries(relationTypeConfigs)) {
    const currentRelations = await readJson(config.filePath);
    bucketedRelations[typeKey].push(...currentRelations);
  }

  const legacyParkingRelations = await readLegacyFile(legacyParkingRelationsFilePath);
  const legacyPavilionRelations = await readLegacyFile(legacyPavilionRelationsFilePath);
  const legacyRelations = await readLegacyFile(legacyRelationsFilePath);

  bucketedRelations.parking.push(...legacyParkingRelations);
  bucketedRelations.pavilion.push(...legacyPavilionRelations);

  for (const relation of legacyRelations) {
    const relationTypeKey = resolveRelationTypeKey(relation.contractType);

    if (!relationTypeKey) {
      continue;
    }

    bucketedRelations[relationTypeKey].push(relation);
  }

  return bucketedRelations;
}

async function readLegacyFile(filePath) {
  try {
    const fileContent = await fs.promises.readFile(filePath, 'utf8');
    const normalizedContent = fileContent.replace(/^\uFEFF/, '');

    if (!normalizedContent.trim()) {
      return [];
    }

    const parsedContent = JSON.parse(normalizedContent);
    return Array.isArray(parsedContent) ? parsedContent : [];
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }

    throw error;
  }
}

async function readRelationBuckets() {
  const bucketEntries = await Promise.all(
    Object.entries(relationTypeConfigs).map(async ([typeKey, config]) => {
      const relations = await readJson(config.filePath);
      return [typeKey, relations];
    }),
  );

  return Object.fromEntries(bucketEntries);
}

function normalizeRelationBuckets(buckets) {
const normalizedItems = Object.entries(buckets)
  .flatMap(([typeKey, relations]) =>
    relations.map((relation) => {
      if (typeKey === 'pavilion') {
        console.log('5 BEFORE BUCKET NORMALIZE', relation);
      }

      const normalized = normalizeRelationByType(typeKey, relation);

      if (typeKey === 'pavilion') {
        console.log('6 AFTER BUCKET NORMALIZE', normalized);
      }

      return {
        ...normalized,
        __typeKey: typeKey,
      };
    }),
  )
    .sort(compareById);

  const uniqueRelations = dedupeById(normalizedItems);
  const resequencedRelations = uniqueRelations.map((relation, index) => ({
    ...relation,
    id: `RE${String(index + 1).padStart(2, '0')}`,
  }));

  const normalizedBuckets = createEmptyBuckets();

  for (const relation of resequencedRelations) {
    normalizedBuckets[relation.__typeKey].push(stripInternalFields(relation));
  }

  return normalizedBuckets;
}

async function writeRelationBuckets(buckets) {
  await Promise.all(
    Object.entries(relationTypeConfigs).map(([typeKey, config]) => {
      if (typeKey === 'pavilion') {
        console.log('7 FINAL WRITE TO FILE', buckets[typeKey]);
      }

      return writeJson(config.filePath, buckets[typeKey] || []);
    }),
  );
}

async function removeLegacyFiles() {
  const filesToRemove = [
    legacyRelationsFilePath,
    legacyParkingRelationsFilePath,
    legacyPavilionRelationsFilePath,
  ];

  for (const filePath of filesToRemove) {
    try {
      await fs.promises.unlink(filePath);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    }
  }
}

function buildRelationByType(typeKey, payload, id) {
  console.log('2 BUILDER INPUT', payload);

  if (typeKey === 'parking') {
    return normalizeParkingRelation({
      id,
      tenantId: payload.tenantId,
      mainContractType: payload.mainContractType || 'Паркинг',
      parkingSpotId: payload.parkingSpotId,
      contractType: payload.contractType || 'Паркинг',
      isIndefinite: payload.isIndefinite,
      startDate: payload.startDate || '',
      endDate: payload.isIndefinite ? '' : payload.endDate || '',
      tariffWithVAT: payload.tariffWithVAT,
      tariffChangeDate: payload.tariffChangeDate || new Date().toISOString().split('T')[0],
      hygieneFeeVAT: payload.hygieneFeeVAT,
      hygieneFeeNoVAT: payload.hygieneFeeNoVAT,
      paymentCycleDays: payload.paymentCycleDays,
      indexation: normalizeIndexation(payload.indexation),
      tags: normalizeTagsArray(payload.tags),
      createDate: payload.createDate || new Date().toISOString().split('T')[0],
      lastIndexationUpdateDate: normalizeIsoDate(payload.lastIndexationUpdateDate),
    });
  }

  if (typeKey === 'pavilion') {
    const result = {
      ...payload,
      id,
    };
    console.log('2 BUILDER OUTPUT', result);
    return result;
  }

  return normalizeGenericRelation({
    id,
    tenantId: payload.tenantId,
    contractType: payload.contractType,
    isIndefinite: payload.isIndefinite,
    startDate: payload.startDate,
    endDate: payload.isIndefinite ? null : payload.endDate,
    tariffWithVAT: payload.tariffWithVAT,
    hygieneFeeVAT: payload.hygieneFeeVAT,
    tags: payload.tags,
    indexation: normalizeIndexation(payload.indexation),
    createDate: payload.createDate || new Date().toISOString().split('T')[0],
    lastIndexationUpdateDate: normalizeIsoDate(payload.lastIndexationUpdateDate),
  });
}

function normalizeRelationByType(typeKey, relation) {
  if (typeKey === 'parking') {
    return normalizeParkingRelation(relation);
  }

  if (typeKey === 'pavilion') {
    return normalizePavilionRelation(relation);
  }

  return normalizeGenericRelation(relation);
}

function normalizeGenericRelation(relation) {
  const tariffWithVAT = parseNullableNumber(relation.tariffWithVAT);
  const hygieneFeeVAT = parseNullableNumber(relation.hygieneFeeVAT);

  return {
    id: String(relation.id || '').trim(),
    tenantId: String(relation.tenantId || '').trim(),
    contractType: String(relation.contractType || '').trim(),
    isIndefinite: Boolean(relation.isIndefinite),
    startDate: relation.startDate || null,
    endDate: relation.isIndefinite ? null : relation.endDate || null,
    tariffWithVAT,
    tariffWithoutVAT: toNetValue(tariffWithVAT),
    hygieneFeeVAT,
    hygieneFeeNoVAT: toNetValue(hygieneFeeVAT),
    tags: normalizeTagsArray(relation.tags),
    indexation: normalizeIndexation(relation.indexation),
    createDate: relation.createDate || new Date().toISOString().split('T')[0],
    lastIndexationUpdateDate: normalizeIsoDate(relation.lastIndexationUpdateDate),
  };
}

function normalizeParkingRelation(relation) {
  const tariffWithVAT = parseNullableNumber(relation.tariffWithVAT) ?? 0;
  const hygieneFeeVAT = parseNullableNumber(relation.hygieneFeeVAT) ?? 0;
  const hygieneFeeNoVAT =
    parseNullableNumber(relation.hygieneFeeNoVAT) ?? Number((hygieneFeeVAT / 1.2).toFixed(2));
  const createDate = relation.createDate || new Date().toISOString().split('T')[0];
  const tariffChangeDate =
    normalizeIsoDate(relation.tariffChangeDate) || (tariffWithVAT !== null ? createDate : null);

  return {
    id: String(relation.id || '').trim(),
    tenantId: String(relation.tenantId || '').trim(),
    mainContractType: String(relation.mainContractType || 'Паркинг').trim(),
    parkingSpotId: String(relation.parkingSpotId || '').trim(),
    contractType: String(relation.contractType || 'Паркинг').trim(),
    isIndefinite: Boolean(relation.isIndefinite),
    startDate: relation.startDate || '',
    endDate: relation.isIndefinite ? '' : relation.endDate || '',
    tariffWithVAT,
    tariffWithoutVAT: Number((tariffWithVAT / 1.2).toFixed(2)),
    tariffChangeDate,
    hygieneFeeVAT,
    hygieneFeeNoVAT,
    paymentCycleDays: parseNullableNumber(relation.paymentCycleDays),
    indexation: normalizeIndexation(relation.indexation),
    tags: normalizeTagsArray(relation.tags),
    createDate,
    lastIndexationUpdateDate: normalizeIsoDate(relation.lastIndexationUpdateDate),
  };
}

function normalizePavilionRelation(relation) {
  console.log('3 BEFORE NORMALIZE', relation);
  const result = {
    ...relation,
    id: String(relation.id || '').trim(),
    tenantId: String(relation.tenantId || '').trim(),
    pavilionId: String(relation.pavilionId || '').trim(),
    mainContractType: relation.mainContractType,
    isIndefinite: Boolean(relation.isIndefinite),
    startDate: relation.startDate || '',
    endDate: relation.isIndefinite ? '' : relation.endDate || '',
    tariffVAT: parseNullableNumber(relation.tariffVAT ?? relation.tariffWithVAT),
    waterFeeVAT: parseNullableNumber(relation.waterFeeVAT),
    hygieneFeeVAT: parseNullableNumber(relation.hygieneFeeVAT),
    hygieneFeeNoVAT: parseNullableNumber(relation.hygieneFeeNoVAT),
    paymentDate: parseNullableNumber(relation.paymentDate),
    tags: normalizeTagsArray(relation.tags),
    indexation: normalizeIndexation(relation.indexation),
    createDate: relation.createDate || new Date().toISOString().split('T')[0],
    lastIndexationUpdateDate: normalizeIsoDate(relation.lastIndexationUpdateDate),
    tariffChangeDate: normalizeIsoDate(relation.tariffChangeDate),
  };
  console.log('3 AFTER NORMALIZE', result);
  return result;
}

function resolveRelationTypeKey(contractType) {
  const normalizedType = String(contractType || '').trim().toLowerCase();

  for (const [typeKey, config] of Object.entries(relationTypeConfigs)) {
    if (config.labels.includes(normalizedType)) {
      return typeKey;
    }
  }

  return null;
}

function isDuplicateRelation(candidate, relations, relationTypeKey) {
  if (relationTypeKey === 'parking') {
    return relations.some(
      (relation) =>
        relation.mainContractType === candidate.mainContractType &&
        relation.tenantId === candidate.tenantId &&
        relation.parkingSpotId === candidate.parkingSpotId &&
        relation.startDate === candidate.startDate &&
        relation.endDate === candidate.endDate &&
        relation.tariffWithVAT === candidate.tariffWithVAT,
    );
  }

  if (relationTypeKey === 'pavilion') {
    return relations.some(
      (relation) =>
        relation.mainContractType === candidate.mainContractType &&
        relation.pavilionId === candidate.pavilionId &&
        relation.tenantId === candidate.tenantId &&
        relation.startDate === candidate.startDate &&
        relation.endDate === candidate.endDate &&
        relation.tariffVAT === candidate.tariffVAT &&
        relation.waterFeeVAT === candidate.waterFeeVAT &&
        relation.paymentDate === candidate.paymentDate,
    );
  }

  return relations.some(
    (relation) =>
      relation.tenantId === candidate.tenantId &&
      relation.contractType === candidate.contractType &&
      relation.isIndefinite === candidate.isIndefinite &&
      relation.startDate === candidate.startDate &&
      relation.endDate === candidate.endDate &&
      relation.tariffWithVAT === candidate.tariffWithVAT &&
      relation.hygieneFeeVAT === candidate.hygieneFeeVAT &&
      JSON.stringify(relation.tags) === JSON.stringify(candidate.tags),
  );
}

function normalizeTagsArray(tags) {
  if (Array.isArray(tags)) {
    return [...new Set(tags.map((tag) => String(tag).trim()).filter(Boolean))];
  }

  if (typeof tags !== 'string' || tags.trim() === '') {
    return [];
  }

  return [...new Set(tags.split(',').map((tag) => tag.trim()).filter(Boolean))];
}

function normalizeIndexation(value) {
  if (Array.isArray(value)) {
    return null;
  }

  return parseNullableNumber(value);
}

function normalizeIsoDate(value) {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  return String(value);
}

function parseNullableNumber(value) {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  if (Array.isArray(value) || typeof value === 'object') {
    return null;
  }

  const parsedValue = Number(value);
  return Number.isNaN(parsedValue) ? null : parsedValue;
}

function toNetValue(valueWithVat) {
  if (valueWithVat === null) {
    return null;
  }

  return Number((valueWithVat / 1.2).toFixed(2));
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

function compareById(left, right) {
  const leftValue = Number(String(left.id).replace('RE', ''));
  const rightValue = Number(String(right.id).replace('RE', ''));

  return leftValue - rightValue;
}

function stripInternalFields(item) {
  const { __typeKey, ...rest } = item;
  return rest;
}

function createEmptyBuckets() {
  return {
    parking: [],
    pavilion: [],
    's-warehouse': [],
    warehouse: [],
  };
}

function flattenBuckets(buckets) {
  return Object.values(buckets).flat().sort(compareById);
}

async function assertNoDuplicateIds() {
  const ids = await getAllRelationIds();
  const seenIds = new Set();

  for (const id of ids) {
    if (seenIds.has(id)) {
      throw new Error('Duplicate relation IDs detected.');
    }

    seenIds.add(id);
  }
}

module.exports = {
  createParkingRelation,
  createPavilionRelation,
  createRelation,
  getAllRelations,
  getParkingRelations,
  getPavilionRelations,
  syncRelations,
};
