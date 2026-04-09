const express = require('express');
const cors = require('cors');

const companiesRoutes = require('./routes/companies');
const parkingRoutes = require('./routes/parking');
const relationsRouter = require('./routes/relations');
const propertiesRoutes = require('./routes/properties');
const { syncCompanies } = require('./repositories/companyRepo');
const { syncRelations } = require('./repositories/relationRepo');
const { syncProperties } = require('./repositories/propertyRepo');

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(
  cors({
    origin: 'http://localhost:5173',
  }),
);
app.use(express.json());

app.use('/api/companies', companiesRoutes);
console.log('MOUNTING /api/parking');
app.use('/api/parking', parkingRoutes);
console.log('MOUNTING /api/relations');
app.use('/api/relations', relationsRouter);
app.use('/api/properties', propertiesRoutes);

async function startServer() {
  await syncCompanies();
  await syncRelations();
  await syncProperties();

  app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start backend server:', error);
  process.exit(1);
});
