const express = require('express')
const multer = require('multer')
const XLSX = require('xlsx')
const path = require('path')
const fs = require('fs')

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage() })

const electricityFilePath = path.join(__dirname, '../data/taxes/electricity.json')

function safeReadElectricity() {
  try {
    const raw = fs.readFileSync(electricityFilePath, 'utf8')
    return JSON.parse(raw)
  } catch {
    return {}
  }
}

function parseRows(sheet, nameCol, priceCol) {
  const result = []
  let row = 2
  while (true) {
    const nameCell = sheet[`${nameCol}${row}`]
    const priceCell = sheet[`${priceCol}${row}`]
    if (!nameCell && !priceCell) break
    const name = nameCell ? String(nameCell.v).trim() : null
    const price = priceCell ? Number(priceCell.v) : 0
    if (name) {
      result.push({ name, price })
    }
    row++
  }
  return result
}

router.get('/', (req, res) => {
  const data = safeReadElectricity()
  res.json(data)
})

router.post('/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded.' })
    }

    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' })
    const sheetName = workbook.SheetNames[0]
    const sheet = workbook.Sheets[sheetName]

    const parsed = {
      uploadedAt: new Date().toISOString(),
      warehouses: parseRows(sheet, 'A', 'B'),
      pavilions: parseRows(sheet, 'C', 'D'),
      parking: parseRows(sheet, 'E', 'F'),
      swarehouses: parseRows(sheet, 'G', 'H'),
    }

    fs.writeFileSync(electricityFilePath, JSON.stringify(parsed, null, 2), 'utf8')
    res.status(201).json(parsed)
  } catch (err) {
    console.error('Electricity upload error:', err)
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
