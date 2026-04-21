import { useEffect, useState } from 'react'
import ClientCreateModal from '../../../components/clients/ClientCreateModal.jsx'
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
  paymentDate: '',
  indexation: false,
  tags: [],
  lastIndexationUpdateDate: null,
  tariffChangeDate: null,
}

const firstColumnFieldNames = [
  'tenantId',
  'pavilionId',
  'isIndefinite',
  'startDate',
  'endDate',
  'indexation',
]

function PavilionRelationForm({ selectedRelationType, onCancel }) {
  const [companies, setCompanies] = useState([])
  const [pavilions, setPavilions] = useState([])
  const [form, setForm] = useState({
    ...initialForm,
    mainContractType: selectedRelationType || initialForm.mainContractType,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isClientModalOpen, setIsClientModalOpen] = useState(false)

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

  async function loadCompanies(selectedCompanyId) {
    const companiesResponse = await fetch('http://localhost:3001/api/companies')

    if (!companiesResponse.ok) {
      throw new Error('Failed to load from data.')
    }

    const companiesData = await companiesResponse.json()
    setCompanies(Array.isArray(companiesData) ? companiesData : [])

    if (selectedCompanyId) {
      setForm((current) => ({
        ...current,
        tenantId: selectedCompanyId,
      }))
    }
  }

  function handleFieldChange(event) {
    const { name, value, type, checked } = event.target

    setForm((current) => {
      if (type === 'checkbox') {
        if (name === 'isIndefinite') {
          return {
            ...current,
            [name]: checked,
            endDate: checked ? '' : current.endDate,
          }
        }

        return {
          ...current,
          [name]: checked,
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

  function handleOpenClientModal() {
    setIsClientModalOpen(true)
  }

  function handleCloseClientModal() {
    setIsClientModalOpen(false)
  }

  async function handleClientCreated(createdCompany) {
    try {
      await loadCompanies(createdCompany.id)
      setIsClientModalOpen(false)
    } catch (error) {
      setErrorMessage(error.message)
      setIsClientModalOpen(false)
    }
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
          tariffNoVAT: form.tariffVAT
            ? Math.round((Number(form.tariffVAT) / 1.2) * 100) / 100
            : 0,
          waterFeeVAT: Number(form.waterFeeVAT),
          waterFeeNoVAT: form.waterFeeVAT
            ? Math.round((Number(form.waterFeeVAT) / 1.2) * 100) / 100
            : 0,
          hygieneFeeVAT: Number(form.hygieneFeeVAT),
          hygieneFeeNoVAT: form.hygieneFeeVAT
            ? Math.round((Number(form.hygieneFeeVAT) / 1.2) * 100) / 100
            : 0,
          paymentDate: Number(form.paymentDate),
          indexation: Boolean(form.indexation),
          currentIndexation: null,
          tags: [],
          lastIndexationUpdateDate: null,
          tariffChangeDate: today,
        }),
      })

      if (!response.ok) {
        throw new Error('Неуспешно записване на договора.')
      }

      await response.json()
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

  function renderField(field) {
    if (field.name === 'endDate' && form.isIndefinite) {
      return null
    }

    if (field.type === 'checkbox') {
      if (field.name === 'indexation') {
        return (
          <label key={field.name} style={styles.checkboxRowReversed}>
            <span style={styles.label}>{field.label}</span>
            <input
              name={field.name}
              type="checkbox"
              checked={Boolean(form.indexation)}
              onChange={handleFieldChange}
            />
          </label>
        )
      }

      return (
        <label key={field.name} style={styles.checkboxRow}>
          <input
            name={field.name}
            type="checkbox"
            checked={Boolean(form[field.name])}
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
          {field.name === 'tenantId' ? (
            <button
              style={styles.inlineClientButton}
              type="button"
              onClick={handleOpenClientModal}
              onMouseEnter={(event) => {
                event.currentTarget.style.textDecoration = 'underline'
              }}
              onMouseLeave={(event) => {
                event.currentTarget.style.textDecoration = 'none'
              }}
            >
              {'+Добави нов клиент'}
            </button>
          ) : null}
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
  }

  const firstColumnFields = pavilionFormConfig.fields.filter((field) =>
    firstColumnFieldNames.includes(field.name),
  )
  const secondColumnFields = pavilionFormConfig.fields.filter(
    (field) => !firstColumnFieldNames.includes(field.name),
  )

  return (
    <div style={styles.modal} role="dialog" aria-modal="true">
      <div style={styles.header}>
        <h2 style={styles.title}>{pavilionFormConfig.title}</h2>
      </div>

      <form style={styles.form} onSubmit={handleSubmit}>
        <div style={styles.fieldsGrid}>
          <div style={styles.fieldsColumn}>{firstColumnFields.map(renderField)}</div>
          <div style={styles.fieldsColumn}>{secondColumnFields.map(renderField)}</div>
        </div>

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

      {isClientModalOpen ? (
        <ClientCreateModal
          onCancel={handleCloseClientModal}
          onSuccess={handleClientCreated}
        />
      ) : null}
    </div>
  )
}

const styles = {
  modal: {
    width: '90vw',
    minWidth: '640px',
    maxWidth: '880px',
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
  fieldsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  fieldsColumn: {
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
  inlineClientButton: {
    alignSelf: 'flex-start',
    padding: 0,
    marginTop: '2px',
    border: 'none',
    background: 'transparent',
    color: '#2563eb',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    textDecoration: 'none',
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  checkboxRowReversed: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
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
