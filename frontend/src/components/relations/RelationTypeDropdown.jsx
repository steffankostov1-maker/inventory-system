export const RELATION_TYPE_PARKING = '\u041f\u0430\u0440\u043a\u0438\u043d\u0433'
export const RELATION_TYPE_PAVILION = '\u041f\u0430\u0432\u0438\u043b\u0438\u043e\u043d'
export const RELATION_TYPE_SMALL_WAREHOUSE = '\u0421-\u0441\u043a\u043b\u0430\u0434'
export const RELATION_TYPE_WAREHOUSE = '\u0421\u043a\u043b\u0430\u0434'

const relationTypes = [
  RELATION_TYPE_PARKING,
  RELATION_TYPE_PAVILION,
  RELATION_TYPE_SMALL_WAREHOUSE,
  RELATION_TYPE_WAREHOUSE,
]

function RelationTypeDropdown({ selectedRelationType, onClose, onSelect }) {
  return (
    <div style={styles.overlay} onClick={onClose} role="presentation">
      <div
        style={styles.popup}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="relation-type-title"
      >
        <div style={styles.header}>
          <h2 id="relation-type-title" style={styles.title}>
            {'\u0418\u0437\u0431\u0435\u0440\u0438 \u0442\u0438\u043f \u0434\u043e\u0433\u043e\u0432\u043e\u0440'}
          </h2>
          <button style={styles.closeButton} onClick={onClose} type="button">
            x
          </button>
        </div>

        <div style={styles.options}>
          {relationTypes.map((relationType) => {
            const isSelected = selectedRelationType === relationType

            return (
              <button
                key={relationType}
                style={{
                  ...styles.option,
                  ...(isSelected ? styles.optionSelected : {}),
                }}
                onClick={() => onSelect(relationType)}
                type="button"
              >
                {relationType}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

const styles = {
  overlay: {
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
  popup: {
    width: '100%',
    maxWidth: '420px',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 24px 80px rgba(15, 23, 42, 0.2)',
    padding: '24px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '20px',
  },
  title: {
    margin: 0,
    fontSize: '22px',
    color: '#111827',
  },
  closeButton: {
    border: 'none',
    backgroundColor: 'transparent',
    color: '#6b7280',
    fontSize: '26px',
    cursor: 'pointer',
    lineHeight: 1,
  },
  options: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  option: {
    width: '100%',
    border: '1px solid #d1d5db',
    borderRadius: '12px',
    backgroundColor: '#ffffff',
    padding: '14px 16px',
    fontSize: '16px',
    color: '#111827',
    cursor: 'pointer',
    textAlign: 'left',
  },
  optionSelected: {
    borderColor: '#007bff',
    backgroundColor: '#eff6ff',
  },
}

export default RelationTypeDropdown
