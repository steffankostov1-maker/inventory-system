const logger = require('../utils/logger');
const fs = require('fs');
const path = require('path');

const { appendToJson, readJson, safeArrayRead, writeJson } = require('../services/fileDb');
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
    targetField: 'parkingSpotId',
  },
  pavilion: {
    filePath: path.join(relationsDataPath, 'pavilionRelations.json'),
    labels: ['pavilion', 'pavillion', 'павилион'],
    targetField: 'pavilionId',
  },
  's-warehouse': {
    filePath: path.join(relationsDataPath, 's-warehouses-relations.json'),
    labels: ['s-warehouse', 'swh', 'с-склад', 'съ-склад', 'с-_-склад'],
    targetField: 'sWarehouseId',
  },
  warehouse: {
    filePath: path.join(relationsDataPath, 'warehouse-relations.json'),
    labels: ['warehouse', 'склад', 'енд-склад'],
    targetField: 'warehouseId',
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

async function getSWarehouseRelations() {
  const relationBuckets = await readRelationBuckets();
  return relationBuckets['s-warehouse'];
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

async function createSWarehouseRelation(payload) {
  return createRelationByType(payload, 's-warehouse');
}

async function createWarehouseRelation(payload) {
  return createRelationByType(payload, 'warehouse');
}

async function updateRelationContractCancellation(relationId, contractCancellation) {
  const relationBuckets = await readRelationBuckets();

  for (const [typeKey, relations] of Object.entries(relationBuckets)) {
    const relationIndex = relations.findIndex((relation) => relation.id === relationId);

    if (relationIndex === -1) {
      continue;
    }

    const currentRelation = relations[relationIndex];
    const updatedRelation = normalizeRelationByType(typeKey, {
      ...currentRelation,
      contractCancellation,
    });

    const nextRelations = [...relations];
    nextRelations[relationIndex] = updatedRelation;
    relationBuckets[typeKey] = nextRelations;

    await writeJson(relationTypeConfigs[typeKey].filePath, nextRelations);
    return updatedRelation;
  }

  throw new Error('Relation not found.');
}

async function deleteRelation(id) {
  const allBuckets = [
    { filePath: relationTypeConfigs.parking.filePath, key: 'parking' },
    { filePath: relationTypeConfigs.pavilion.filePath, key: 'pavilion' },
    { filePath: relationTypeConfigs.warehouse.filePath, key: 'warehouse' },
    { filePath: relationTypeConfigs['s-warehouse'].filePath, key: 'swarehouse' },
  ];

  for (const bucket of allBuckets) {
    const data = await readJson(bucket.filePath);
    const idx = data.findIndex((relation) => relation.id === id);

    if (idx !== -1) {
      data.splice(idx, 1);
      await writeJson(bucket.filePath, data);
      return true;
    }
  }

  throw new Error(`Relation ${id} not found in any bucket.`);
}

async function createRelationByType(payload, relationTypeInput) {
  const relationBuckets = await readRelationBuckets();
  const allRelations = flattenBuckets(relationBuckets);
  const relationTypeKey = resolveRelationTypeKey(relationTypeInput);

  if (!relationTypeKey) {
    throw new Error('Unknown relation type.');
  }

  validateRelationPayload(relationTypeKey, payload);

  const nextId = await generateNextRelationId();
  const normalizedCandidate = buildRelationByType(relationTypeKey, payload, nextId);
  const relationToSave = enforceSystemFields(
    normalizeRelationByType(relationTypeKey, normalizedCandidate),
  );

  if (isDuplicateRelation(relationToSave, allRelations, relationTypeKey)) {
    throw new Error('Relation already exists.');
  }

  await assertNoDuplicateIds();
  logger.info('[RELATION CREATED]', relationTypeKey, relationToSave.id);
  await appendToJson(relationTypeConfigs[relationTypeKey].filePath, relationToSave);

  return relationToSave;
}

async function syncRelations() {
  const relationBuckets = await migrateLegacyRelationsIfNeeded();
  const normalizedBuckets = normalizeRelationBuckets(relationBuckets);
  await writeRelationBuckets(normalizedBuckets);
  await removeLegacyFiles();
  logger.info('[SYNC COMPLETED]', 'Relations normalized');
}

async function migrateLegacyRelationsIfNeeded() {
  await fs.promises.mkdir(relationsDataPath, { recursive: true });

  const bucketedRelations = createEmptyBuckets();

  for (const [typeKey, config] of Object.entries(relationTypeConfigs)) {
    const currentRelations = await safeArrayRead(config.filePath);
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
      const relations = await safeArrayRead(config.filePath);
      const normalizedRelations = relations.map((relation) =>
        enforceSystemFields(normalizeRelationByType(typeKey, relation)),
      );
      if (JSON.stringify(relations) !== JSON.stringify(normalizedRelations)) {
        await writeJson(config.filePath, normalizedRelations);
      }

      return [typeKey, normalizedRelations];
    }),
  );

  return Object.fromEntries(bucketEntries);
}

function normalizeRelationBuckets(buckets) {
const normalizedItems = Object.entries(buckets)
  .flatMap(([typeKey, relations]) =>
    relations.map((relation) => {
      if (typeKey === 'pavilion') {
        
      }

      const normalized = normalizeRelationByType(typeKey, relation);

      if (typeKey === 'pavilion') {
        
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
  const now = getTodayDateTime();
  const targetField = getTargetFieldName(typeKey);
  const targetValue = getRelationTargetValue(typeKey, payload);

  if (typeKey === 'parking') {
    return normalizeParkingRelation({
      id,
      tenantId: payload.tenantId,
      mainContractType: payload.mainContractType || 'Паркинг',
      [targetField]: targetValue,
      contractType: payload.contractType || 'Паркинг',
      isIndefinite: payload.isIndefinite,
      startDate: payload.startDate || '',
      endDate: payload.isIndefinite ? '' : payload.endDate || '',
      tariffWithVAT: payload.tariffWithVAT,
      tariffChangeDate: payload.tariffChangeDate || now.date,
      paymentCycleDays: payload.paymentCycleDays,
      indexation: normalizeIndexation(payload.indexation),
      tags: normalizeTagsArray(payload.tags),
      createDate: payload.createDate || now.date,
      lastIndexationUpdateDate: normalizeIsoDate(payload.lastIndexationUpdateDate),
      contractCancellation: getDefaultContractCancellation(),
    });
  }

  if (typeKey === 'pavilion') {
    return normalizePavilionRelation({
      ...payload,
      id,
      [targetField]: targetValue,
      createDate: payload.createDate || now.date,
      contractCancellation: getDefaultContractCancellation(),
    });
  }

  if (typeKey === 's-warehouse') {
    return normalizeSWarehouseRelation({
      ...payload,
      id,
      [targetField]: targetValue,
      createDate: payload.createDate || now.date,
      contractCancellation: getDefaultContractCancellation(),
    });
  }

  if (typeKey === 'warehouse') {
    return normalizeWarehouseRelation({
      ...payload,
      id,
      warehouseId: getRelationTargetValue('warehouse', payload),
      createDate: payload.createDate || now.date,
      contractCancellation: getDefaultContractCancellation(),
    });
  }

  return normalizeGenericRelation({
    id,
    tenantId: payload.tenantId,
    [targetField]: targetValue,
    propertyId: targetValue,
    contractType: payload.contractType,
    isIndefinite: payload.isIndefinite,
    startDate: payload.startDate,
    endDate: payload.isIndefinite ? null : payload.endDate,
    tariffWithVAT: payload.tariffWithVAT,
    hygieneFeeVAT: payload.hygieneFeeVAT,
    tags: payload.tags,
    indexation: normalizeIndexation(payload.indexation),
    createDate: payload.createDate || now.date,
    lastIndexationUpdateDate: normalizeIsoDate(payload.lastIndexationUpdateDate),
    contractCancellation: getDefaultContractCancellation(),
  });
}

function normalizeRelationByType(typeKey, relation) {
  if (typeKey === 'parking') {
    return normalizeParkingRelation(relation);
  }

  if (typeKey === 'pavilion') {
    return normalizePavilionRelation(relation);
  }

  if (typeKey === 's-warehouse') {
    return normalizeSWarehouseRelation(relation);
  }

  if (typeKey === 'warehouse') {
    return normalizeWarehouseRelation(relation);
  }

  return normalizeGenericRelation(relation);
}

function normalizeGenericRelation(relation) {
  const tariffWithVAT = parseNullableNumber(relation.tariffWithVAT);
  const hygieneFeeVAT = parseNullableNumber(relation.hygieneFeeVAT);
  const warehouseId = normalizeIdentifier(relation.warehouseId);
  const sWarehouseId = normalizeIdentifier(relation.sWarehouseId);
  const propertyId = normalizeIdentifier(
    relation.propertyId || relation.warehouseId || relation.sWarehouseId,
  );

  return {
    ...normalizeCommonRelationFields(relation, {
      emptyEndDate: null,
    }),
    contractType: String(relation.contractType || '').trim(),
    warehouseId,
    sWarehouseId,
    propertyId,
    tariffWithVAT,
    tariffWithoutVAT: toNetValue(tariffWithVAT),
    hygieneFeeVAT,
    hygieneFeeNoVAT: toNetValue(hygieneFeeVAT),
    tags: normalizeTagsArray(relation.tags),
    indexation: normalizeIndexation(relation.indexation),
  };
}

function normalizeParkingRelation(relation) {
  const tariffWithVAT = parseNullableNumber(relation.tariffWithVAT) ?? 0;
  const createDate = normalizeCommonRelationFields(relation, { emptyEndDate: '' }).createDate;
  const tariffChangeDate =
    normalizeIsoDate(relation.tariffChangeDate) || (tariffWithVAT !== null ? createDate : null);

  return {
    ...normalizeCommonRelationFields(relation, {
      emptyEndDate: '',
    }),
    mainContractType: String(relation.mainContractType || 'Паркинг').trim(),
    parkingSpotId: String(relation.parkingSpotId || '').trim(),
    contractType: String(relation.contractType || 'Паркинг').trim(),
    tariffWithVAT,
    tariffWithoutVAT: Number((tariffWithVAT / 1.2).toFixed(2)),
    tariffChangeDate,
    paymentCycleDays: parseNullableNumber(relation.paymentCycleDays),
    indexation: normalizeIndexation(relation.indexation),
    tags: normalizeTagsArray(relation.tags),
  };
}

function normalizePavilionRelation(relation) {
  const commonFields = normalizeCommonRelationFields(relation, {
    emptyEndDate: '',
  });
  const tariffVAT = parseNullableNumber(relation.tariffVAT ?? relation.tariffWithVAT);
  const tariffNoVAT =
    parseNullableNumber(relation.tariffNoVAT) ??
    (tariffVAT !== null ? Number((tariffVAT / 1.2).toFixed(2)) : null);
  const waterFeeVAT = parseNullableNumber(relation.waterFeeVAT);
  const waterFeeNoVAT =
    parseNullableNumber(relation.waterFeeNoVAT) ??
    (waterFeeVAT !== null ? Number((waterFeeVAT / 1.2).toFixed(2)) : null);
  const hygieneFeeVAT = parseNullableNumber(relation.hygieneFeeVAT);
  const hygieneFeeNoVAT =
    parseNullableNumber(relation.hygieneFeeNoVAT) ??
    (hygieneFeeVAT !== null ? Number((hygieneFeeVAT / 1.2).toFixed(2)) : null);

  return {
    id: commonFields.id,
    tenantId: commonFields.tenantId,
    pavilionId: String(relation.pavilionId || '').trim(),
    mainContractType: String(relation.mainContractType || 'Павилион').trim(),
    isIndefinite: commonFields.isIndefinite,
    startDate: commonFields.startDate,
    endDate: commonFields.endDate,
    tariffVAT,
    tariffNoVAT,
    waterFeeVAT,
    waterFeeNoVAT,
    hygieneFeeVAT,
    hygieneFeeNoVAT,
    paymentDate: parseNullableNumber(relation.paymentDate),
    indexation: Boolean(relation.indexation),
    currentIndexation: parseNullableNumber(relation.currentIndexation),
    tags: normalizeTagsArray(relation.tags),
    lastIndexationUpdateDate: commonFields.lastIndexationUpdateDate,
    tariffChangeDate: normalizeIsoDate(relation.tariffChangeDate),
    createDate: commonFields.createDate,
    contractCancellation: commonFields.contractCancellation,
  };
}

function normalizeSWarehouseRelation(relation) {
  const commonFields = normalizeCommonRelationFields(relation, {
    emptyEndDate: '',
  });
  const tariffVAT = parseNullableNumber(relation.tariffVAT ?? relation.tariffWithVAT);
  const tariffNoVAT =
    parseNullableNumber(relation.tariffNoVAT) ??
    (tariffVAT !== null ? Number((tariffVAT / 1.2).toFixed(2)) : null);
  const waterFeeVAT = parseNullableNumber(relation.waterFeeVAT);
  const waterFeeNoVAT =
    parseNullableNumber(relation.waterFeeNoVAT) ??
    (waterFeeVAT !== null ? Number((waterFeeVAT / 1.2).toFixed(2)) : null);
  const hygieneFeeVAT = parseNullableNumber(relation.hygieneFeeVAT);
  const hygieneFeeNoVAT =
    parseNullableNumber(relation.hygieneFeeNoVAT) ??
    (hygieneFeeVAT !== null ? Number((hygieneFeeVAT / 1.2).toFixed(2)) : null);

  return {
    id: commonFields.id,
    tenantId: commonFields.tenantId,
    sWarehouseId: String(relation.sWarehouseId || '').trim(),
    mainContractType: String(relation.mainContractType || 'Склад-Сутерен').trim(),
    isIndefinite: commonFields.isIndefinite,
    startDate: commonFields.startDate,
    endDate: commonFields.endDate,
    tariffVAT,
    tariffNoVAT,
    waterFeeVAT,
    waterFeeNoVAT,
    hygieneFeeVAT,
    hygieneFeeNoVAT,
    paymentDate: parseNullableNumber(relation.paymentDate),
    indexation: Boolean(relation.indexation),
    currentIndexation: parseNullableNumber(relation.currentIndexation),
    tags: normalizeTagsArray(relation.tags),
    lastIndexationUpdateDate: commonFields.lastIndexationUpdateDate,
    tariffChangeDate: normalizeIsoDate(relation.tariffChangeDate),
    createDate: commonFields.createDate,
    contractCancellation: commonFields.contractCancellation,
  };
}

function normalizeWarehouseRelation(relation) {
  const commonFields = normalizeCommonRelationFields(relation, {
    emptyEndDate: '',
  });
  const tariffVAT = parseNullableNumber(relation.tariffVAT ?? relation.tariffWithVAT);
  const tariffNoVAT =
    parseNullableNumber(relation.tariffNoVAT) ??
    (tariffVAT !== null ? Number((tariffVAT / 1.2).toFixed(2)) : null);
  const waterFeeVAT = parseNullableNumber(relation.waterFeeVAT);
  const waterFeeNoVAT =
    parseNullableNumber(relation.waterFeeNoVAT) ??
    (waterFeeVAT !== null ? Number((waterFeeVAT / 1.2).toFixed(2)) : null);
  const hygieneFeeVAT = parseNullableNumber(relation.hygieneFeeVAT);
  const hygieneFeeNoVAT =
    parseNullableNumber(relation.hygieneFeeNoVAT) ??
    (hygieneFeeVAT !== null ? Number((hygieneFeeVAT / 1.2).toFixed(2)) : null);

  return {
    id: commonFields.id,
    tenantId: commonFields.tenantId,
    warehouseId: String(relation.warehouseId || '').trim(),
    mainContractType: String(relation.mainContractType || 'Склад').trim(),
    isIndefinite: commonFields.isIndefinite,
    startDate: commonFields.startDate,
    endDate: commonFields.endDate,
    tariffVAT,
    tariffNoVAT,
    waterFeeVAT,
    waterFeeNoVAT,
    hygieneFeeVAT,
    hygieneFeeNoVAT,
    paymentDate: parseNullableNumber(relation.paymentDate),
    indexation: Boolean(relation.indexation),
    currentIndexation: parseNullableNumber(relation.currentIndexation),
    tags: normalizeTagsArray(relation.tags),
    lastIndexationUpdateDate: commonFields.lastIndexationUpdateDate,
    tariffChangeDate: normalizeIsoDate(relation.tariffChangeDate),
    createDate: commonFields.createDate,
    contractCancellation: commonFields.contractCancellation,
  };
}

function normalizeCommonRelationFields(relation, { emptyEndDate }) {
  return {
    id: normalizeIdentifier(relation.id),
    tenantId: normalizeIdentifier(relation.tenantId),
    isIndefinite: Boolean(relation.isIndefinite),
    startDate: normalizeStartDate(relation.startDate, emptyEndDate),
    endDate: normalizeEndDate(relation, emptyEndDate),
    createDate: normalizeIsoDate(relation.createDate) || getTodayDateTime().date,
    lastIndexationUpdateDate: normalizeIsoDate(relation.lastIndexationUpdateDate),
    contractCancellation: normalizeContractCancellation(relation.contractCancellation),
  };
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

  if (relationTypeKey === 's-warehouse') {
    return relations.some(
      (relation) =>
        relation.mainContractType === candidate.mainContractType &&
        relation.sWarehouseId === candidate.sWarehouseId &&
        relation.tenantId === candidate.tenantId &&
        relation.startDate === candidate.startDate &&
        relation.endDate === candidate.endDate &&
        relation.tariffVAT === candidate.tariffVAT &&
        relation.waterFeeVAT === candidate.waterFeeVAT &&
        relation.paymentDate === candidate.paymentDate,
    );
  }

  if (relationTypeKey === 'warehouse') {
    return relations.some(
      (relation) =>
        relation.mainContractType === candidate.mainContractType &&
        relation.warehouseId === candidate.warehouseId &&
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

function normalizeContractCancellation(value) {
  return {
    ...getDefaultContractCancellation(),
    active: Boolean(value && value.active),
    startDate: normalizeIsoDate(value && value.startDate),
    endDate: normalizeIsoDate(value && value.endDate),
    description:
      value && value.description != null ? String(value.description).trim() : '',
  };
}

function getDefaultContractCancellation() {
  return {
    active: false,
    startDate: null,
    endDate: null,
    description: '',
  };
}

function getTodayDateTime() {
  const now = new Date();

  return {
    iso: now.toISOString(),
    date: now.toISOString().split('T')[0],
  };
}

function getTargetFieldName(typeKey) {
  return relationTypeConfigs[typeKey]?.targetField || 'propertyId';
}

function getRelationTargetValue(typeKey, payload) {
  const targetFieldName = getTargetFieldName(typeKey);

  if (targetFieldName === 'sWarehouseId') {
    return String(payload.sWarehouseId || payload.propertyId || '').trim();
  }

  if (targetFieldName === 'warehouseId') {
    return String(payload.warehouseId || payload.propertyId || '').trim();
  }

  return String(payload[targetFieldName] || '').trim();
}

function validateRelationPayload(typeKey, payload) {
  const missingFields = [];
  const targetFieldName = getTargetFieldName(typeKey);
  const targetFieldValue = getRelationTargetValue(typeKey, payload);

  if (!normalizeIdentifier(payload.tenantId)) {
    missingFields.push('tenantId');
  }

  if (!targetFieldValue) {
    missingFields.push(targetFieldName);
  }

  if (!String(payload.startDate || '').trim()) {
    missingFields.push('startDate');
  }

  if (missingFields.length > 0) {
    throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
  }
}

function enforceSystemFields(relation) {
  return {
    ...relation,
    id: normalizeIdentifier(relation.id),
    tenantId: normalizeIdentifier(relation.tenantId),
    startDate: relation.startDate || null,
    endDate: relation.endDate ?? null,
    createDate: normalizeIsoDate(relation.createDate) || getTodayDateTime().date,
    contractCancellation: normalizeContractCancellation(relation.contractCancellation),
  };
}

function normalizeIdentifier(value) {
  return String(value || '').trim();
}

function normalizeStartDate(value, emptyEndDate) {
  if (value === undefined || value === null || value === '') {
    return emptyEndDate === '' ? '' : null;
  }

  return String(value);
}

function normalizeEndDate(relation, emptyEndDate) {
  if (relation.isIndefinite) {
    return emptyEndDate;
  }

  if (relation.endDate === undefined || relation.endDate === null || relation.endDate === '') {
    return emptyEndDate === '' ? '' : null;
  }

  return String(relation.endDate);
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
  createSWarehouseRelation,
  createWarehouseRelation,
  createRelation,
  getAllRelations,
  getParkingRelations,
  getPavilionRelations,
  getSWarehouseRelations,
  syncRelations,
  updateRelationContractCancellation,
  deleteRelation,
};
