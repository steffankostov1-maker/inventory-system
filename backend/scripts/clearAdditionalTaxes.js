const path = require('path')
const fs = require('fs')

const filePath = path.join(__dirname, '../data/payments.json')
const payments = JSON.parse(fs.readFileSync(filePath, 'utf8'))

const cleaned = payments.map((p) => ({ ...p, additionalTaxes: [] }))

fs.writeFileSync(filePath, JSON.stringify(cleaned, null, 2), 'utf8')
console.log(`Cleared additionalTaxes on ${cleaned.length} payment(s).`)
