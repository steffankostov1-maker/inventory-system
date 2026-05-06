const path = require('path');

const { readJson, writeJson } = require('../services/fileDb');

const paymentsFilePath = path.join(__dirname, '../data/payments.json');
const parkingRelationsPath = path.join(__dirname, '../data/relations/parkingRelations.json');
const pavilionRelationsPath = path.join(__dirname, '../data/relations/pavilionRelations.json');
const warehouseRelationsPath = path.join(__dirname, '../data/relations/warehouse-relations.json');
const swarehouseRelationsPath = path.join(__dirname, '../data/relations/s-warehouses-relations.json');
const indexationsPath = path.join(__dirname, '../data/taxes/indexations.json');
const taxesPath = path.join(__dirname, '../data/taxes/taxes.json');
const electricityFilePath = path.join(__dirname, '../data/electricity.json');

function addDays(dateString, days) {
  if (!dateString || !days) return null;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return null;
  date.setDate(date.getDate() + Number(days));
  return date.toISOString().split('T')[0];
}

async function getAllRelations() {
  const [parking, pavilion, warehouse, swarehouse] = await Promise.all([
    readJson(parkingRelationsPath),
    readJson(pavilionRelationsPath),
    readJson(warehouseRelationsPath),
    readJson(swarehouseRelationsPath),
  ]);

  return [
    ...parking.map((relation) => ({ ...relation, _type: 'parking' })),
    ...pavilion.map((relation) => ({ ...relation, _type: 'pavilion' })),
    ...warehouse.map((relation) => ({ ...relation, _type: 'warehouse' })),
    ...swarehouse.map((relation) => ({ ...relation, _type: 'swarehouse' })),
  ];
}

async function getMostRecentIndexation() {
  const now = new Date().toISOString();
  const all = await readJson(indexationsPath);
  const past = all.filter((indexation) => (indexation.date || '') <= now && indexation.value != null);

  if (!past.length) {
    return null;
  }

  return past.sort((left, right) => (left.date || '').localeCompare(right.date || '')).at(-1);
}

async function getMostRecentTax() {
  try {
    const all = await readJson(taxesPath);

    if (!all.length) {
      return null;
    }

    return all.at(-1);
  } catch (err) {
    console.error('[paymentRepo] Failed to read electricity data:', err.message);
    return null;
  }
}

async function getElectricityData() {
  try {
    const data = await readJson(electricityFilePath);
    if (!data || !data.uploadedAt) return null;
    return data;
  } catch {
    return null;
  }
}

function getPropertyIdFromRelation(relation) {
  return relation.parkingSpotId ||
    relation.pavilionId ||
    relation.warehouseId ||
    relation.sWarehouseId ||
    null;
}

function findElectricityPrice(electricityData, propertyId) {
  if (!electricityData || !propertyId) return null;

  const allItems = [
    ...(electricityData.warehouses || []),
    ...(electricityData.pavilions || []),
    ...(electricityData.parking || []),
    ...(electricityData.swarehouses || []),
  ];

  const normalizedPropertyId = String(propertyId).trim().toLowerCase();
  const match = allItems.find((item) =>
    item.name && String(item.name).trim().toLowerCase() === normalizedPropertyId,
  );

  if (match) {
    console.log(`[paymentRepo] Found electricity price for ${propertyId}: ${match.price}`);
  } else {
    console.log(`[paymentRepo] No electricity price found for ${propertyId}`);
  }

  return match ? Number(match.price) : null;
}

async function syncPayments() {
  const [relations, existingPayments] = await Promise.all([
    getAllRelations(),
    readJson(paymentsFilePath),
  ]);

  const existingByRelationId = {};
  existingPayments.forEach((payment) => {
    existingByRelationId[payment.relationId] = payment;
  });

  const updated = [];
  let counter = existingPayments.length;

  for (const relation of relations) {
    if (existingByRelationId[relation.id]) {
      const existing = existingByRelationId[relation.id];
      const startDate = relation.startDate || relation.createDate || null;
      const paymentFreq = relation.paymentDate ?? relation.paymentCycleDays ?? null;
      updated.push({
        ...existing,
        startDate,
        paymentFreq: existing.paymentFreq ?? paymentFreq,
        lastPaymentDate: existing.lastPaymentDate ?? null,
        nextPaymentDate: existing.nextPaymentDate ?? null,
        additionalTaxes: (existing.additionalTaxes || []).map((tax) => ({
          reason: tax.reason || '',
          amount: tax.amount ?? 0,
          text: tax.text !== undefined
            ? tax.text
            : (tax.reason === 'Такса с коментар' ? (tax.comment || '') : ''),
        })),
      });
      continue;
    }

    counter += 1;
    const num = String(counter).padStart(2, '0');
    const isParking = relation._type === 'parking';
    const waterHygineApplies = !isParking;
    const indexationApplies = relation.indexation === true;
    const basePrice = relation.tariffWithVAT ?? relation.tariffVAT ?? 0;
    const paymentFreq = relation.paymentDate ?? relation.paymentCycleDays ?? null;
    const startDate = relation.startDate || relation.createDate || null;
    let nextPaymentDate = null;
    if (startDate && paymentFreq) {
      nextPaymentDate = addDays(startDate, Number(paymentFreq));
    }

    updated.push({
      paymentId: `Pay${num}`,
      relationId: relation.id,
      tenantId: relation.tenantId || '',
      basePrice,
      waterHygineApplies,
      indexationApplies,
      additionalTaxes: [],
      electricityTax: null,
      paymentFreq,
      totalTax: null,
      startDate,
      nextPaymentDate,
      lastPaymentDate: null,
    });
  }

  await writeJson(paymentsFilePath, updated);
  return updated;
}

async function getAllPayments() {
  await syncPayments();

  const [payments, indexation, tax, electricityData, allRelations] = await Promise.all([
    readJson(paymentsFilePath),
    getMostRecentIndexation(),
    getMostRecentTax(),
    getElectricityData(),
    getAllRelations(),
  ]);

  const relationsById = {};
  allRelations.forEach((relation) => {
    relationsById[relation.id] = relation;
  });

  const updated = payments.map((payment) => {
    const relation = relationsById[payment.relationId] || null;
    const propertyId = relation ? getPropertyIdFromRelation(relation) : null;
    const electricityPrice = findElectricityPrice(electricityData, propertyId);
    const electricityTax = electricityData ? electricityPrice : payment.electricityTax ?? null;

    let total = Number(payment.basePrice) || 0;

    if (payment.waterHygineApplies && tax) {
      total += Number(tax.taxaVoda || 0) + Number(tax.taxaHygiena || 0);
    }

    if (payment.indexationApplies && indexation) {
      total = total * (1 + Number(indexation.value) / 100);
    }

    if (Array.isArray(payment.additionalTaxes)) {
      payment.additionalTaxes.forEach((taxEntry) => {
        total += Number(taxEntry.amount || 0);
      });
    }

    if (electricityTax !== null) {
      total += Number(electricityTax);
    }

    total = Math.round(total * 100) / 100;

    return {
      ...payment,
      electricityTax,
      totalTax: total,
    };
  });

  await writeJson(paymentsFilePath, updated);

  return updated;
}

async function addAdditionalTax(paymentId, taxEntry) {
  const payments = await readJson(paymentsFilePath);
  const paymentIndex = payments.findIndex((payment) => payment.paymentId === paymentId);

  if (paymentIndex === -1) {
    throw new Error('Payment not found');
  }

  const reason = String(taxEntry.reason || '');
  const amount = Number(taxEntry.amount) || 0;
  const text = reason === 'Такса с коментар'
    ? String(taxEntry.text || '').trim()
    : '';

  const newTax = { reason, amount, text };

  payments[paymentIndex].additionalTaxes = Array.isArray(payments[paymentIndex].additionalTaxes)
    ? [...payments[paymentIndex].additionalTaxes, newTax]
    : [newTax];

  await writeJson(paymentsFilePath, payments);
  return payments[paymentIndex];
}

async function recordPayment(paymentId) {
  const payments = await readJson(paymentsFilePath);
  const paymentIndex = payments.findIndex((payment) => payment.paymentId === paymentId);

  if (paymentIndex === -1) {
    throw new Error('Payment not found');
  }

  const payment = payments[paymentIndex];
  const freq = Number(payment.paymentFreq);

  if (!freq || Number.isNaN(freq)) {
    throw new Error('Invalid payment frequency');
  }

  const today = new Date().toISOString().split('T')[0];
  const newNextPaymentDate = addDays(today, freq);

  payments[paymentIndex] = {
    ...payment,
    lastPaymentDate: today,
    nextPaymentDate: newNextPaymentDate,
  };

  await writeJson(paymentsFilePath, payments);
  return payments[paymentIndex];
}

async function deletePaymentByRelationId(relationId) {
  const payments = await readJson(paymentsFilePath);
  const filtered = payments.filter((payment) => payment.relationId !== relationId);
  await writeJson(paymentsFilePath, filtered);
  return filtered;
}

module.exports = {
  getAllPayments,
  syncPayments,
  addAdditionalTax,
  recordPayment,
  deletePaymentByRelationId,
};
