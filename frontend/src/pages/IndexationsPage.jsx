import { useEffect, useState } from 'react'
import {
  appTableHeadCellStyle,
  appTableStyle,
} from '../styles/tableStyles.js'

const apiBaseUrl = 'http://localhost:3001/api/indexations'

function formatDateTime(dateString) {
  const date = new Date(dateString)
  const day = date.getDate()

  const suffix =
    day % 10 === 1 && day !== 11
      ? 'st'
      : day % 10 === 2 && day !== 12
        ? 'nd'
        : day % 10 === 3 && day !== 13
          ? 'rd'
          : 'th'

  const month = date.toLocaleString('en-US', { month: 'short' })
  const year = date.getFullYear()
  const time = date.toLocaleTimeString('en-GB', {
    hour12: false,
  })

  return `${day}${suffix} ${month} ${year}, ${time}`
}

function IndexationsPage() {
  const [indexations, setIndexations] = useState([])
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [value, setValue] = useState('')
  const [validFromMode, setValidFromMode] = useState('today')
  const [customDate, setCustomDate] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showTaxForm, setShowTaxForm] = useState(false)
  const [taxaVoda, setTaxaVoda] = useState('')
  const [taxaHygiena, setTaxaHygiena] = useState('')
  const [taxError, setTaxError] = useState('')
  const [isTaxSubmitting, setIsTaxSubmitting] = useState(false)
  const [taxes, setTaxes] = useState([])
  const [isTaxLoading, setIsTaxLoading] = useState(true)

  const now = new Date().toISOString().slice(0, 16)

  useEffect(() => {
    loadIndexations()
    loadTaxes()
  }, [])

  async function loadIndexations() {
    setIsLoading(true)
    setErrorMessage('')

    try {
      const response = await fetch(apiBaseUrl)

      if (!response.ok) {
        throw new Error(
          '\u041d\u0435\u0443\u0441\u043f\u0435\u0448\u043d\u043e \u0437\u0430\u0440\u0435\u0436\u0434\u0430\u043d\u0435 \u043d\u0430 \u0438\u043d\u0434\u0435\u043a\u0441\u0430\u0446\u0438\u0438\u0442\u0435.',
        )
      }

      const data = await response.json()
      setIndexations(Array.isArray(data) ? data : [])
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  async function loadTaxes() {
    setIsTaxLoading(true)

    try {
      const response = await fetch('http://localhost:3001/api/taxes')

      if (!response.ok) {
        throw new Error('Грешка')
      }

      const data = await response.json()
      setTaxes(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error(error)
    } finally {
      setIsTaxLoading(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (validFromMode === 'custom' && !customDate) {
      setErrorMessage('\u041c\u043e\u043b\u044f \u0438\u0437\u0431\u0435\u0440\u0435\u0442\u0435 \u0434\u0430\u0442\u0430.')
      return
    }

    setIsSubmitting(true)
    setErrorMessage('')

    try {
      const response = await fetch(apiBaseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          value: Number(value),
          date:
            validFromMode === 'today'
              ? new Date().toISOString()
              : customDate
                ? new Date(customDate).toISOString()
                : new Date().toISOString(),
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => null)

        throw new Error(
          errorData?.message ||
            '\u041d\u0435\u0443\u0441\u043f\u0435\u0448\u043d\u043e \u0434\u043e\u0431\u0430\u0432\u044f\u043d\u0435 \u043d\u0430 \u0438\u043d\u0434\u0435\u043a\u0441\u0430\u0446\u0438\u044f.',
        )
      }

      setValue('')
      setValidFromMode('today')
      setCustomDate('')
      setShowCreateForm(false)
      await loadIndexations()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleCancelCreate() {
    setShowCreateForm(false)
    setValue('')
    setValidFromMode('today')
    setCustomDate('')
    setErrorMessage('')
  }

  async function handleTaxSubmit(event) {
    event.preventDefault()
    setIsTaxSubmitting(true)
    setTaxError('')

    const voda = Number(taxaVoda)
    const hygiena = Number(taxaHygiena)

    if (!Number.isFinite(voda) || !Number.isFinite(hygiena) || voda < 0 || hygiena < 0) {
      setTaxError('\u041c\u043e\u043b\u044f \u0432\u044a\u0432\u0435\u0434\u0435\u0442\u0435 \u0432\u0430\u043b\u0438\u0434\u043d\u0438 \u0441\u0443\u043c\u0438.')
      setIsTaxSubmitting(false)
      return
    }

    try {
      const response = await fetch('http://localhost:3001/api/taxes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taxaVoda: voda,
          taxaHygiena: hygiena,
          date: new Date().toISOString(),
        }),
      })

      if (!response.ok) {
        throw new Error('Грешка при записване.')
      }

      setTaxaVoda('')
      setTaxaHygiena('')
      setShowTaxForm(false)
      await loadTaxes()
    } catch (error) {
      setTaxError(error.message)
    } finally {
      setIsTaxSubmitting(false)
    }
  }

  function isFutureIndexation(indexation) {
    return (indexation.date || '') > new Date().toISOString()
  }

  return (
    <section style={styles.pageSection}>
      <div style={styles.columnsWrapper}>
        <div style={styles.column}>
          <h2 style={styles.columnTitle}>{'\u0418\u043d\u0434\u0435\u043a\u0441\u0430\u0446\u0438\u0438'}</h2>

          <div style={styles.header}>
            <div />

            <button
              style={styles.primaryButton}
              type="button"
              onClick={() => {
                setShowCreateForm(true)
                setErrorMessage('')
              }}
            >
              {
                '\u0414\u043e\u0431\u0430\u0432\u0438 \u0442\u0435\u043a\u0443\u0449\u0430 \u0438\u043d\u0434\u0435\u043a\u0441\u0430\u0446\u0438\u044f'
              }
            </button>
          </div>

          {showCreateForm ? (
            <form style={styles.formCard} onSubmit={handleSubmit}>
              <label style={styles.field}>
                <span style={styles.label}>{'\u0421\u0442\u043e\u0439\u043d\u043e\u0441\u0442 (%)'}</span>
                <input
                  type="number"
                  step="0.01"
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  style={styles.input}
                  placeholder="4.5"
                  required
                />
              </label>

              <label style={styles.field}>
                <span style={styles.label}>
                  {'\u0412\u0430\u043b\u0438\u0434\u043d\u0430 \u043e\u0442:'}
                </span>
                <div style={styles.modeButtonGroup}>
                  <button
                    type="button"
                    onClick={() => setValidFromMode('today')}
                    style={{
                      ...styles.modeButton,
                      background: validFromMode === 'today' ? '#0f766e' : '#ffffff',
                      color: validFromMode === 'today' ? '#ffffff' : '#374151',
                      borderColor: validFromMode === 'today' ? '#0f766e' : '#d1d5db',
                    }}
                  >
                    {'\u0414\u043d\u0435\u0441'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setValidFromMode('custom')}
                    style={{
                      ...styles.modeButton,
                      background: validFromMode === 'custom' ? '#0f766e' : '#ffffff',
                      color: validFromMode === 'custom' ? '#ffffff' : '#374151',
                      borderColor: validFromMode === 'custom' ? '#0f766e' : '#d1d5db',
                    }}
                  >
                    {'\u0418\u0437\u0431\u0435\u0440\u0438 \u0434\u0430\u0442\u0430'}
                  </button>
                </div>
                {validFromMode === 'custom' ? (
                  <input
                    type="datetime-local"
                    value={customDate}
                    onChange={(event) => setCustomDate(event.target.value)}
                    style={styles.input}
                    min={now}
                  />
                ) : null}
              </label>

              <div style={styles.formActions}>
                <button
                  style={styles.ghostButton}
                  type="button"
                  onClick={handleCancelCreate}
                  disabled={isSubmitting}
                >
                  {'\u041e\u0442\u043a\u0430\u0437'}
                </button>
                <button style={styles.primaryButton} type="submit" disabled={isSubmitting}>
                  {isSubmitting
                    ? '\u0417\u0430\u043f\u0438\u0441\u0432\u0430\u043d\u0435...'
                    : '\u0417\u0430\u043f\u0430\u0437\u0438'}
                </button>
              </div>
            </form>
          ) : null}

          {errorMessage ? <div style={styles.error}>{errorMessage}</div> : null}

          <div style={styles.tableCard}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.tableHeadCell}>Date</th>
                  <th style={styles.tableHeadCell}>Value (%)</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td style={styles.placeholderCell} colSpan={2}>
                      {'\u0417\u0430\u0440\u0435\u0436\u0434\u0430\u043d\u0435...'}
                    </td>
                  </tr>
                ) : indexations.length > 0 ? (
                  indexations.map((indexation) => (
                    <tr
                      key={indexation.id}
                      style={{
                        backgroundColor: isFutureIndexation(indexation)
                          ? '#fef9c3'
                          : 'transparent',
                      }}
                    >
                      <td style={styles.tableCell}>
                        {formatDateTime(indexation.date)}
                        {isFutureIndexation(indexation) ? (
                          <span style={styles.pendingBadge}>
                            {'\u041f\u0440\u0435\u0434\u0441\u0442\u043e\u044f\u0449\u0430'}
                          </span>
                        ) : null}
                      </td>
                      <td style={styles.tableCell}>{indexation.value}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td style={styles.placeholderCell} colSpan={2}>
                      {
                        '\u041d\u044f\u043c\u0430 \u0434\u043e\u0431\u0430\u0432\u0435\u043d\u0438 \u0438\u043d\u0434\u0435\u043a\u0441\u0430\u0446\u0438\u0438.'
                      }
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div style={styles.column}>
          <h2 style={styles.columnTitle}>{'\u0422\u0430\u043a\u0441\u0438'}</h2>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              style={styles.primaryButton}
              type="button"
              onClick={() => {
                setShowTaxForm(true)
                setTaxError('')
              }}
            >
              {'\u0414\u043e\u0431\u0430\u0432\u0438 \u0442\u0430\u043a\u0441\u0430'}
            </button>
          </div>

          {showTaxForm ? (
            <form style={styles.formCard} onSubmit={handleTaxSubmit}>
              <label style={styles.field}>
                <span style={styles.label}>
                  {'Такса вода (€)'}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={taxaVoda}
                  onChange={(event) => setTaxaVoda(event.target.value)}
                  style={styles.input}
                  placeholder="0.00"
                  required
                />
              </label>

              <label style={styles.field}>
                <span style={styles.label}>
                  {'Такса хигиена (€)'}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={taxaHygiena}
                  onChange={(event) => setTaxaHygiena(event.target.value)}
                  style={styles.input}
                  placeholder="0.00"
                  required
                />
              </label>

              {taxaVoda && taxaHygiena ? (
                <div style={styles.taxPreview}>
                  <span style={styles.taxPreviewLabel}>
                    {'\u0422\u0430\u043a\u0441\u0430 \u0432\u043e\u0434\u0430'}{' '}
                    {Number(taxaVoda).toFixed(2)}€ {' + '}
                    {'\u0422\u0430\u043a\u0441\u0430 \u0445\u0438\u0433\u0438\u0435\u043d\u0430'}{' '}
                    {Number(taxaHygiena).toFixed(2)}€ {' = '}
                  </span>
                  <span style={styles.taxPreviewTotal}>
                    {(Number(taxaVoda) + Number(taxaHygiena)).toFixed(2)}€
                  </span>
                </div>
              ) : null}

              {taxError ? <div style={styles.error}>{taxError}</div> : null}

              <div style={styles.formActions}>
                <button
                  style={styles.ghostButton}
                  type="button"
                  onClick={() => {
                    setShowTaxForm(false)
                    setTaxaVoda('')
                    setTaxaHygiena('')
                    setTaxError('')
                  }}
                  disabled={isTaxSubmitting}
                >
                  {'\u041e\u0442\u043a\u0430\u0437'}
                </button>
                <button style={styles.primaryButton} type="submit" disabled={isTaxSubmitting}>
                  {isTaxSubmitting
                    ? '\u0417\u0430\u043f\u0438\u0441\u0432\u0430\u043d\u0435...'
                    : '\u0417\u0430\u043f\u0430\u0437\u0438'}
                </button>
              </div>
            </form>
          ) : null}

          <div style={styles.tableCard}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.tableHeadCell}>{'Дата'}</th>
                  <th style={styles.tableHeadCell}>
                    {'Такса вода (€)'}
                  </th>
                  <th style={styles.tableHeadCell}>
                    {'Такса хигиена (€)'}
                  </th>
                  <th style={styles.tableHeadCell}>{'Общо (€)'}</th>
                </tr>
              </thead>
              <tbody>
                {isTaxLoading ? (
                  <tr>
                    <td style={styles.placeholderCell} colSpan={4}>
                      {'\u0417\u0430\u0440\u0435\u0436\u0434\u0430\u043d\u0435...'}
                    </td>
                  </tr>
                ) : taxes.length > 0 ? (
                  taxes.map((tax) => (
                    <tr key={tax.id}>
                      <td style={styles.tableCell}>{formatDateTime(tax.date)}</td>
                      <td style={styles.tableCell}>{Number(tax.taxaVoda).toFixed(2)}€</td>
                      <td style={styles.tableCell}>
                        {Number(tax.taxaHygiena).toFixed(2)}€
                      </td>
                      <td style={{ ...styles.tableCell, fontWeight: 700 }}>
                        {(Number(tax.taxaVoda) + Number(tax.taxaHygiena)).toFixed(2)}€
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td style={styles.placeholderCell} colSpan={4}>
                      {
                        '\u041d\u044f\u043c\u0430 \u0434\u043e\u0431\u0430\u0432\u0435\u043d\u0438 \u0442\u0430\u043a\u0441\u0438.'
                      }
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}

const styles = {
  pageSection: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '0',
  },
  columnsWrapper: {
    display: 'flex',
    flexDirection: 'row',
    gap: '32px',
    alignItems: 'flex-start',
    width: '100%',
    boxSizing: 'border-box',
  },
  column: {
    flex: '1 1 0',
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    boxSizing: 'border-box',
  },
  columnTitle: {
    margin: 0,
    fontSize: '24px',
    fontWeight: 700,
    color: '#0f172a',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: '16px',
    flexWrap: 'wrap',
  },
  formCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    background: '#ffffff',
    borderRadius: '18px',
    border: '1px solid #dbe2ea',
    padding: '20px',
    boxShadow: '0 18px 40px rgba(15, 23, 42, 0.08)',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    maxWidth: '280px',
  },
  modeButtonGroup: {
    display: 'flex',
    gap: '8px',
  },
  label: {
    fontSize: '14px',
    fontWeight: 700,
    color: '#334155',
  },
  modeButton: {
    padding: '8px 16px',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  input: {
    height: '46px',
    borderRadius: '12px',
    border: '1px solid #cbd5e1',
    padding: '0 14px',
    fontSize: '15px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  formActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
  },
  primaryButton: {
    padding: '12px 18px',
    borderRadius: '12px',
    border: 'none',
    background: 'linear-gradient(135deg, #0f766e, #14532d)',
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 12px 24px rgba(20, 83, 45, 0.22)',
  },
  ghostButton: {
    padding: '12px 18px',
    borderRadius: '12px',
    border: '1px solid #cbd5e1',
    background: '#ffffff',
    color: '#1e293b',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  error: {
    padding: '14px 16px',
    borderRadius: '12px',
    background: '#fee2e2',
    color: '#991b1b',
    fontSize: '14px',
  },
  tableCard: {
    background: '#ffffff',
    borderRadius: '20px',
    border: '1px solid #dbe2ea',
    overflow: 'hidden',
    boxShadow: '0 18px 40px rgba(15, 23, 42, 0.08)',
    width: '100%',
    boxSizing: 'border-box',
  },
  table: {
    ...appTableStyle,
    borderCollapse: 'collapse',
  },
  tableHeadCell: {
    ...appTableHeadCellStyle,
    textAlign: 'left',
    padding: '16px 18px',
    background: '#ecfdf5',
    color: '#14532d',
    fontSize: '13px',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
  },
  tableCell: {
    padding: '16px 18px',
    borderTop: '1px solid #e2e8f0',
    color: '#0f172a',
    fontSize: '15px',
  },
  pendingBadge: {
    marginLeft: '8px',
    fontSize: '11px',
    fontWeight: 700,
    color: '#92400e',
    background: '#fde68a',
    borderRadius: '4px',
    padding: '2px 6px',
  },
  taxPreview: {
    padding: '12px 14px',
    borderRadius: '10px',
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    fontSize: '14px',
    color: '#166534',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    flexWrap: 'wrap',
  },
  taxPreviewLabel: {
    fontWeight: 500,
  },
  taxPreviewTotal: {
    fontWeight: 800,
    fontSize: '16px',
    color: '#15803d',
  },
  placeholderCell: {
    padding: '24px 18px',
    borderTop: '1px solid #e2e8f0',
    color: '#64748b',
    textAlign: 'center',
    fontSize: '15px',
  },
}

export default IndexationsPage
