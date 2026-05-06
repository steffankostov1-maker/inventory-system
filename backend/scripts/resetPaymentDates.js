const path = require('path')
const fs = require('fs')

const paymentsFilePath = path.join(__dirname, '../data/payments.json')

function addDays(dateString, days) {
  if (!dateString || !days) return null
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return null
  date.setDate(date.getDate() + Number(days))
  return date.toISOString().split('T')[0]
}

const payments = JSON.parse(fs.readFileSync(paymentsFilePath, 'utf8'))

const reset = payments.map((p) => ({
  ...p,
  lastPaymentDate: null,
  nextPaymentDate: p.startDate && p.paymentFreq
    ? addDays(p.startDate, Number(p.paymentFreq))
    : null,
}))

fs.writeFileSync(paymentsFilePath, JSON.stringify(reset, null, 2), 'utf8')
console.log(`Reset ${reset.length} payment(s).`)
reset.forEach((p) => console.log(`${p.paymentId}: startDate=${p.startDate}, nextPaymentDate=${p.nextPaymentDate}`))
