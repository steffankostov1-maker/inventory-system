const path = require('path');
const fs = require('fs');

const files = [
  '../data/properties/parking.json',
  '../data/properties/pavilions.json',
  '../data/properties/s-warehouses.json',
  '../data/properties/warehouses.json',
];

files.forEach((relPath) => {
  const filePath = path.resolve(__dirname, relPath);
  const raw = fs.readFileSync(filePath, 'utf8');
  const data = JSON.parse(raw);

  const migrated = data.map((item) => ({
    id: item.id,
    startDate: item.startDate ?? null,
    coordinates: { X: 0, Y: 0 },
    busy: false,
  }));

  fs.writeFileSync(filePath, JSON.stringify(migrated, null, 2), 'utf8');
  console.log(`Migrated ${migrated.length} entries in ${relPath}`);
});

console.log('Migration complete.');
