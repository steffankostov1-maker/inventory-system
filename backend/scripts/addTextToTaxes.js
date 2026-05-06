const path = require('path');
const fs = require('fs');

const filePath = path.join(__dirname, '../data/payments.json');
const payments = JSON.parse(fs.readFileSync(filePath, 'utf8'));

payments.forEach((payment) => {
  if (Array.isArray(payment.additionalTaxes)) {
    payment.additionalTaxes = payment.additionalTaxes.map((tax) => ({
      reason: String(tax.reason || ''),
      amount: Number(tax.amount) || 0,
      text: tax.reason === 'Такса с коментар'
        ? String(tax.text || '').trim()
        : '',
    }));
  }
});

fs.writeFileSync(filePath, JSON.stringify(payments, null, 2), 'utf8');
console.log('Done. Added text field to all additionalTaxes entries.');
