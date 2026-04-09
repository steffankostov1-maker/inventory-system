import { useEffect, useState } from 'react'
import pavilionFormConfig from '../../../config/forms/pavilionForm.config.js'

const initialForm = {
  tenantId: '',
  pavilionId: '',
  mainContractType: 'Павилион',
  isIndefinite: false,
  startDate: '',
  endDate: '',
  tariffVAT: '',
  waterFeeVAT: '',
  hygieneFeeVAT: '',
  hygieneFeeNoVAT: '',
  paymentDate: '',
  indexation: null,
  tags: [],
  lastIndexationUpdateDate: null,
  tariffChangeDate: null,
}

function PavilionRelationForm({ selectedRelationType, onCancel }) {
  const [companies, setCompanies] = useState([])
  const [pavilions, setPavilions] = useState([])
  const [form, setForm] = useState({
    ...initialForm,
    mainContractType: selectedRelationType || initialForm.mainContractType,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    setForm((current) => ({
      ...current,
      mainContractType: selectedRelationType || 'Павилион',
    }))
  }, [selectedRelationType])

  useEffect(() => {
    let isMounted = true

    async function loadFormData() {
      try {
        const [companiesResponse, pavilionsResponse] = await Promise.all([
          fetch('http://localhost:3001/api/companies'),
          fetch('http://localhost:3001/api/properties/pavilions'),
        ])

        if (!companiesResponse.ok || !pavilionsResponse.ok) {
          throw new Error('Failed to load from data.')
        }

        const [companiesData, pavilionsData] = await Promise.all([
          companiesResponse.json(),
          pavilionsResponse.json(),
        ])

        if (isMounted) {
          setCompanies(companiesData)
          setPavilions(pavilionsData)
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(error.message)
        }
      }
    }

    loadFormData()

    return () => {
      isMounted = false
    }
  }, [])

  function handleFieldChange(event) {
    const { name, value, type, checked } = event.target

    setForm((current) => {
      if (type === 'checkbox') {
        return {
          ...current,
          [name]: checked,
          endDate: checked ? '' : current.endDate,
        }
      }

      return {
        ...current,
        [name]: value,
      }
    })
  }

  function handleCancel() {
    setForm({
      ...initialForm,
      mainContractType: selectedRelationType || 'Павилион',
    })
    setErrorMessage('')
    onCancel?.()
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setErrorMessage('')

    const today = new Date().toISOString().split('T')[0]

    try {
      const response = await fetch('http://localhost:3001/api/relations/pavilion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tenantId: form.tenantId,
          pavilionId: form.pavilionId,
          mainContractType: form.mainContractType,
          isIndefinite: form.isIndefinite,
          startDate: form.startDate,
          endDate: form.isIndefinite ? '' : form.endDate || '',
          tariffVAT: Number(form.tariffVAT),
          waterFeeVAT: Number(form.waterFeeVAT),
          hygieneFeeVAT: Number(form.hygieneFeeVAT),
          hygieneFeeNoVAT: Number(form.hygieneFeeNoVAT),
          paymentDate: Number(form.paymentDate),
          indexation: null,
          tags: [],
          lastIndexationUpdateDate: null,
          tariffChangeDate: today,
        }),
      })

      if (!response.ok) {
        throw new Error('Неуспешно записване на договора.')
      }

      const createdRelation = await response.json()
      console.log(createdRelation)
      setForm({
        ...initialForm,
        mainContractType: selectedRelationType || 'Павилион',
      })
      setIsSubmitting(false)
      onCancel?.()
    } catch (error) {
      setErrorMessage(error.message)
      setIsSubmitting(false)
    }
  }

  function getDropdownOptions(field) {
    if (field.name === 'tenantId') {
      return companies.map((company) => ({
        value: company.id,
        label: company.id,
      }))
    }

    if (field.name === 'pavilionId') {
      return pavilions.map((pavilion) => ({
        value: pavilion.id,
        label: pavilion.id,
      }))
    }

    return []
  }

  return (
    <div style={styles.modal} role="dialog" aria-modal="true">
      <div style={styles.header}>
        <h2 style={styles.title}>{pavilionFormConfig.title}</h2>
      </div>

      <form style={styles.form} onSubmit={handleSubmit}>
        {pavilionFormConfig.fields.map((field) => {
          if (field.name === 'endDate' && form.isIndefinite) {
            return null
          }

          if (field.type === 'checkbox') {
            return (
              <label key={field.name} style={styles.checkboxRow}>
                <input
                  name={field.name}
                  type="checkbox"
                  checked={form[field.name]}
                  onChange={handleFieldChange}
                />
                <span style={styles.label}>{field.label}</span>
              </label>
            )
          }

          if (field.type === 'dropdown') {
            const options = getDropdownOptions(field)

            return (
              <label key={field.name} style={styles.field}>
                <span style={styles.label}>{field.label}</span>
                <select
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleFieldChange}
                  style={styles.input}
                  required={field.required}
                >
                  {field.placeholder ? <option value="">{field.placeholder}</option> : null}
                  {options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            )
          }

          return (
            <label key={field.name} style={styles.field}>
              <span style={styles.label}>{field.label}</span>
              <input
                name={field.name}
                type={field.type}
                value={form[field.name]}
                onChange={handleFieldChange}
                style={styles.input}
                required={field.required && !(field.name === 'endDate' && form.isIndefinite)}
                min={field.min}
                step={field.step}
                placeholder={field.placeholder}
              />
            </label>
          )
        })}

        {errorMessage ? <div style={styles.error}>{errorMessage}</div> : null}

        <div style={styles.actions}>
          <button
            style={styles.secondaryButton}
            onClick={handleCancel}
            type="button"
            disabled={isSubmitting}
          >
            {pavilionFormConfig.cancelLabel}
          </button>
          <button style={styles.primaryButton} type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Записване...' : pavilionFormConfig.submitLabel}
          </button>
        </div>
      </form>
    </div>
  )
}

const styles = {
  modal: {
    width: '100%',
    maxWidth: '480px',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 24px 80px rgba(15, 23, 42, 0.2)',
    padding: '24px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    fontWeight: 600,
    color: '#374151',
  },
  input: {
    height: '44px',
    borderRadius: '10px',
    border: '1px solid #d1d5db',
    padding: '0 12px',
    fontSize: '15px',
    boxSizing: 'border-box',
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  error: {
    color: '#b91c1c',
    fontSize: '14px',
  },
  actions: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '12px',
    marginTop: '8px',
  },
  secondaryButton: {
    padding: '10px 16px',
    borderRadius: '6px',
    border: '1px solid #ccc',
    background: '#ffffff',
    color: '#111',
    cursor: 'pointer',
    fontSize: '14px',
  },
  primaryButton: {
    padding: '10px 16px',
    borderRadius: '6px',
    border: '1px solid #ccc',
    background: '#ffffff',
    color: '#111',
    cursor: 'pointer',
    fontSize: '14px',
  },
}

export default PavilionRelationForm
