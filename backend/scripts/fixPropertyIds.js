const path = require('path');
const fs = require('fs');

const files = [
  {
    filePath: path.join(__dirname, '../data/properties/parking.json'),
    prefix: 'PS',
  },
  {
    filePath: path.join(__dirname, '../data/properties/pavilions.json'),
    prefix: 'PA',
  },
  {
    filePath: path.join(__dirname, '../data/properties/warehouses.json'),
    prefix: 'WH',
  },
  {
    filePath: path.join(__dirname, '../data/properties/s-warehouses.json'),
    prefix: 'SWH',
  },
];

const relationFiles = [
  {
    filePath: path.join(__dirname, '../data/relations/parkingRelations.json'),
    fieldName: 'parkingSpotId',
    prefix: 'PS',
  },
  {
    filePath: path.join(__dirname, '../data/relations/pavilionRelations.json'),
    fieldName: 'pavilionId',
    prefix: 'PA',
  },
  {
    filePath: path.join(__dirname, '../data/relations/warehouse-relations.json'),
    fieldName: 'warehouseId',
    prefix: 'WH',
  },
  {
    filePath: path.join(__dirname, '../data/relations/s-warehouses-relations.json'),
    fieldName: 'sWarehouseId',
    prefix: 'SWH',
  },
];

function removePadding(id, prefix) {
  const numPart = String(id).replace(prefix, '');
  const num = parseInt(numPart, 10);

  if (Number.isNaN(num)) return id;

  return `${prefix}${num}`;
}

files.forEach(({ filePath, prefix }) => {
  if (!fs.existsSync(filePath)) {
    console.log(`Skipping missing file: ${filePath}`);
    return;
  }

  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  const migrated = data.map((item) => {
    if (!item.id) return item;

    const newId = removePadding(item.id, prefix);

    if (newId !== item.id) {
      console.log(`  ${item.id} -> ${newId}`);
    }

    return { ...item, id: newId };
  });

  fs.writeFileSync(filePath, JSON.stringify(migrated, null, 2), 'utf8');
  console.log(`Updated ${migrated.length} entries in ${path.basename(filePath)}`);
});

relationFiles.forEach(({ filePath, fieldName, prefix }) => {
  if (!fs.existsSync(filePath)) {
    console.log(`Skipping missing file: ${filePath}`);
    return;
  }

  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  const migrated = data.map((item) => {
    if (!item[fieldName]) return item;

    const newId = removePadding(item[fieldName], prefix);

    if (newId !== item[fieldName]) {
      console.log(`  Relation ${item.id}: ${fieldName} ${item[fieldName]} -> ${newId}`);
    }

    return { ...item, [fieldName]: newId };
  });

  fs.writeFileSync(filePath, JSON.stringify(migrated, null, 2), 'utf8');
  console.log(`Updated ${migrated.length} entries in ${path.basename(filePath)}`);
});

console.log('\nMigration complete.');
