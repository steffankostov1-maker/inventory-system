const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const companiesRoutes = require('./routes/companies');
const parkingRoutes = require('./routes/parking');
const relationsRouter = require('./routes/relations');
const propertiesRoutes = require('./routes/properties');
const indexationsRouter = require('./routes/indexations');
const taxesRouter = require('./routes/taxes');
const paymentsRouter = require('./routes/payments');
const electricityRouter = require('./routes/electricity');
const adminRouter = require('./routes/admin');
const logger = require('./utils/logger');
const { syncCompanies } = require('./repositories/companyRepo');
const { syncRelations } = require('./repositories/relationRepo');
const { syncProperties } = require('./repositories/propertyRepo');

const app = express();
const PORT = Number(process.env.PORT) || 3001;

const relationFiles = [
  path.join(__dirname, 'data/relations/parkingRelations.json'),
  path.join(__dirname, 'data/relations/pavilionRelations.json'),
  path.join(__dirname, 'data/relations/s-warehouses-relations.json'),
  path.join(__dirname, 'data/relations/warehouse-relations.json'),
];
const taxesFile = path.join(__dirname, 'data/taxes/taxes.json');

app.use(
  cors({
    origin: 'http://localhost:5173',
  }),
);
app.use(express.json());

app.use('/api/companies', companiesRoutes);
app.use('/api/parking', parkingRoutes);
app.use('/api/relations', relationsRouter);
app.use('/api/properties', propertiesRoutes);
app.use('/api/indexations', indexationsRouter);
app.use('/api/taxes', taxesRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/electricity', electricityRouter);
app.use('/api/admin', adminRouter);

async function ensureRelationFiles() {
  for (const filePath of relationFiles) {
    try {
      await fs.promises.access(filePath);
    } catch {
      await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
      await fs.promises.writeFile(filePath, '[]', 'utf8');
      logger.info('[INIT]', `Created missing relation file: ${filePath}`);
    }
  }
}

async function ensureTaxesFile() {
  try {
    await fs.promises.access(taxesFile);
  } catch {
    await fs.promises.mkdir(path.dirname(taxesFile), { recursive: true });
    await fs.promises.writeFile(taxesFile, '[]', 'utf8');
    logger.info('[INIT]', `Created missing taxes file: ${taxesFile}`);
  }
}

async function startServer() {
  await ensureRelationFiles();
  await ensureTaxesFile();
  await syncCompanies();
  // await syncRelations(); // disable to stop infinite loop
  await syncProperties();

  app.listen(PORT, () => {
    logger.info('[SERVER START]', `Listening on port ${PORT}`);
  });
}

startServer().catch((error) => {
  logger.error('[ERROR]', 'Failed to start backend server:', error);
  process.exit(1);
});
