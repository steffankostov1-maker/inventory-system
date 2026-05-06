import { useEffect, useState } from 'react'
import {
  appTableHeadCellStyle,
  appTableStyle,
  appTableWrapperStyle,
} from '../styles/tableStyles.js'

const TAX_REASONS = [
  'Смет',
  'Смет+',
  'Ремонт',
  'Осветление',
  'Неустойка КП',
  'Обещетение',
  'Такса с коментар',
]

const TAX_REASON_COLORS = {
  Смет: { bg: '#fef3c7', border: '#f59e0b', color: '#92400e' },
  'Смет+': { bg: '#fde68a', border: '#d97706', color: '#78350f' },
  Ремонт: { bg: '#fee2e2', border: '#ef4444', color: '#991b1b' },
  Осветление: { bg: '#fef9c3', border: '#eab308', color: '#713f12' },
  'Неустойка КП': { bg: '#fce7f3', border: '#ec4899', color: '#831843' },
  Обещетение: { bg: '#ede9fe', border: '#8b5cf6', color: '#4c1d95' },
  'Такса с коментар': { bg: '#e0f2fe', border: '#38bdf8', color: '#0c4a6e' },
}

const defaultTaxColor = { bg: '#f3f4f6', border: '#9ca3af', color: '#374151' }

function formatDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('bg-BG', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function formatShortDate(isoString) {
  if (!isoString) return ''
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('bg-BG', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

function isDueDate(dateStr) {
  if (!dateStr) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return false
  date.setHours(0, 0, 0, 0)
  return date <= today
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState([])
  const [companies, setCompanies] = useState({})
  const [relationsMap, setRelationsMap] = useState({})
  const [currentTax, setCurrentTax] = useState(null)
  const [currentIndexation, setCurrentIndexation] = useState(null)
  const [electricityUploadDate, setElectricityUploadDate] = useState(null)
  const [electricityData, setElectricityData] = useState(null)
  const [addTaxOpen, setAddTaxOpen] = useState(null)
  const [addTaxReason, setAddTaxReason] = useState('')
  const [addTaxAmount, setAddTaxAmount] = useState('')
  const [addTaxComment, setAddTaxComment] = useState('')
  const [addTaxStep, setAddTaxStep] = useState('reason')
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0 })
  const [hoveredTag, setHoveredTag] = useState(null)
  const [recordingPayment, setRecordingPayment] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  function closeAddTax() {
    setAddTaxOpen(null)
    setAddTaxReason('')
    setAddTaxAmount('')
    setAddTaxComment('')
    setAddTaxStep('reason')
  }

  function handleOpenAddTax(e, paymentId) {
    const rect = e.currentTarget.getBoundingClientRect()
    setDropdownPos({
      top: rect.bottom + 4,
      left: rect.right - 180,
    })
    setAddTaxOpen(paymentId)
    setAddTaxStep('reason')
    setAddTaxReason('')
    setAddTaxAmount('')
    setAddTaxComment('')
  }

  useEffect(() => {
    async function load() {
      setIsLoading(true)

      try {
        const [paymentsRes, companiesRes, taxesRes, indexationsRes, electricityRes, relationsRes] = await Promise.all([
          fetch('http://localhost:3001/api/payments'),
          fetch('http://localhost:3001/api/companies'),
          fetch('http://localhost:3001/api/taxes'),
          fetch('http://localhost:3001/api/indexations'),
          fetch('http://localhost:3001/api/electricity'),
          fetch('http://localhost:3001/api/relations'),
        ])

        if (!paymentsRes.ok || !companiesRes.ok || !taxesRes.ok || !indexationsRes.ok) {
          throw new Error('Грешка при зареждане.')
        }

        const [paymentsData, companiesData, taxesData, indexationsData] = await Promise.all([
          paymentsRes.json(),
          companiesRes.json(),
          taxesRes.json(),
          indexationsRes.json(),
        ])
        const elData = electricityRes.ok ? await electricityRes.json() : null
        const relationsData = relationsRes.ok ? await relationsRes.json() : []

        paymentsData.sort((a, b) => {
          const prefixA = (a.relationId || '').replace(/\d/g, '')
          const prefixB = (b.relationId || '').replace(/\d/g, '')

          if (prefixA !== prefixB) {
            return prefixA.localeCompare(prefixB)
          }

          const numA = parseInt((a.relationId || '').replace(/\D/g, ''), 10) || 0
          const numB = parseInt((b.relationId || '').replace(/\D/g, ''), 10) || 0
          return numA - numB
        })

        const latestTax = Array.isArray(taxesData) && taxesData.length > 0 ? taxesData.at(-1) : null
        const now = new Date().toISOString()
        const pastIndexations = Array.isArray(indexationsData)
          ? indexationsData.filter((i) => (i.date || '') <= now && i.value != null)
          : []
        const latestIndexation = pastIndexations.length > 0
          ? pastIndexations.sort((a, b) => (a.date || '').localeCompare(b.date || '')).at(-1)
          : null
        const companyMap = {}

        companiesData.forEach((company) => {
          companyMap[company.id] = company
        })
        const rMap = {}
        relationsData.forEach((relation) => {
          rMap[relation.id] = relation
        })

        setPayments(paymentsData)
        setCompanies(companyMap)
        setRelationsMap(rMap)
        setCurrentTax(latestTax)
        setCurrentIndexation(latestIndexation)
        setElectricityData(elData && elData.uploadedAt ? elData : null)
        if (elData?.uploadedAt) {
          setElectricityUploadDate(elData.uploadedAt)
        }
        setError('')
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    load()
  }, [])

  useEffect(() => {
    if (!addTaxOpen) return

    function handleOutside(e) {
      if (!e.target.closest('[data-addtax]')) {
        closeAddTax()
      }
    }

    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [addTaxOpen])

  async function handleAddTax(paymentId, reason, amount, comment) {
    if (!reason || !amount || Number.isNaN(Number(amount))) return
    const newTax = {
      reason,
      amount: Number(amount),
      text: reason === 'Такса с коментар'
        ? String(comment || '').trim()
        : '',
    }
    try {
      const res = await fetch(`http://localhost:3001/api/payments/${paymentId}/additional-tax`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTax),
      })
      if (!res.ok) throw new Error('Грешка')
      const updated = await res.json()
      setPayments((prev) =>
        prev.map((p) => (p.paymentId === paymentId ? { ...p, ...updated } : p)),
      )
      setAddTaxOpen(null)
      setAddTaxReason('')
      setAddTaxAmount('')
      setAddTaxComment('')
      setAddTaxStep('reason')
    } catch (err) {
      console.error(err)
    }
  }

  async function handleRecordPayment(paymentId) {
    setRecordingPayment(paymentId)
    try {
      const res = await fetch(
        `http://localhost:3001/api/payments/${paymentId}/record-payment`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        },
      )
      if (!res.ok) throw new Error('Грешка при записване на плащането.')
      const updated = await res.json()
      setPayments((prev) =>
        prev.map((payment) => (payment.paymentId === paymentId ? { ...payment, ...updated } : payment)),
      )
    } catch (err) {
      console.error('handleRecordPayment error:', err)
    } finally {
      setRecordingPayment(null)
    }
  }

  function getPropertyId(relationId) {
    const relation = relationsMap[relationId]
    if (!relation) return '—'

    return relation.parkingSpotId ||
      relation.pavilionId ||
      relation.warehouseId ||
      relation.sWarehouseId ||
      '—'
  }

  function getElectricityPrice(propertyId) {
    if (!electricityData || !propertyId || propertyId === '—') return null

    const allItems = [
      ...(electricityData.warehouses || []),
      ...(electricityData.pavilions || []),
      ...(electricityData.parking || []),
      ...(electricityData.swarehouses || []),
    ]

    const match = allItems.find(
      (item) =>
        item.name &&
        item.name.trim().toLowerCase() === String(propertyId).trim().toLowerCase(),
    )

    return match ? Number(match.price) : null
  }

  function calculateTotal(payment) {
    const propertyId = getPropertyId(payment.relationId)
    const electricityPrice = getElectricityPrice(propertyId)

    let total = Number(payment.basePrice) || 0

    if (payment.waterHygineApplies && currentTax) {
      total += Number(currentTax.taxaVoda || 0) + Number(currentTax.taxaHygiena || 0)
    }

    if (payment.indexationApplies && currentIndexation) {
      total = total * (1 + Number(currentIndexation.value) / 100)
    }

    if (Array.isArray(payment.additionalTaxes)) {
      payment.additionalTaxes.forEach((tax) => {
        total += Number(tax.amount || 0)
      })
    }

    if (electricityPrice !== null) {
      total += electricityPrice
    }

    return Math.round(total * 100) / 100
  }

  const cellStyle = {
    padding: '6px 8px',
    fontSize: '12px',
    color: '#1e293b',
    borderBottom: '1px solid #e2e8f0',
    whiteSpace: 'nowrap',
  }

  const columns = [
    'Договор',
    'Парцел',
    'Наемател',
    'Базова цена',
    'Вода+Хиг.',
    'Индексация',
    'Доп. такси',
    'Такса Ток',
    'Честота',
    'Старт. дата',
    'Посл. плащане',
    'Следв. плащане',
    'Общо',
    'Плащане',
  ]

  return (
    <div style={{ padding: '16px 20px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '28px',
        }}
      >
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 800, color: '#0f172a' }}>
          Плащания
        </h1>
      </div>

      {error ? (
        <div style={{ color: '#991b1b', marginBottom: '16px', fontSize: '14px' }}>{error}</div>
      ) : null}

      <div style={{ ...appTableWrapperStyle, overflowX: 'visible' }}>
        <table
          style={{
            ...appTableStyle,
            tableLayout: 'auto',
            width: '100%',
            fontSize: '13px',
            overflow: 'visible',
          }}
        >
          <thead>
            <tr>
              {columns.map((column) => {
                if (column === 'Такса Ток') {
                  return (
                    <th
                      key={column}
                      style={{
                        ...appTableHeadCellStyle,
                        padding: '6px 8px',
                        fontSize: '11px',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                        <span>Такса - Ток</span>
                        {electricityUploadDate && (
                          <span
                            style={{
                              fontSize: '9px',
                              fontWeight: 400,
                              color: '#94a3b8',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            ({formatShortDate(electricityUploadDate)})
                          </span>
                        )}
                      </div>
                    </th>
                  )
                }

                return (
                  <th
                    key={column}
                    style={{
                      ...appTableHeadCellStyle,
                      padding: '6px 8px',
                      fontSize: '11px',
                    }}
                  >
                    {column}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={columns.length} style={{ ...cellStyle, textAlign: 'center', color: '#94a3b8' }}>
                  Зареждане...
                </td>
              </tr>
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={{ ...cellStyle, textAlign: 'center', color: '#94a3b8' }}>
                  Няма намерени плащания.
                </td>
              </tr>
            ) : (
              payments.map((payment) => {
                const company = companies[payment.tenantId]
                const companyLabel = company ? company.companyName : payment.tenantId || '—'
                const duePayment = isDueDate(payment.nextPaymentDate)

                return (
                  <tr
                    key={payment.paymentId}
                    style={{
                      backgroundColor: duePayment ? '#fff1f2' : '#ffffff',
                    }}
                  >
                    <td style={cellStyle}>{payment.relationId || '—'}</td>
                    <td style={{ ...cellStyle, fontWeight: 600, color: '#0f766e' }}>
                      {getPropertyId(payment.relationId)}
                    </td>
                    <td style={cellStyle}>{companyLabel}</td>
                    <td style={cellStyle}>
                      {payment.basePrice != null ? `${payment.basePrice} €` : '—'}
                    </td>
                    <td style={cellStyle}>
                      {payment.waterHygineApplies && currentTax
                        ? `✓ ${(
                            Number(currentTax.taxaVoda || 0) + Number(currentTax.taxaHygiena || 0)
                          ).toFixed(2)} €`
                        : payment.waterHygineApplies
                          ? '✓'
                          : '—'}
                    </td>
                    <td style={cellStyle}>
                      {payment.indexationApplies && currentIndexation
                        ? `✓ ${currentIndexation.value}%`
                        : payment.indexationApplies
                          ? '✓'
                          : '—'}
                    </td>
                    <td style={{ ...cellStyle, minWidth: '140px' }}>
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'row',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          gap: '8px',
                          width: '100%',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px',
                            flex: 1,
                            minWidth: 0,
                          }}
                        >
                          {Array.isArray(payment.additionalTaxes) && payment.additionalTaxes.length > 0 ? (
                            payment.additionalTaxes.map((tax, idx) => {
                              const colors = TAX_REASON_COLORS[tax.reason] || defaultTaxColor
                              const hasComment = tax.reason === 'Такса с коментар' &&
                                tax.text &&
                                String(tax.text).trim().length > 0
                              const tagKey = `${payment.paymentId}-${idx}`

                              return (
                                <div
                                  key={idx}
                                  style={{
                                    position: 'relative',
                                    display: 'inline-block',
                                    width: 'fit-content',
                                    overflow: 'visible',
                                  }}
                                  onMouseEnter={() => hasComment && setHoveredTag(tagKey)}
                                  onMouseLeave={() => setHoveredTag(null)}
                                >
                                  <span
                                    style={{
                                      background: colors.bg,
                                      border: `1px solid ${colors.border}`,
                                      borderRadius: '4px',
                                      padding: '2px 8px',
                                      fontSize: '12px',
                                      fontWeight: 600,
                                      color: colors.color,
                                      whiteSpace: 'nowrap',
                                      display: 'block',
                                      width: 'fit-content',
                                      cursor: hasComment ? 'help' : 'default',
                                    }}
                                  >
                                    {tax.reason} — {tax.amount}€{hasComment ? ' ' : ''}
                                  </span>

                                  {hasComment && hoveredTag === tagKey && (
                                    <div
                                      style={{
                                        position: 'absolute',
                                        bottom: 'calc(100% + 6px)',
                                        left: '0',
                                        zIndex: 9999,
                                        background: '#1f2937',
                                        color: '#ffffff',
                                        borderRadius: '8px',
                                        padding: '8px 12px',
                                        fontSize: '13px',
                                        fontWeight: 500,
                                        whiteSpace: 'nowrap',
                                        boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
                                        pointerEvents: 'none',
                                      }}
                                    >
                                      {String(tax.text).trim()}
                                      <div
                                        style={{
                                          position: 'absolute',
                                          top: '100%',
                                          left: '12px',
                                          border: '5px solid transparent',
                                          borderTopColor: '#1f2937',
                                        }}
                                      />
                                    </div>
                                  )}
                                </div>
                              )
                            })
                          ) : (
                            <span style={{ color: '#94a3b8', fontSize: '13px' }}>—</span>
                          )}
                        </div>

                        <button
                          data-addtax
                          onClick={(e) => handleOpenAddTax(e, payment.paymentId)}
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            border: 'none',
                            background: '#ef4444',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: '16px',
                            cursor: 'pointer',
                            lineHeight: '1',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    {(() => {
                      const propertyId = getPropertyId(payment.relationId)
                      const price = getElectricityPrice(propertyId)

                      if (price === null) {
                        return <td style={cellStyle}>—</td>
                      }

                      const lastPayment = payment.lastPaymentDate || null
                      const uploadDate = electricityData?.uploadedAt || null

                      let electricityColor = '#dc2626'
                      let isPaid = false

                      if (lastPayment && uploadDate) {
                        const lastPaymentTime = new Date(lastPayment).getTime()
                        const uploadTime = new Date(uploadDate).getTime()
                        isPaid = lastPaymentTime >= uploadTime
                        electricityColor = isPaid ? '#15803d' : '#dc2626'
                      }

                      return (
                        <td
                          style={{
                            ...cellStyle,
                            fontWeight: 700,
                            color: electricityColor,
                          }}
                        >
                          {price.toFixed(2)} €
                        </td>
                      )
                    })()}
                    <td style={cellStyle}>
                      {payment.paymentFreq != null ? `Всеки ${payment.paymentFreq} дни` : '—'}
                    </td>
                    <td style={{ ...cellStyle, maxWidth: '110px', color: '#64748b' }}>
                      {formatDate(payment.startDate)}
                    </td>
                    <td style={{ ...cellStyle, maxWidth: '110px' }}>
                      {formatDate(payment.lastPaymentDate)}
                    </td>
                    <td
                      style={{
                        ...cellStyle,
                        maxWidth: '110px',
                        fontWeight: duePayment ? 700 : 400,
                        color: duePayment ? '#dc2626' : '#1e293b',
                      }}
                    >
                      {formatDate(payment.nextPaymentDate)}
                    </td>
                    <td
                      style={{
                        ...cellStyle,
                        fontWeight: 700,
                        color: '#0f766e',
                      }}
                    >
                      {`${calculateTotal(payment).toFixed(2)} €`}
                    </td>
                    <td style={{ ...cellStyle, minWidth: '80px' }}>
                      <button
                        type="button"
                        onClick={() => handleRecordPayment(payment.paymentId)}
                        disabled={recordingPayment === payment.paymentId}
                        style={{
                          padding: '4px 8px',
                          borderRadius: '5px',
                          border: 'none',
                          background:
                            recordingPayment === payment.paymentId
                              ? '#d1d5db'
                              : 'linear-gradient(135deg, #0f766e, #14532d)',
                          color: '#ffffff',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: recordingPayment === payment.paymentId ? 'not-allowed' : 'pointer',
                          whiteSpace: 'nowrap',
                          opacity: 1,
                          transition: 'opacity 0.15s ease',
                        }}
                      >
                        {recordingPayment === payment.paymentId ? 'Записване...' : 'Извърши плащане'}
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {addTaxOpen && (
        <div
          data-addtax
          style={{
            position: 'fixed',
            top: dropdownPos.top,
            left: dropdownPos.left,
            zIndex: 9999,
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
            padding: '8px',
            minWidth: '200px',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {addTaxStep === 'reason' && (
            <>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', padding: '4px 8px' }}>
                Причина
              </div>
              {TAX_REASONS.map((reason) => (
                <button
                  key={reason}
                  onClick={() => {
                    setAddTaxReason(reason)
                    if (reason === 'Такса с коментар') {
                      setAddTaxStep('comment')
                    } else {
                      setAddTaxStep('amount')
                    }
                  }}
                  style={{
                    padding: '8px 12px',
                    border: 'none',
                    background: 'none',
                    borderRadius: '6px',
                    textAlign: 'left',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: '#374151',
                    cursor: 'pointer',
                    width: '100%',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#f3f4f6'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'none'
                  }}
                >
                  {reason}
                </button>
              ))}
              <button
                onClick={() => setAddTaxOpen(null)}
                style={{
                  padding: '6px 12px',
                  border: 'none',
                  background: 'none',
                  fontSize: '13px',
                  color: '#94a3b8',
                  cursor: 'pointer',
                }}
              >
                Откажи
              </button>
            </>
          )}

          {addTaxStep === 'comment' && (
            <>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', padding: '4px 8px' }}>
                Коментар
              </div>
              <input
                type="text"
                value={addTaxComment}
                onChange={(e) => setAddTaxComment(e.target.value)}
                placeholder="Въведете коментар..."
                autoFocus
                style={{
                  margin: '4px 8px',
                  padding: '6px 10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none',
                  width: 'calc(100% - 16px)',
                  boxSizing: 'border-box',
                }}
              />
              <div style={{ display: 'flex', gap: '6px', padding: '4px 8px' }}>
                <button
                  onClick={() => setAddTaxStep('reason')}
                  style={{
                    flex: 1,
                    padding: '6px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    background: '#ffffff',
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Назад
                </button>
                <button
                  onClick={() => setAddTaxStep('amount')}
                  disabled={!addTaxComment.trim()}
                  style={{
                    flex: 1,
                    padding: '6px',
                    border: 'none',
                    borderRadius: '6px',
                    background: addTaxComment.trim() ? '#0f766e' : '#d1d5db',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: addTaxComment.trim() ? 'pointer' : 'not-allowed',
                  }}
                >
                  Напред
                </button>
              </div>
            </>
          )}

          {addTaxStep === 'amount' && (
            <>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', padding: '4px 8px' }}>
                {addTaxReason} — Сума (€)
              </div>
              <input
                type="number"
                min="0"
                step="0.01"
                value={addTaxAmount}
                onChange={(e) => setAddTaxAmount(e.target.value)}
                placeholder="0.00"
                autoFocus
                style={{
                  margin: '4px 8px',
                  padding: '6px 10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none',
                  width: 'calc(100% - 16px)',
                  boxSizing: 'border-box',
                }}
              />
              <div style={{ display: 'flex', gap: '6px', padding: '4px 8px' }}>
                <button
                  onClick={() => setAddTaxStep(addTaxReason === 'Такса с коментар' ? 'comment' : 'reason')}
                  style={{
                    flex: 1,
                    padding: '6px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    background: '#ffffff',
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Назад
                </button>
                <button
                  onClick={() => handleAddTax(addTaxOpen, addTaxReason, addTaxAmount, addTaxComment)}
                  style={{
                    flex: 1,
                    padding: '6px',
                    border: 'none',
                    borderRadius: '6px',
                    background: '#0f766e',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Добави
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
