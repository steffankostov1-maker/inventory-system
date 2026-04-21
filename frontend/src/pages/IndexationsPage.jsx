import { useEffect, useState } from 'react'
import {
  appTableHeadCellStyle,
  appTableStyle,
  appTableWrapperStyle,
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
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    loadIndexations()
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

  async function handleSubmit(event) {
    event.preventDefault()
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
    setErrorMessage('')
  }

  return (
    <section style={styles.pageSection}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>{'\u0418\u043d\u0434\u0435\u043a\u0441\u0430\u0446\u0438\u0438'}</h1>
          <p style={styles.subtitle}>
            {
              '\u0418\u0441\u0442\u043e\u0440\u0438\u044f \u043d\u0430 \u0432\u0441\u0438\u0447\u043a\u0438 \u0434\u043e\u0431\u0430\u0432\u0435\u043d\u0438 \u043f\u0440\u043e\u0446\u0435\u043d\u0442\u043d\u0438 \u0438\u043d\u0434\u0435\u043a\u0441\u0430\u0446\u0438\u0438.'
            }
          </p>
        </div>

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
                <tr key={indexation.id}>
                  <td style={styles.tableCell}>{formatDateTime(indexation.date)}</td>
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
    </section>
  )
}

const styles = {
  pageSection: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: '16px',
    flexWrap: 'wrap',
  },
  title: {
    margin: 0,
    fontSize: '38px',
    lineHeight: 1.1,
    color: '#0f172a',
  },
  subtitle: {
    margin: '8px 0 0',
    color: '#475569',
    fontSize: '15px',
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
  label: {
    fontSize: '14px',
    fontWeight: 700,
    color: '#334155',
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
    ...appTableWrapperStyle,
    background: '#ffffff',
    borderRadius: '20px',
    border: '1px solid #dbe2ea',
    overflow: 'hidden',
    boxShadow: '0 18px 40px rgba(15, 23, 42, 0.08)',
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
  placeholderCell: {
    padding: '24px 18px',
    borderTop: '1px solid #e2e8f0',
    color: '#64748b',
    textAlign: 'center',
    fontSize: '15px',
  },
}

export default IndexationsPage
