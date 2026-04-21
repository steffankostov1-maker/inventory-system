import { useEffect, useState } from 'react'
import ClientCreateModal from '../components/clients/ClientCreateModal.jsx'
import {
  appTableHeadCellStyle,
  appTableStyle,
  appTableWrapperStyle,
} from '../styles/tableStyles.js'

const apiBaseUrl = 'http://localhost:3001/api/companies'

function ClientsPage() {
  const [companies, setCompanies] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  useEffect(() => {
    loadCompanies()
  }, [])

  async function loadCompanies() {
    setIsLoading(true)
    setErrorMessage('')

    try {
      const response = await fetch(apiBaseUrl)

      if (!response.ok) {
        throw new Error(
          '\u041d\u0435\u0443\u0441\u043f\u0435\u0448\u043d\u043e \u0437\u0430\u0440\u0435\u0436\u0434\u0430\u043d\u0435 \u043d\u0430 \u043a\u043b\u0438\u0435\u043d\u0442\u0438\u0442\u0435.',
        )
      }

      const data = await response.json()
      setCompanies(Array.isArray(data) ? data : [])
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  function openDialog() {
    setIsDialogOpen(true)
  }

  function closeDialog() {
    setIsDialogOpen(false)
  }

  function handleClientCreated(createdCompany) {
    setCompanies((current) => [...current, createdCompany])
    closeDialog()
  }

  return (
    <section style={styles.pageSection}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>{'\u041a\u043b\u0438\u0435\u043d\u0442\u0438'}</h1>
          <p style={styles.subtitle}>
            {
              '\u0421\u043f\u0438\u0441\u044a\u043a \u0441 \u0432\u0441\u0438\u0447\u043a\u0438 \u043a\u043e\u043c\u043f\u0430\u043d\u0438\u0438 \u0438 \u043e\u0441\u043d\u043e\u0432\u043d\u0438\u0442\u0435 \u0438\u043c \u0434\u0430\u043d\u043d\u0438.'
            }
          </p>
        </div>

        <button style={styles.primaryButton} type="button" onClick={openDialog}>
          {'\u0421\u044a\u0437\u0434\u0430\u0439 \u043d\u043e\u0432 \u043a\u043b\u0438\u0435\u043d\u0442'}
        </button>
      </div>

      {errorMessage ? <div style={styles.error}>{errorMessage}</div> : null}

      <div style={styles.tableCard}>
        {isLoading ? (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.tableHeadCell}>
                  {'\u0418\u043c\u0435 \u043d\u0430 \u043a\u043e\u043c\u043f\u0430\u043d\u0438\u044f\u0442\u0430'}
                </th>
                <th style={styles.tableHeadCell}>{'\u0415\u0418\u041a'}</th>
                <th style={styles.tableHeadCell}>
                  {'\u0420\u0435\u043f\u0440\u0435\u0437\u0435\u043d\u0442\u0430\u0442\u0438\u0432\u043d\u043e \u043b\u0438\u0446\u0435'}
                </th>
                <th style={styles.tableHeadCell}>
                  {'\u041a\u043e\u043d\u0442\u0430\u043a\u0442\u043d\u043e \u043b\u0438\u0446\u0435'}
                </th>
                <th style={styles.tableHeadCell}>{'\u0422\u0435\u043b\u0435\u0444\u043e\u043d'}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={styles.placeholderCell} colSpan={5}>
                  {'\u0417\u0430\u0440\u0435\u0436\u0434\u0430\u043d\u0435...'}
                </td>
              </tr>
            </tbody>
          </table>
        ) : companies.length > 0 ? (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.tableHeadCell}>
                  {'\u0418\u043c\u0435 \u043d\u0430 \u043a\u043e\u043c\u043f\u0430\u043d\u0438\u044f\u0442\u0430'}
                </th>
                <th style={styles.tableHeadCell}>{'\u0415\u0418\u041a'}</th>
                <th style={styles.tableHeadCell}>
                  {'\u0420\u0435\u043f\u0440\u0435\u0437\u0435\u043d\u0442\u0430\u0442\u0438\u0432\u043d\u043e \u043b\u0438\u0446\u0435'}
                </th>
                <th style={styles.tableHeadCell}>
                  {'\u041a\u043e\u043d\u0442\u0430\u043a\u0442\u043d\u043e \u043b\u0438\u0446\u0435'}
                </th>
                <th style={styles.tableHeadCell}>{'\u0422\u0435\u043b\u0435\u0444\u043e\u043d'}</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((company) => (
                <tr key={company.id}>
                  <td style={{ ...styles.tableCell, ...styles.companyNameCell }}>
                    {company.companyName}
                  </td>
                  <td style={styles.tableCell}>{company.EIK ?? '\u2014'}</td>
                  <td style={styles.tableCell}>{company.representative || '\u2014'}</td>
                  <td style={styles.tableCell}>{company.pointOfContact || '\u2014'}</td>
                  <td style={styles.tableCell}>{company.telephoneNumber ?? '\u2014'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.tableHeadCell}>
                  {'\u0418\u043c\u0435 \u043d\u0430 \u043a\u043e\u043c\u043f\u0430\u043d\u0438\u044f\u0442\u0430'}
                </th>
                <th style={styles.tableHeadCell}>{'\u0415\u0418\u041a'}</th>
                <th style={styles.tableHeadCell}>
                  {'\u0420\u0435\u043f\u0440\u0435\u0437\u0435\u043d\u0442\u0430\u0442\u0438\u0432\u043d\u043e \u043b\u0438\u0446\u0435'}
                </th>
                <th style={styles.tableHeadCell}>
                  {'\u041a\u043e\u043d\u0442\u0430\u043a\u0442\u043d\u043e \u043b\u0438\u0446\u0435'}
                </th>
                <th style={styles.tableHeadCell}>{'\u0422\u0435\u043b\u0435\u0444\u043e\u043d'}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={styles.placeholderCell} colSpan={5}>
                  {'\u041d\u044f\u043c\u0430 \u0434\u043e\u0431\u0430\u0432\u0435\u043d\u0438 \u043a\u043b\u0438\u0435\u043d\u0442\u0438.'}
                </td>
              </tr>
            </tbody>
          </table>
        )}
      </div>

      {isDialogOpen ? (
        <ClientCreateModal onCancel={closeDialog} onSuccess={handleClientCreated} />
      ) : null}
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
  secondaryButton: {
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
    color: '#1e293b',
    fontSize: '15px',
    wordBreak: 'break-word',
  },
  companyNameCell: {
    color: '#0f172a',
    fontWeight: 700,
  },
  placeholderCell: {
    padding: '24px 18px',
    borderTop: '1px solid #e2e8f0',
    color: '#64748b',
    textAlign: 'center',
    fontSize: '15px',
  },
}

export default ClientsPage
