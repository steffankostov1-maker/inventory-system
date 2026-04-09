import { useState } from 'react'
import RelationTypeDropdown from './components/relations/RelationTypeDropdown.jsx'
import ParkingRelationForm from './forms/relations/parking/ParkingRelationForm.jsx'
import PavilionRelationForm from './forms/relations/pavilion/PavilionRelationForm.jsx'

function App() {
  const [showDropdown, setShowDropdown] = useState(false)
  const [selectedRelationType, setSelectedRelationType] = useState(null)

  function handleButtonClick() {
    setShowDropdown(true)
  }

  function handleCloseDropdown() {
    setShowDropdown(false)
  }

  function handleSelectRelationType(relationType) {
    setSelectedRelationType(relationType)
    setShowDropdown(false)
    console.log(relationType)
  }

  function handleCloseForm() {
    setSelectedRelationType(null)
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <button
          style={styles.mainCreateButton}
          onClick={handleButtonClick}
          type="button"
          onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.92)')}
          onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        >
          <span style={styles.mainButtonGlow} />
          <span style={styles.mainCreateButtonText}>Създай нов договор</span>
        </button>

        {selectedRelationType === 'Паркинг' ? (
          <ParkingRelationForm
            selectedRelationType={selectedRelationType}
            onCancel={handleCloseForm}
          />
        ) : null}

        {selectedRelationType === 'Павилион' ? (
          <PavilionRelationForm
            selectedRelationType={selectedRelationType}
            onCancel={handleCloseForm}
          />
        ) : null}
      </div>

      {showDropdown ? (
        <RelationTypeDropdown
          selectedRelationType={selectedRelationType}
          onClose={handleCloseDropdown}
          onSelect={handleSelectRelationType}
        />
      ) : null}
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '24px',
    padding: '24px',
    boxSizing: 'border-box',
  },
  mainCreateButton: {
    width: '110px',
    height: '110px',
    borderRadius: '50%',
    border: 'none',
    background: 'radial-gradient(circle at 30% 30%, #4dafff, #0a66d6)',
    color: '#fff',
    fontSize: '13px',
    fontWeight: '700',
    cursor: 'pointer',
    textAlign: 'center',
    lineHeight: '1.2',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `
      inset 0 6px 12px rgba(255,255,255,0.35),
      inset 0 -10px 14px rgba(0,0,0,0.25),
      0 14px 28px rgba(10, 102, 214, 0.45)
    `,
    position: 'relative',
    overflow: 'hidden',
    transition: 'transform 0.15s ease, box-shadow 0.15s ease',
  },
  mainCreateButtonText: {
    textAlign: 'center',
    lineHeight: '1.2',
    position: 'relative',
    zIndex: 1,
  },
  mainButtonGlow: {
    position: 'absolute',
    top: '10%',
    left: '15%',
    width: '70%',
    height: '40%',
    background:
      'linear-gradient(to bottom, rgba(255,255,255,0.85), rgba(255,255,255,0.15))',
    borderRadius: '50%',
    filter: 'blur(2px)',
    opacity: 0.8,
  },
}

export default App
