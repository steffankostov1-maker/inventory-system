import React, { useEffect, useState } from 'react'
import './NewMap.css'

const COLS = 90
const ROWS = 30

const TYPE_COLORS = {
  parking: '#93c5fd',
  pavilion: '#fca5a5',
  warehouse: '#c4b5fd',
  swarehouse: '#d97706',
}

const TYPE_TO_RELATION_KEY = {
  parking: 'parkingSpotId',
  pavilion: 'pavilionId',
  warehouse: 'warehouseId',
  swarehouse: 'sWarehouseId',
}

const TYPE_LABELS = {
  parking: 'Паркомясто',
  pavilion: 'Павилион',
  warehouse: 'Склад',
  swarehouse: 'Сутерен-склад',
}

const TYPE_OPTIONS = [
  { value: 'parking', label: 'Паркомясто' },
  { value: 'pavilion', label: 'Павилион' },
  { value: 'warehouse', label: 'Склад' },
  { value: 'swarehouse', label: 'Сутерен-склад' },
]

const TYPE_ENDPOINTS = {
  parking: 'http://localhost:3001/api/parking',
  pavilion: 'http://localhost:3001/api/properties/pavilions',
  warehouse: 'http://localhost:3001/api/properties/warehouses',
  swarehouse: 'http://localhost:3001/api/properties/s-warehouses',
}

export default function NewMap() {
  const [createdCells, setCreatedCells] = useState({})
  const [hoveredCell, setHoveredCell] = useState(null)
  const [typeFilter, setTypeFilter] = useState(null)
  const [filterOpen, setFilterOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [clickedCoords, setClickedCoords] = useState({ x: 0, y: 0 })
  const [form, setForm] = useState({ type: 'parking', systemName: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [infoDialog, setInfoDialog] = useState(null)
  const [infoLoading, setInfoLoading] = useState(false)
  const [infoError, setInfoError] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  async function loadAllProperties() {
    try {
      const [parkingRes, pavilionsRes, warehousesRes, swarehousesRes] = await Promise.all([
        fetch('http://localhost:3001/api/parking'),
        fetch('http://localhost:3001/api/properties/pavilions'),
        fetch('http://localhost:3001/api/properties/warehouses'),
        fetch('http://localhost:3001/api/properties/s-warehouses'),
      ])

      const [parkingData, pavilionsData, warehousesData, swarehousesData] = await Promise.all([
        parkingRes.json(),
        pavilionsRes.json(),
        warehousesRes.json(),
        swarehousesRes.json(),
      ])

      const cellMap = {}

      function addToMap(items, type) {
        if (!Array.isArray(items)) {
          return
        }

        items.forEach((item) => {
          const x = item.coordinates?.X
          const y = item.coordinates?.Y

          if (x && y) {
            const key = `${x}-${y}`
            cellMap[key] = {
              type,
              systemName: item.systemName || item.id || '',
              propertyId: item.id || '',
            }
          }
        })
      }

      addToMap(parkingData, 'parking')
      addToMap(pavilionsData, 'pavilion')
      addToMap(warehousesData, 'warehouse')
      addToMap(swarehousesData, 'swarehouse')

      setCreatedCells(cellMap)
    } catch (loadError) {
      console.error('Failed to load properties:', loadError)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadAllProperties()
  }, [])

  useEffect(() => {
    if (!filterOpen) {
      return
    }

    function handleClickOutside(event) {
      if (!event.target.closest('.new-map-filter-container')) {
        setFilterOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [filterOpen])

  function handleCellClick(event) {
    const dataX = Number(event.currentTarget.getAttribute('data-x'))
    const dataY = Number(event.currentTarget.getAttribute('data-y'))
    const x = dataX + 1
    const y = ROWS - dataY
    console.log(`X: ${x}, Y: ${y}`)

    const key = `${x}-${y}`
    const cellData = createdCells[key]

    if (cellData) {
      openInfoDialog(cellData)
    } else {
      setClickedCoords({ x, y })
      setForm({ type: 'parking', systemName: '' })
      setError('')
      setDialogOpen(true)
    }
  }

  function handleClose() {
    setDialogOpen(false)
    setError('')
  }

  function closeInfoDialog() {
    setInfoDialog(null)
    setDeleteConfirm(false)
  }

  async function openInfoDialog(cellData) {
    setInfoLoading(true)
    setInfoError('')
    setDeleteConfirm(false)
    setInfoDialog({ relation: null, cellData })

    try {
      const response = await fetch('http://localhost:3001/api/relations')

      if (!response.ok) {
        throw new Error('Грешка при зареждане на договори.')
      }

      const allRelations = await response.json()
      const relationKey = TYPE_TO_RELATION_KEY[cellData.type]
      const propertyId = cellData.propertyId || cellData.systemName
      const found = allRelations.find(
        (relation) => relation[relationKey] && relation[relationKey] === propertyId,
      )

      setInfoDialog({ relation: found || null, cellData })
    } catch (loadError) {
      setInfoError(loadError.message)
      setInfoDialog({ relation: null, cellData })
    } finally {
      setInfoLoading(false)
    }
  }

  async function handleSubmit() {
    if (!form.systemName.trim()) {
      setError('Моля въведете номер на обекта.')
      return
    }

    setIsSubmitting(true)
    setError('')

    const today = new Date().toISOString().split('T')[0]
    const body = {
      startDate: today,
      coordinates: { X: clickedCoords.x, Y: clickedCoords.y },
      busy: false,
      systemName: form.systemName.trim(),
    }

    try {
      const response = await fetch(TYPE_ENDPOINTS[form.type], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        throw new Error('Грешка при създаването.')
      }

      const created = await response.json()
      console.log('Created:', created)

      setDialogOpen(false)
      await loadAllProperties()
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const cells = Array.from({ length: COLS * ROWS })

  return (
    <div className="new-map">
      <div className="new-map-filter-container">
        <button
          className="new-map-filter-button"
          onClick={() => setFilterOpen((prev) => !prev)}
          title="Филтър"
          type="button"
        >
          <svg
            fill="none"
            height="16"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
            width="16"
          >
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          {typeFilter !== null ? <span className="new-map-filter-dot" /> : null}
        </button>

        {filterOpen ? (
          <div className="new-map-filter-dropdown">
            <div className="new-map-filter-section-label">Тип обект</div>
            {[
              { value: null, label: 'Всички' },
              { value: 'parking', label: 'Паркинг' },
              { value: 'pavilion', label: 'Павилион' },
              { value: 'warehouse', label: 'Склад' },
              { value: 'swarehouse', label: 'Сутерен-Склад' },
            ].map((option) => (
              <button
                key={String(option.value)}
                className={`new-map-filter-option${
                  typeFilter === option.value ? ' new-map-filter-option--active' : ''
                }`}
                onClick={() => {
                  setTypeFilter(option.value)
                  setFilterOpen(false)
                }}
                type="button"
              >
                {option.value !== null ? (
                  <span
                    className="new-map-filter-swatch"
                    style={{ background: TYPE_COLORS[option.value] }}
                  />
                ) : null}
                {option.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="new-map-wrapper">
        <div className="new-map-row-labels">
          <div className="new-map-row-labels-spacer" />

          {Array.from({ length: ROWS }).map((_, i) => (
            <div key={i} className="new-map-row-label">
              {ROWS - i}
            </div>
          ))}
        </div>

        <div className="new-map-right">
          <div className="new-map-street-label">ул.Амстердам</div>

          {isLoading ? (
            <div style={{ padding: '20px', color: '#6b7280', fontSize: '14px' }}>
              Зареждане на картата...
            </div>
          ) : (
            <div className="new-map-grid">
              {cells.map((_, index) => {
                const dataX = index % COLS
                const dataY = Math.floor(index / COLS)
                const x = dataX + 1
                const y = ROWS - dataY
                const key = `${x}-${y}`
                const cellData = createdCells[key]
                const cellType = cellData?.type
                const cellSystemName = cellData?.systemName || ''
                const isFilteredOut = typeFilter !== null && cellType && cellType !== typeFilter
                const bgColor = cellType ? TYPE_COLORS[cellType] : undefined
                const isHovered = hoveredCell === key

                return (
                  <div key={index} className="new-map-cell-wrapper">
                    <button
                      className={`new-map-cell${cellType ? ' new-map-cell--created' : ''}${
                        isFilteredOut ? ' new-map-cell--ghost' : ''
                      }`}
                      style={bgColor && !isFilteredOut ? { background: bgColor } : undefined}
                      data-x={dataX}
                      data-y={dataY}
                      onClick={handleCellClick}
                      onMouseEnter={() => cellType && !isFilteredOut && setHoveredCell(key)}
                      onMouseLeave={() => setHoveredCell(null)}
                      type="button"
                    />
                    {cellType && isHovered && !isFilteredOut ? (
                      <div className="new-map-tooltip">
                        <span className="new-map-tooltip-type">{TYPE_LABELS[cellType]}</span>
                        <span className="new-map-tooltip-name">{cellSystemName}</span>
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </div>
          )}

          <div className="new-map-col-labels">
            {Array.from({ length: COLS }).map((_, i) => (
              <div key={i} className="new-map-col-label">
                {i + 1}
              </div>
            ))}
          </div>
        </div>
      </div>

      {dialogOpen ? (
        <div className="new-map-overlay" onClick={handleClose} role="presentation">
          <div
            className="new-map-dialog"
            onClick={(event) => event.stopPropagation()}
            role="presentation"
          >
            <h2 className="new-map-dialog-title">Добави нов обект</h2>
            <p className="new-map-dialog-coords">
              Координати: X:{clickedCoords.x}, Y:{clickedCoords.y}
            </p>

            <label className="new-map-dialog-field">
              <span className="new-map-dialog-label">Тип обект:</span>
              <select
                className="new-map-dialog-input"
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, type: event.target.value }))
                }
                value={form.type}
              >
                {TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="new-map-dialog-field">
              <span className="new-map-dialog-label">Номер на обекта:</span>
              <input
                className="new-map-dialog-input"
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, systemName: event.target.value }))
                }
                placeholder="напр. А-12"
                type="text"
                value={form.systemName}
              />
            </label>

            {error ? <div className="new-map-dialog-error">{error}</div> : null}

            <div className="new-map-dialog-actions">
              <button
                className="new-map-dialog-cancel"
                disabled={isSubmitting}
                onClick={handleClose}
                type="button"
              >
                Откажи
              </button>
              <button
                className="new-map-dialog-submit"
                disabled={isSubmitting}
                onClick={handleSubmit}
                type="button"
              >
                {isSubmitting ? 'Създаване...' : 'Създай обект'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {infoDialog ? (
        <div
          className="new-map-overlay"
          onClick={closeInfoDialog}
          role="presentation"
        >
          <div
            className="new-map-dialog"
            onClick={(event) => event.stopPropagation()}
            role="presentation"
          >
            <h2 className="new-map-dialog-title">
              {TYPE_LABELS[infoDialog.cellData.type]} - {infoDialog.cellData.systemName}
            </h2>

            {infoLoading ? <div className="new-map-info-loading">Зареждане...</div> : null}

            {!infoLoading && infoError ? (
              <div className="new-map-dialog-error">{infoError}</div>
            ) : null}

            {!infoLoading && !infoError && !infoDialog.relation ? (
              <div className="new-map-info-empty">
                Няма намерен активен договор за този обект.
              </div>
            ) : null}

            {!infoLoading && infoDialog.relation
              ? (() => {
                  const relation = infoDialog.relation
                  const isIndefinite = relation.isIndefinite
                  const endDateDisplay = isIndefinite ? 'Безсрочен' : relation.endDate || '—'
                  const cancellationActive = relation.contractCancellation?.active

                  return (
                    <div className="new-map-info-rows">
                      <div className="new-map-info-row">
                        <span className="new-map-info-label">Текущ договор:</span>
                        <span className="new-map-info-value">{relation.id || '—'}</span>
                      </div>
                      <div className="new-map-info-row">
                        <span className="new-map-info-label">Тип парцел:</span>
                        <span className="new-map-info-value">
                          {relation.mainContractType || '—'}
                        </span>
                      </div>
                      <div className="new-map-info-row">
                        <span className="new-map-info-label">Дата на отдаване:</span>
                        <span className="new-map-info-value">{relation.startDate || '—'}</span>
                      </div>
                      <div className="new-map-info-row">
                        <span className="new-map-info-label">Дата на освобождаване:</span>
                        <span className="new-map-info-value">{endDateDisplay}</span>
                      </div>
                      <div className="new-map-info-row">
                        <span className="new-map-info-label">Базова сума:</span>
                        <span className="new-map-info-value">
                          {relation.tariffVAT ?? relation.tariffWithVAT ?? '—'}
                        </span>
                      </div>
                      <div className="new-map-info-row">
                        <span className="new-map-info-label">Пуснато предизвестие:</span>
                        <span
                          className={`new-map-info-value${
                            cancellationActive ? ' new-map-info-value--warning' : ''
                          }`}
                        >
                          {cancellationActive ? 'Да' : 'Не'}
                        </span>
                      </div>
                    </div>
                  )
                })()
              : null}

            <div className="new-map-dialog-actions">
              <button
                className="new-map-dialog-cancel"
                onClick={closeInfoDialog}
                type="button"
              >
                Затвори
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
