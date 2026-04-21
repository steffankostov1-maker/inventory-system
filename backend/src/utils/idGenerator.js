const path = require('path');

const { readJson } = require('../../services/fileDb');

const relationsDataPath = path.join(__dirname, '..', '..', 'data', 'relations');

const relationFiles = [
  path.join(relationsDataPath, 'parkingRelations.json'),
  path.join(relationsDataPath, 'pavilionRelations.json'),
  path.join(relationsDataPath, 's-warehouses-relations.json'),
  path.join(relationsDataPath, 'warehouse-relations.json'),
];

async function generateNextRelationId() {
  const allRelations = await readAllRelationFiles();
  const highestIdNumber = allRelations.reduce((currentMax, relation) => {
    const parsedNumber = Number(String(relation.id || '').replace('RE', ''));
    return Number.isNaN(parsedNumber) ? currentMax : Math.max(currentMax, parsedNumber);
  }, 0);

  return `RE${String(highestIdNumber + 1).padStart(2, '0')}`;
}

async function getAllRelationIds() {
  const allRelations = await readAllRelationFiles();
  return allRelations.map((relation) => relation.id);
}

async function readAllRelationFiles() {
  const relationCollections = await Promise.all(
    relationFiles.map((filePath) => readJson(filePath)),
  );

  return relationCollections.flat();
}

module.exports = {
  generateNextRelationId,
  getAllRelationIds,
  relationFiles,
  relationsDataPath,
};
