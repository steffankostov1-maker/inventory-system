import { useEffect, useState } from 'react'

const apiBaseUrl = 'http://localhost:3001/api/companies'

const paymentOptions = ['Брой', 'С карта', 'Банков превод']

const initialForm = {
  companyName: '',
  EIK: '',
  representative: '',
  pointOfContact: '',
  telephoneNumber: '',
  paymentType: paymentOptions[0],
}

function ClientCreateModal({ onCancel, onSuccess }) {
  const [form, setForm] = useState(initialForm)
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape') {
        onCancel?.()
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      window.removeEventListener('keydown', handleEscape)
    }
  }, [onCancel])

  function handleOverlayClick(event) {
    if (event.target === event.currentTarget) {
      onCancel?.()
    }
  }

  function handleFieldChange(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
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
          companyName: form.companyName.trim(),
          EIK: form.EIK.trim() ? form.EIK.trim() : null,
          representative: form.representative.trim(),
          pointOfContact: form.pointOfContact.trim(),
          telephoneNumber: form.telephoneNumber.trim() ? form.telephoneNumber.trim() : null,
          rentedProperties: [],
          paymentType: form.paymentType,
        }),
      })

      if (response.status === 409) {
        const errorData = await response.json().catch(() => null)
        setErrorMessage(errorData?.message || 'Компанията вече съществува.')
        setIsSubmitting(false)
        return
      }

      if (!response.ok) {
        throw new Error('Неуспешно създаване на клиент.')
      }

      const createdCompany = await response.json()
      setForm(initialForm)
      setIsSubmitting(false)
      onSuccess?.(createdCompany)
    } catch (error) {
      setErrorMessage(
        error.message || 'Невъзможно е създаването на клиент.',
      )
      setIsSubmitting(false)
    }
  }

  return (
    <div style={styles.overlay} onClick={handleOverlayClick} role="presentation">
      <div style={styles.modal} role="dialog" aria-modal="true" aria-labelledby="clients-dialog-title">
        <div style={styles.modalHeader}>
          <h2 id="clients-dialog-title" style={styles.modalTitle}>
            {'Създай нов клиент'}
          </h2>
        </div>

        <form style={styles.form} onSubmit={handleSubmit}>
          <label style={styles.field}>
            <span style={styles.label}>{'Име на компанията'}</span>
            <input
              name="companyName"
              type="text"
              value={form.companyName}
              onChange={handleFieldChange}
              style={styles.input}
              required
            />
          </label>

          <label style={styles.field}>
            <span style={styles.label}>{'ЕИК'}</span>
            <input
              name="EIK"
              type="text"
              value={form.EIK}
              onChange={handleFieldChange}
              style={styles.input}
            />
          </label>

          <label style={styles.field}>
            <span style={styles.label}>{'Репрезентативно лице'}</span>
            <input
              name="representative"
              type="text"
              value={form.representative}
              onChange={handleFieldChange}
              style={styles.input}
            />
          </label>

          <label style={styles.field}>
            <span style={styles.label}>{'Контакт'}</span>
            <input
              name="pointOfContact"
              type="text"
              value={form.pointOfContact}
              onChange={handleFieldChange}
              style={styles.input}
            />
          </label>

          <label style={styles.field}>
            <span style={styles.label}>{'Телефон'}</span>
            <input
              name="telephoneNumber"
              type="text"
              value={form.telephoneNumber}
              onChange={handleFieldChange}
              style={styles.input}
            />
          </label>

          <label style={styles.field}>
            <span style={styles.label}>{'Начин на плащане'}</span>
            <select
              name="paymentType"
              value={form.paymentType}
              onChange={handleFieldChange}
              style={styles.input}
              required
            >
              {paymentOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          {errorMessage ? <div style={styles.error}>{errorMessage}</div> : null}

          <div style={styles.actions}>
            <button
              style={styles.secondaryButton}
              onClick={onCancel}
              type="button"
              disabled={isSubmitting}
            >
              {'Отказ'}
            </button>
            <button style={styles.primaryButton} type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Записване...' : 'Запази'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    zIndex: 1100,
  },
  modal: {
    width: '100%',
    maxWidth: '560px',
    maxHeight: 'calc(100vh - 48px)',
    overflowY: 'auto',
    background: '#ffffff',
    borderRadius: '18px',
    boxShadow: '0 24px 80px rgba(15, 23, 42, 0.2)',
    padding: '24px',
    boxSizing: 'border-box',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  modalTitle: {
    margin: 0,
    fontSize: '24px',
    color: '#111827',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '14px',
    fontWeight: 700,
    color: '#334155',
  },
  input: {
    minHeight: '46px',
    borderRadius: '12px',
    border: '1px solid #cbd5e1',
    padding: '10px 14px',
    fontSize: '15px',
    outline: 'none',
    boxSizing: 'border-box',
    background: '#ffffff',
  },
  actions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    marginTop: '8px',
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
}

export default ClientCreateModal
