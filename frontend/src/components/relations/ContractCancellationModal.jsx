import { useEffect, useState } from 'react'

function ContractCancellationModal({ isSubmitting, onCancel, onSubmit }) {
  const [endDate, setEndDate] = useState('')
  const [description, setDescription] = useState('')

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

  async function handleSubmit(event) {
    event.preventDefault()
    await onSubmit?.({
      endDate,
      description: description.trim(),
    })
  }

  return (
    <div style={styles.overlay} onClick={handleOverlayClick} role="presentation">
      <div style={styles.modal} role="dialog" aria-modal="true" aria-labelledby="notice-modal-title">
        <div style={styles.header}>
          <h2 id="notice-modal-title" style={styles.title}>
            {'Активирай предизвестие'}
          </h2>
        </div>

        <form style={styles.form} onSubmit={handleSubmit}>
          <label style={styles.field}>
            <span style={styles.label}>{'Крайна дата'}</span>
            <input
              required
              style={styles.input}
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </label>

          <label style={styles.field}>
            <span style={styles.label}>{'Основание'}</span>
            <textarea
              rows={4}
              style={styles.textarea}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>

          <div style={styles.actions}>
            <button
              disabled={isSubmitting}
              onClick={onCancel}
              style={styles.secondaryButton}
              type="button"
            >
              {'Отказ'}
            </button>
            <button disabled={isSubmitting} style={styles.primaryButton} type="submit">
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
    zIndex: 1100,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
  },
  modal: {
    width: '100%',
    maxWidth: '520px',
    background: '#ffffff',
    borderRadius: '18px',
    boxShadow: '0 24px 80px rgba(15, 23, 42, 0.2)',
    padding: '24px',
    boxSizing: 'border-box',
  },
  header: {
    marginBottom: '20px',
  },
  title: {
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
    boxSizing: 'border-box',
  },
  textarea: {
    borderRadius: '12px',
    border: '1px solid #cbd5e1',
    padding: '10px 14px',
    fontSize: '15px',
    fontFamily: 'inherit',
    resize: 'vertical',
    boxSizing: 'border-box',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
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
}

export default ContractCancellationModal
