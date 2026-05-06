import { useEffect, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  RELATION_TYPE_PARKING,
  RELATION_TYPE_PAVILION,
  RELATION_TYPE_SMALL_WAREHOUSE,
  RELATION_TYPE_WAREHOUSE,
} from './components/relations/RelationTypeDropdown.jsx'
import ParkingRelationForm from './forms/relations/parking/ParkingRelationForm.jsx'
import PavilionRelationForm from './forms/relations/pavilion/PavilionRelationForm.jsx'
import SWarehouseRelationForm from './forms/relations/s-warehouse/SWarehouseRelationForm.jsx'
import WarehouseRelationForm from './forms/relations/warehouse/WarehouseRelationForm.jsx'
import ContractCancellationModal from './components/relations/ContractCancellationModal.jsx'
import Dashboard from './pages/Dashboard.jsx'
import IndexationsPage from './pages/IndexationsPage.jsx'
import ClientsPage from './pages/ClientsPage.jsx'
import PaymentsPage from './pages/PaymentsPage.jsx'
import ElectricityPage from './pages/ElectricityPage.jsx'
import NewMap from './pages/NewMap.jsx'
import {
  appTableHeadCellStyle,
  appTableStyle,
  appTableWrapperStyle,
} from './styles/tableStyles.js'

const relationsApiUrl = 'http://localhost:3001/api/relations'
const companiesApiUrl = 'http://localhost:3001/api/companies'
const indexationsApiUrl = 'http://localhost:3001/api/indexations'

const relationTypeCards = [
  {
    value: RELATION_TYPE_PARKING,
    label: RELATION_TYPE_PARKING,
    icon: 'P',
    color: '#eff6ff',
    border: '#bfdbfe',
    hover: '#dbeafe',
    text: '#1d4ed8',
  },
  {
    value: RELATION_TYPE_PAVILION,
    label: RELATION_TYPE_PAVILION,
    icon: 'PA',
    color: '#f0fdf4',
    border: '#bbf7d0',
    hover: '#dcfce7',
    text: '#15803d',
  },
  {
    value: RELATION_TYPE_SMALL_WAREHOUSE,
    label: RELATION_TYPE_SMALL_WAREHOUSE,
    icon: 'SWH',
    color: '#fff7ed',
    border: '#fed7aa',
    hover: '#ffedd5',
    text: '#c2410c',
  },
  {
    value: RELATION_TYPE_WAREHOUSE,
    label: RELATION_TYPE_WAREHOUSE,
    icon: 'WH',
    color: '#faf5ff',
    border: '#e9d5ff',
    hover: '#f3e8ff',
    text: '#7e22ce',
  },
]

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [showDropdown, setShowDropdown] = useState(false)
  const [selectedRelationType, setSelectedRelationType] = useState(null)
  const [relations, setRelations] = useState([])
  const [companyMap, setCompanyMap] = useState({})
  const [isRelationsLoading, setIsRelationsLoading] = useState(true)
  const [relationsErrorMessage, setRelationsErrorMessage] = useState('')
  const [mostRecentIndexation, setMostRecentIndexation] = useState(null)
  const [selectedRelationForNotice, setSelectedRelationForNotice] = useState(null)
  const [isNoticeSubmitting, setIsNoticeSubmitting] = useState(false)
  const [hoveredNoticeRelationId, setHoveredNoticeRelationId] = useState(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const activePath = location.pathname

  useEffect(() => {
    loadContractsData()
  }, [])

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape') {
        if (selectedRelationType) {
          setSelectedRelationType(null)
          return
        }

        if (showDropdown) {
          setShowDropdown(false)
        }
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      window.removeEventListener('keydown', handleEscape)
    }
  }, [selectedRelationType, showDropdown])

  async function loadContractsData() {
    setIsRelationsLoading(true)
    setRelationsErrorMessage('')

    try {
      const [relationsData, companiesData, indexationsData] = await Promise.all([
        fetch(relationsApiUrl).then(async (response) => {
          if (!response.ok) {
            throw new Error(
              '\u041d\u0435\u0443\u0441\u043f\u0435\u0448\u043d\u043e \u0437\u0430\u0440\u0435\u0436\u0434\u0430\u043d\u0435 \u043d\u0430 \u0434\u043e\u0433\u043e\u0432\u043e\u0440\u0438\u0442\u0435.',
            )
          }

          return response.json()
        }),
        fetch(companiesApiUrl).then(async (response) => {
          if (!response.ok) {
            throw new Error(
              '\u041d\u0435\u0443\u0441\u043f\u0435\u0448\u043d\u043e \u0437\u0430\u0440\u0435\u0436\u0434\u0430\u043d\u0435 \u043d\u0430 \u0434\u043e\u0433\u043e\u0432\u043e\u0440\u0438\u0442\u0435.',
            )
          }

          return response.json()
        }),
        fetch(indexationsApiUrl)
          .then(async (response) => {
            if (!response.ok) {
              return []
            }

            return response.json()
          })
          .catch(() => []),
      ])
      const nextCompanyMap = {}
      const today = new Date().toISOString().split('T')[0]
      const latestIndexation = Array.isArray(indexationsData)
        ? indexationsData
            .filter((indexation) => {
              const dateValue =
                indexation.validFrom ??
                indexation.date ??
                indexation.scheduledDate ??
                indexation.createdAt ??
                indexation.createDate ??
                ''

              return (
                indexation?.value !== null &&
                indexation?.value !== undefined &&
                dateValue <= today
              )
            })
            .sort(
              (left, right) =>
                (
                  left.validFrom ??
                  left.date ??
                  left.scheduledDate ??
                  left.createdAt ??
                  left.createDate ??
                  ''
                ).localeCompare(
                  right.validFrom ??
                    right.date ??
                    right.scheduledDate ??
                    right.createdAt ??
                    right.createDate ??
                    '',
                ),
            )
            .at(-1) ?? null
        : null

      if (Array.isArray(companiesData)) {
        companiesData.forEach((company) => {
          nextCompanyMap[company.id] = company
        })
      }

      setRelations(Array.isArray(relationsData) ? relationsData : [])
      setCompanyMap(nextCompanyMap)
      setMostRecentIndexation(latestIndexation)
    } catch (error) {
      setRelationsErrorMessage(error.message)
      setMostRecentIndexation(null)
    } finally {
      setIsRelationsLoading(false)
    }
  }

  function handleButtonClick() {
    setShowDropdown(true)
    navigate('/contracts')
  }

  function handleCloseDropdown() {
    setShowDropdown(false)
  }

  function handleSelectRelationType(relationType) {
    setSelectedRelationType(relationType)
    setShowDropdown(false)
    navigate('/contracts')
  }

  function handleCloseForm() {
    setSelectedRelationType(null)
  }

  function openContractsPage() {
    navigate('/contracts')
    setShowDropdown(false)
  }

  function openIndexationsPage() {
    navigate('/indexations')
    setShowDropdown(false)
    setSelectedRelationType(null)
  }

  function openClientsPage() {
    navigate('/clients')
    setShowDropdown(false)
    setSelectedRelationType(null)
  }

  function openPaymentsPage() {
    navigate('/payments')
  }

  function openElectricityPage() {
    navigate('/electricity')
  }

  function openNewMapPage() {
    navigate('/new-map')
  }

  function openDashboardPage() {
    navigate('/')
    setShowDropdown(false)
    setSelectedRelationType(null)
  }

  function formatNoticeDate(dateValue) {
    if (!dateValue) {
      return '—'
    }

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) {
      return dateValue
    }

    return new Intl.DateTimeFormat('bg-BG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
      .formatToParts(date)
      .filter((part) => part.type !== 'literal')
      .map((part) => part.value)
      .join(' ')
  }

  function formatIndexationDate(isoString) {
    if (!isoString) {
      return '\u2014'
    }

    const date = new Date(isoString)

    if (Number.isNaN(date.getTime())) {
      return '\u2014'
    }

    return date.toLocaleDateString('bg-BG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  function getRelationPropertyId(relation) {
    return (
      relation.parkingSpotId ||
      relation.pavilionId ||
      relation.sWarehouseId ||
      relation.warehouseId ||
      relation.propertyId ||
      '—'
    )
  }

  function getRelationContractType(relation) {
    return relation.mainContractType || relation.contractType || '—'
  }

  function getRelationTariff(relation) {
    return relation.tariffWithVAT ?? relation.tariffVAT ?? '—'
  }

  function getBasePriceVAT(relation) {
    return relation.tariffVAT ?? relation.tariffWithVAT ?? null
  }

  function openContractCancellationModal(relation) {
    setSelectedRelationForNotice(relation)
  }

  function closeContractCancellationModal() {
    setSelectedRelationForNotice(null)
  }

  async function updateContractCancellation(relationId, payload) {
    const response = await fetch(`${relationsApiUrl}/${relationId}/contract-cancellation`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => null)
      throw new Error(
        errorData?.message || 'Неуспешно обновяване на предизвестието.',
      )
    }

    const updatedRelation = await response.json()

    setRelations((current) =>
      current.map((relation) => (relation.id === updatedRelation.id ? updatedRelation : relation)),
    )
  }

  async function handleContractCancellationSubmit({ endDate, description }) {
    if (!selectedRelationForNotice) {
      return
    }

    setIsNoticeSubmitting(true)
    setRelationsErrorMessage('')

    try {
      await updateContractCancellation(selectedRelationForNotice.id, {
        active: true,
        endDate,
        description,
      })
      closeContractCancellationModal()
    } catch (error) {
      setRelationsErrorMessage(error.message)
    } finally {
      setIsNoticeSubmitting(false)
    }
  }

  async function handleContractCancellationReset(relation) {
    const isConfirmed = window.confirm(
      'Сигурни ли сте, че искате да отмените предизвестието?',
    )

    if (!isConfirmed) {
      return
    }

    setRelationsErrorMessage('')

    try {
      await updateContractCancellation(relation.id, {
        active: false,
      })
    } catch (error) {
      setRelationsErrorMessage(error.message)
    }
  }

  async function handleDeleteRelation(id) {
    setIsDeleting(true)
    setDeleteError('')

    try {
      const response = await fetch(`${relationsApiUrl}/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const body = await response.json().catch(() => ({}))
        throw new Error(body.message || `HTTP ${response.status}`)
      }

      setRelations((current) => current.filter((relation) => relation.id !== id))
      setDeleteConfirmId(null)
    } catch (error) {
      console.error('Delete failed:', error)
      setDeleteError(error.message)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.navBar}>
          <button
            style={{
              ...styles.navButton,
              ...(activePath === '/' ? styles.navButtonActive : null),
            }}
            onClick={openDashboardPage}
            type="button"
          >
            {'\u041a\u0430\u0440\u0442\u0430'}
          </button>
          <button
            style={{
              ...styles.navButton,
              ...(activePath === '/contracts' ? styles.navButtonActive : null),
            }}
            onClick={openContractsPage}
            type="button"
          >
            {'\u0414\u043e\u0433\u043e\u0432\u043e\u0440\u0438'}
          </button>
          <button
            style={{
              ...styles.navButton,
              ...(activePath === '/indexations' ? styles.navButtonActive : null),
            }}
            onClick={openIndexationsPage}
            type="button"
          >
            {'\u0418\u043d\u0434\u0435\u043a\u0441\u0438\u0020\u0438\u0020\u0442\u0430\u043a\u0441\u0438'}
          </button>
          <button
            style={{
              ...styles.navButton,
              ...(activePath === '/clients' ? styles.navButtonActive : null),
            }}
            onClick={openClientsPage}
            type="button"
          >
            {'\u041a\u043b\u0438\u0435\u043d\u0442\u0438'}
          </button>
          <button
            style={{
              ...styles.navButton,
              ...(activePath === '/payments' ? styles.navButtonActive : null),
            }}
            onClick={openPaymentsPage}
            type="button"
          >
            {'\u041f\u043b\u0430\u0449\u0430\u043d\u0438\u044f'}
          </button>
          <button
            style={{
              ...styles.navButton,
              ...(activePath === '/electricity' ? styles.navButtonActive : null),
            }}
            onClick={openElectricityPage}
            type="button"
          >
            {'\u0422\u0430\u043a\u0441\u0430-\u0422\u043e\u043a'}
          </button>
          <button
            style={{
              ...styles.navButton,
              ...(activePath === '/new-map' ? styles.navButtonActive : null),
            }}
            onClick={openNewMapPage}
            type="button"
          >
            {'\u041d\u043e\u0432\u0430\u0020\u041a\u0430\u0440\u0442\u0430'}
          </button>
        </div>

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route
            path="/contracts"
            element={
              <section style={styles.contractsSection}>
                <div style={styles.contractsToolbar}>
                  <button
                    style={styles.primaryButton}
                    onClick={handleButtonClick}
                    type="button"
                  >
                    {'\u0421\u044a\u0437\u0434\u0430\u0439 \u043d\u043e\u0432 \u0434\u043e\u0433\u043e\u0432\u043e\u0440'}
                  </button>
                </div>

                {mostRecentIndexation ? (
                  <div style={{ ...styles.indexationInfo, color: '#0f172a' }}>
                    {`\u0410\u043a\u0442\u0438\u0432\u043d\u0430 \u0438\u043d\u0434\u0435\u043a\u0441\u0430\u0446\u0438\u044f: ${mostRecentIndexation.value}% (\u043e\u0442 ${formatIndexationDate(
                      mostRecentIndexation.validFrom ??
                        mostRecentIndexation.date ??
                        mostRecentIndexation.scheduledDate ??
                        mostRecentIndexation.createdAt ??
                        mostRecentIndexation.createDate,
                    )})`}
                  </div>
                ) : (
                  <div style={{ ...styles.indexationInfo, color: '#94a3b8' }}>
                    {'\u041d\u044f\u043c\u0430 \u0430\u043a\u0442\u0438\u0432\u043d\u0430 \u0438\u043d\u0434\u0435\u043a\u0441\u0430\u0446\u0438\u044f'}
                  </div>
                )}

                {relationsErrorMessage ? (
                  <div style={styles.error}>{relationsErrorMessage}</div>
                ) : null}

                <div style={styles.tableCard}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.tableHeadCell}>
                          {'\u0418\u0414 \u043d\u0430 \u0434\u043e\u0433\u043e\u0432\u043e\u0440\u0430'}
                        </th>
                        <th style={styles.tableHeadCell}>{'\u041a\u043e\u043c\u043f\u0430\u043d\u0438\u044f'}</th>
                        <th style={styles.tableHeadCell}>
                          {'\u0422\u0438\u043f \u043f\u0430\u0440\u0446\u0435\u043b'}
                        </th>
                        <th style={styles.tableHeadCell}>
                          {'\u0418\u0414 \u043d\u0430 \u041f\u0430\u0440\u0446\u0435\u043b\u0430'}
                        </th>
                        <th style={styles.tableHeadCell}>
                          {'\u0411\u0430\u0437\u043e\u0432\u0430 \u0446\u0435\u043d\u0430 \u0441 \u0414\u0414\u0421'}
                        </th>
                        <th style={styles.tableHeadCell}>
                          {'\u041d\u0430\u0447\u0430\u043b\u0435\u043d \u0441\u0440\u043e\u043a'}
                        </th>
                        <th style={styles.tableHeadCell}>
                          {'\u041a\u0440\u0430\u0435\u043d \u0441\u0440\u043e\u043a'}
                        </th>
                        <th style={styles.tableHeadCell}>{'\u041f\u0440\u0435\u0434\u0438\u0437\u0432\u0435\u0441\u0442\u0438\u0435'}</th>
                        <th style={{ ...styles.tableHeadCell, whiteSpace: 'nowrap' }}>
                          {'\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u044f'}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {isRelationsLoading ? (
                        <tr>
                          <td style={styles.placeholderCell} colSpan={9}>
                            {'\u0417\u0430\u0440\u0435\u0436\u0434\u0430\u043d\u0435...'}
                          </td>
                        </tr>
                      ) : relations.length > 0 ? (
                        relations.map((relation, index) => (
                          <tr key={relation.id || relation.relationId || index}>
                            <td style={styles.tableCell}>{relation.id || '\u2014'}</td>
                            <td style={styles.tableCell}>
                              {companyMap[relation.tenantId]?.companyName || '\u2014'}
                            </td>
                            <td style={styles.tableCell}>
                              {getRelationContractType(relation)}
                            </td>
                            <td style={styles.tableCell}>{getRelationPropertyId(relation)}</td>
                            <td style={styles.tableCell}>
                              {getBasePriceVAT(relation) ?? '\u2014'}
                            </td>
                            <td style={styles.tableCell}>{relation.startDate || '\u2014'}</td>
                            <td style={styles.tableCell}>
                              {relation.endDate
                                ? relation.endDate
                                : '\u0411\u0435\u0437\u0441\u0440\u043e\u0447\u0435\u043d'}
                            </td>
                            <td style={styles.tableCell}>
                              {relation.contractCancellation?.active ? (
                                <div style={styles.noticeCell}>
                                  <span style={styles.noticeBadge}>
                                    {`Пуснато е предизвестие до ${formatNoticeDate(
                                      relation.contractCancellation.endDate,
                                    )}`}
                                  </span>
                                  <button
                                    style={styles.noticeResetButton}
                                    onClick={() => handleContractCancellationReset(relation)}
                                    type="button"
                                  >
                                    {'✕'}
                                  </button>
                                </div>
                              ) : (
                                <button
                                  style={{
                                    ...styles.noticeActivateButton,
                                    ...(hoveredNoticeRelationId === relation.id
                                      ? styles.noticeActivateButtonHover
                                      : null),
                                  }}
                                  onClick={() => openContractCancellationModal(relation)}
                                  onMouseEnter={() => setHoveredNoticeRelationId(relation.id)}
                                  onMouseLeave={() => setHoveredNoticeRelationId(null)}
                                  type="button"
                                >
                                  {'Активирай предизвестие'}
                                </button>
                              )}
                            </td>
                            <td style={{ ...styles.tableCell, whiteSpace: 'nowrap' }}>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirmId(relation.id)}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  padding: '5px 10px',
                                  borderRadius: '6px',
                                  border: '1px solid #fecaca',
                                  background: '#fff1f2',
                                  color: '#dc2626',
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  whiteSpace: 'nowrap',
                                }}
                                onMouseEnter={(event) => {
                                  event.currentTarget.style.background = '#fee2e2'
                                  event.currentTarget.style.borderColor = '#f87171'
                                }}
                                onMouseLeave={(event) => {
                                  event.currentTarget.style.background = '#fff1f2'
                                  event.currentTarget.style.borderColor = '#fecaca'
                                }}
                              >
                                {'\u0418\u0437\u0442\u0440\u0438\u0439'}
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td style={styles.placeholderCell} colSpan={9}>
                            {
                              '\u041d\u044f\u043c\u0430 \u0434\u043e\u0431\u0430\u0432\u0435\u043d\u0438 \u0434\u043e\u0433\u043e\u0432\u043e\u0440\u0438.'
                            }
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {selectedRelationType === RELATION_TYPE_PARKING ? (
                  <div
                    style={styles.modalOverlay}
                    onClick={handleCloseForm}
                    role="presentation"
                  >
                    <div onClick={(event) => event.stopPropagation()} role="presentation">
                      <ParkingRelationForm
                        selectedRelationType={selectedRelationType}
                        onCancel={handleCloseForm}
                      />
                    </div>
                  </div>
                ) : null}

                {selectedRelationType === RELATION_TYPE_PAVILION ? (
                  <div
                    style={styles.modalOverlay}
                    onClick={handleCloseForm}
                    role="presentation"
                  >
                    <div onClick={(event) => event.stopPropagation()} role="presentation">
                      <PavilionRelationForm
                        selectedRelationType={selectedRelationType}
                        onCancel={handleCloseForm}
                      />
                    </div>
                  </div>
                ) : null}

                {selectedRelationType === RELATION_TYPE_SMALL_WAREHOUSE ? (
                  <div
                    style={styles.modalOverlay}
                    onClick={handleCloseForm}
                    role="presentation"
                  >
                    <div onClick={(event) => event.stopPropagation()} role="presentation">
                      <SWarehouseRelationForm onCancel={handleCloseForm} />
                    </div>
                  </div>
                ) : null}

                {selectedRelationType === RELATION_TYPE_WAREHOUSE ? (
                  <div
                    style={styles.modalOverlay}
                    onClick={handleCloseForm}
                    role="presentation"
                  >
                    <div onClick={(event) => event.stopPropagation()} role="presentation">
                      <WarehouseRelationForm onCancel={handleCloseForm} />
                    </div>
                  </div>
                ) : null}
              </section>
            }
          />
          <Route path="/indexations" element={<IndexationsPage />} />
          <Route path="/clients" element={<ClientsPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
          <Route path="/electricity" element={<ElectricityPage />} />
          <Route path="/new-map" element={<NewMap />} />
        </Routes>
      </div>

      {showDropdown && activePath === '/contracts' ? (
        <div
          style={styles.relationTypeOverlay}
          onClick={handleCloseDropdown}
          role="presentation"
        >
          <div
            style={styles.relationTypePopup}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="relation-type-title"
          >
            <div>
              <h2 id="relation-type-title" style={styles.relationTypeTitle}>
                {'\u041d\u043e\u0432 \u0434\u043e\u0433\u043e\u0432\u043e\u0440'}
              </h2>
              <p style={styles.relationTypeSubtitle}>
                {'\u0418\u0437\u0431\u0435\u0440\u0435\u0442\u0435 \u0442\u0438\u043f \u043d\u0430 \u0434\u043e\u0433\u043e\u0432\u043e\u0440\u0430'}
              </p>
            </div>

            <div style={styles.relationTypeGrid}>
              {relationTypeCards.map((type) => {
                const isSelected = selectedRelationType === type.value

                return (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => handleSelectRelationType(type.value)}
                    style={{
                      ...styles.relationTypeCard,
                      background: type.color,
                      borderColor: isSelected ? type.text : type.border,
                      boxShadow: isSelected ? '0 8px 24px rgba(0,0,0,0.1)' : 'none',
                    }}
                    onMouseEnter={(event) => {
                      event.currentTarget.style.background = type.hover
                      event.currentTarget.style.borderColor = type.text
                      event.currentTarget.style.transform = 'translateY(-2px)'
                      event.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)'
                    }}
                    onMouseLeave={(event) => {
                      event.currentTarget.style.background = type.color
                      event.currentTarget.style.borderColor = isSelected ? type.text : type.border
                      event.currentTarget.style.transform = 'translateY(0)'
                      event.currentTarget.style.boxShadow = isSelected
                        ? '0 8px 24px rgba(0,0,0,0.1)'
                        : 'none'
                    }}
                  >
                    <span
                      style={{
                        ...styles.relationTypeIcon,
                        background: '#ffffff',
                        color: type.text,
                      }}
                    >
                      {type.icon}
                    </span>
                    <span style={{ ...styles.relationTypeLabel, color: type.text }}>
                      {type.label}
                    </span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={handleCloseDropdown}
              style={styles.relationTypeCancelButton}
            >
              {'\u041e\u0442\u043a\u0430\u0436\u0438'}
            </button>
          </div>
        </div>
      ) : null}

      {selectedRelationForNotice ? (
        <ContractCancellationModal
          isSubmitting={isNoticeSubmitting}
          onCancel={closeContractCancellationModal}
          onSubmit={handleContractCancellationSubmit}
        />
      ) : null}

      {deleteConfirmId && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 500,
            background: 'rgba(0,0,0,0.45)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => {
            if (!isDeleting) {
              setDeleteConfirmId(null)
              setDeleteError('')
            }
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '32px',
              maxWidth: '420px',
              width: '90vw',
              boxShadow: '0 24px 80px rgba(15,23,42,0.2)',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>
              {'\u0418\u0437\u0442\u0440\u0438\u0432\u0430\u043d\u0435 \u043d\u0430 \u0434\u043e\u0433\u043e\u0432\u043e\u0440'}
            </div>
            <div style={{ fontSize: '15px', color: '#475569', lineHeight: '1.5' }}>
              {'\u0421\u0438\u0433\u0443\u0440\u0435\u043d \u043b\u0438 \u0441\u0442\u0435, \u0447\u0435 \u0438\u0441\u043a\u0430\u0442\u0435 \u0434\u0430 \u0438\u0437\u0442\u0440\u0438\u0435\u0442\u0435 \u0442\u043e\u0437\u0438 \u0434\u043e\u0433\u043e\u0432\u043e\u0440?'}
              <br />
              <span style={{ fontWeight: 700, color: '#dc2626' }}>
                {'\u0422\u0430\u0437\u0438 \u043e\u043f\u0435\u0440\u0430\u0446\u0438\u044f \u0435 \u043d\u0435\u043e\u0431\u0440\u0430\u0442\u0438\u043c\u0430.'}
              </span>
              <br />
              {'\u0421\u0432\u044a\u0440\u0437\u0430\u043d\u043e\u0442\u043e \u043f\u043b\u0430\u0449\u0430\u043d\u0435 \u0441\u044a\u0449\u043e \u0449\u0435 \u0431\u044a\u0434\u0435 \u0438\u0437\u0442\u0440\u0438\u0442\u043e.'}
            </div>
            {deleteError && (
              <div style={{ color: '#dc2626', fontSize: '13px', fontWeight: 600 }}>
                {'\u0413\u0440\u0435\u0448\u043a\u0430'}: {deleteError}
              </div>
            )}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => {
                  setDeleteConfirmId(null)
                  setDeleteError('')
                }}
                disabled={isDeleting}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  background: '#ffffff',
                  color: '#374151',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {'\u041e\u0442\u043a\u0430\u0437'}
              </button>
              <button
                type="button"
                onClick={() => handleDeleteRelation(deleteConfirmId)}
                disabled={isDeleting}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  background: isDeleting ? '#d1d5db' : '#dc2626',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: 700,
                  cursor: isDeleting ? 'not-allowed' : 'pointer',
                }}
              >
                {isDeleting
                  ? '\u0418\u0437\u0442\u0440\u0438\u0432\u0430\u043d\u0435...'
                  : '\u0414\u0430, \u0438\u0437\u0442\u0440\u0438\u0439'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background:
      'radial-gradient(circle at top, rgba(45, 212, 191, 0.16), transparent 28%), linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%)',
  },
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: '24px',
    padding: '32px 24px 48px',
    boxSizing: 'border-box',
  },
  contractsSection: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    alignItems: 'flex-start',
  },
  contractsToolbar: {
    display: 'flex',
    justifyContent: 'flex-end',
    width: '100%',
  },
  navBar: {
    width: '100%',
    maxWidth: '980px',
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-start',
    flexWrap: 'wrap',
  },
  navButton: {
    padding: '12px 18px',
    borderRadius: '999px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'rgba(15, 23, 42, 0.12)',
    background: 'rgba(255, 255, 255, 0.76)',
    color: '#0f172a',
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer',
    backdropFilter: 'blur(10px)',
    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.08)',
  },
  navButtonActive: {
    background: '#0f172a',
    color: '#ffffff',
    borderColor: '#0f172a',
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
    whiteSpace: 'nowrap',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
  },
  tableCell: {
    padding: '16px 18px',
    borderTop: '1px solid #e2e8f0',
    color: '#0f172a',
    fontSize: '15px',
    verticalAlign: 'top',
  },
  noticeCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  noticeBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    minHeight: '32px',
    padding: '6px 10px',
    borderRadius: '999px',
    background: '#fef3c7',
    color: '#92400e',
    fontSize: '13px',
    fontWeight: 700,
    lineHeight: 1.4,
  },
  noticeActivateButton: {
    padding: '8px 12px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#facc15',
    borderRadius: '10px',
    background: '#facc15',
    color: '#111827',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 8px 18px rgba(202, 138, 4, 0.18)',
    transition: 'background-color 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease',
  },
  noticeActivateButtonHover: {
    background: '#eab308',
    borderColor: '#eab308',
    boxShadow: '0 10px 22px rgba(202, 138, 4, 0.24)',
  },
  noticeResetButton: {
    width: '28px',
    height: '28px',
    border: 'none',
    borderRadius: '999px',
    background: '#fee2e2',
    color: '#b91c1c',
    fontSize: '16px',
    fontWeight: 700,
    cursor: 'pointer',
    lineHeight: 1,
  },
  indexationInfo: {
    fontSize: '16px',
    fontWeight: 700,
    marginTop: '-8px',
    marginBottom: '12px',
  },
  placeholderCell: {
    padding: '24px 18px',
    borderTop: '1px solid #e2e8f0',
    color: '#64748b',
    textAlign: 'center',
    fontSize: '15px',
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    zIndex: 1000,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
  },
  relationTypeOverlay: {
    position: 'fixed',
    inset: 0,
    zIndex: 1000,
    background: 'rgba(0,0,0,0.45)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
  },
  relationTypePopup: {
    background: '#ffffff',
    borderRadius: '20px',
    padding: '32px',
    width: '100%',
    maxWidth: '520px',
    boxShadow: '0 24px 80px rgba(15,23,42,0.2)',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  relationTypeTitle: {
    margin: 0,
    fontSize: '22px',
    fontWeight: 800,
    color: '#0f172a',
  },
  relationTypeSubtitle: {
    margin: '6px 0 0',
    fontSize: '14px',
    color: '#94a3b8',
  },
  relationTypeGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '14px',
  },
  relationTypeCard: {
    minHeight: '148px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    padding: '28px 16px',
    borderRadius: '14px',
    borderWidth: '2px',
    borderStyle: 'solid',
    cursor: 'pointer',
    transition:
      'background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease',
    outline: 'none',
  },
  relationTypeIcon: {
    width: '52px',
    height: '52px',
    borderRadius: '999px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    lineHeight: 1,
    fontWeight: 800,
    boxShadow: '0 6px 16px rgba(15,23,42,0.08)',
  },
  relationTypeLabel: {
    fontSize: '16px',
    fontWeight: 700,
    letterSpacing: '0.01em',
  },
  relationTypeCancelButton: {
    alignSelf: 'center',
    padding: '8px 20px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    background: 'transparent',
    color: '#94a3b8',
    fontSize: '14px',
    cursor: 'pointer',
  },
}

export default App
