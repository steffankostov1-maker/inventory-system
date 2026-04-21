import { useEffect, useState } from 'react'
import ClientCreateModal from '../../../components/clients/ClientCreateModal.jsx'
import parkingFormConfig from '../../../config/forms/parkingForm.config.js'

const initialForm = {
  tenantId: '',
  parkingSpotId: '',
  mainType: 'Паркинг',
  contractType: 'Паркинг',
  isIndefinite: false,
  startDate: '',
  endDate: '',
  tariffWithVAT: '',
  hygieneFeeVAT: '',
  hygieneFeeNoVAT: '',
  paymentCycleDays: '',
}

const firstColumnFieldNames = [
  'tenantId',
  'parkingSpotId',
  'contractType',
  'isIndefinite',
  'startDate',
  'endDate',
]

function ParkingRelationForm({ selectedRelationType, onCancel }) {
  const [companies, setCompanies] = useState([])
  const [parkingSpots, setParkingSpots] = useState([])
  const [form, setForm] = useState({
    ...initialForm,
    mainType: selectedRelationType || initialForm.mainType,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isClientModalOpen, setIsClientModalOpen] = useState(false)

  useEffect(() => {
    setForm((current) => ({
      ...current,
      mainType: selectedRelationType || 'Паркинг',
    }))
  }, [selectedRelationType])

  useEffect(() => {
    let isMounted = true

    async function loadFormData() {
      try {
        const [companiesResponse, parkingResponse] = await Promise.all([
          fetch('http://localhost:3001/api/companies'),
          fetch('http://localhost:3001/api/parking'),
        ])

        if (!companiesResponse.ok || !parkingResponse.ok) {
          throw new Error('Failed to load from data.')
        }

        const [companiesData, parkingData] = await Promise.all([
          companiesResponse.json(),
          parkingResponse.json(),
        ])

        if (isMounted) {
          setCompanies(companiesData)
          setParkingSpots(parkingData)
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
      mainType: selectedRelationType || 'Паркинг',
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

    try {
      const response = await fetch('http://localhost:3001/api/relations/parking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tenantId: form.tenantId,
          parkingSpotId: form.parkingSpotId,
          mainType: form.mainType,
          contractType: form.contractType,
          isIndefinite: form.isIndefinite,
          startDate: form.startDate,
          endDate: form.isIndefinite ? '' : form.endDate || '',
          tariffWithVAT: Number(form.tariffWithVAT),
          hygieneFeeVAT: Number(form.hygieneFeeVAT),
          hygieneFeeNoVAT: Number(form.hygieneFeeNoVAT),
          paymentCycleDays: form.paymentCycleDays
            ? Number(form.paymentCycleDays)
            : null,
          indexations: null,
          tags: [],
          lastIndexationUpdateDate: null,
        }),
      })

      if (!response.ok) {
        throw new Error('Неуспешно записване на договора.')
      }

      await response.json()
      setForm({
        ...initialForm,
        mainType: selectedRelationType || 'Паркинг',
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

    if (field.name === 'parkingSpotId') {
      return parkingSpots.map((parkingSpot) => ({
        value: parkingSpot.id,
        label: parkingSpot.id,
      }))
    }

    return (field.options || []).map((option) => ({
      value: option,
      label: option,
    }))
  }

  function renderField(field) {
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

  const firstColumnFields = parkingFormConfig.fields.filter((field) =>
    firstColumnFieldNames.includes(field.name),
  )
  const secondColumnFields = parkingFormConfig.fields.filter(
    (field) => !firstColumnFieldNames.includes(field.name),
  )

  return (
    <div style={styles.modal} role="dialog" aria-modal="true">
      <div style={styles.header}>
        <h2 style={styles.title}>{parkingFormConfig.title}</h2>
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
            {parkingFormConfig.cancelLabel}
          </button>
          <button style={styles.primaryButton} type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Записване...' : parkingFormConfig.submitLabel}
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

export default ParkingRelationForm
