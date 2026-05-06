const path = require('path')
const fs = require('fs')

const filePath = path.join(__dirname, '../data/relations/parkingRelations.json')
const relations = JSON.parse(fs.readFileSync(filePath, 'utf8'))

const cleaned = relations.map((rel) => {
  const { hygieneFeeVAT, hygieneFeeNoVAT, ...rest } = rel
  return rest
})

fs.writeFileSync(filePath, JSON.stringify(cleaned, null, 2), 'utf8')
console.log(`Removed hygiene fields from ${cleaned.length} parking relation(s).`)
