import { useEffect, useRef, useState } from 'react'

const API_BASE = 'http://localhost:3001/api/electricity'

export default function ElectricityPage() {
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState('')
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [search, setSearch] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setIsLoading(true)
    setError('')
    try {
      const res = await fetch(API_BASE)
      if (!res.ok) throw new Error('Грешка при зареждане.')
      const json = await res.json()
      setData(json)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleFileChange(e) {
    const file = e.target.files[0]
    if (!file) return

    setIsUploading(true)
    setError('')
    setUploadSuccess(false)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) throw new Error('Грешка при качване на файла.')
      setUploadSuccess(true)
      await loadData()
    } catch (err) {
      setError(err.message)
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const sectionStyle = {
    background: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
    overflow: 'hidden',
    marginBottom: '24px',
  }

  const sectionHeaderStyle = {
    padding: '14px 20px',
    fontWeight: 700,
    fontSize: '15px',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  }

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '14px',
  }

  const thStyle = {
    padding: '10px 16px',
    textAlign: 'left',
    fontWeight: 700,
    fontSize: '12px',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    background: '#f8fafc',
    borderBottom: '1px solid #e2e8f0',
    whiteSpace: 'nowrap',
  }

  const tdStyle = {
    padding: '10px 16px',
    borderBottom: '1px solid #f1f5f9',
    color: '#1e293b',
    fontSize: '13px',
  }

  const tdPriceStyle = {
    ...tdStyle,
    fontWeight: 700,
    color: '#0f766e',
    textAlign: 'right',
  }

  function renderSection(title, icon, items, nameLabel) {
    return (
      <div style={sectionStyle}>
        <div style={{ ...sectionHeaderStyle }}>
          <span>{icon}</span>
          <span>{title}</span>
          <span style={{ marginLeft: 'auto', fontSize: '12px', color: '#94a3b8', fontWeight: 400 }}>
            {items.length} записа
          </span>
        </div>
        {items.length === 0 ? (
          <div style={{ padding: '20px', color: '#94a3b8', fontSize: '13px', textAlign: 'center' }}>
            Няма данни
          </div>
        ) : (
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>{nameLabel}</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Такса (€)</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#fafafa' }}>
                  <td style={tdStyle}>{item.name || '—'}</td>
                  <td style={tdPriceStyle}>{Number(item.price).toFixed(2)} €</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td style={{ ...tdStyle, fontWeight: 700, borderTop: '2px solid #e2e8f0' }}>
                  Общо
                </td>
                <td style={{ ...tdPriceStyle, borderTop: '2px solid #e2e8f0' }}>
                  {items.reduce((sum, item) => sum + Number(item.price || 0), 0).toFixed(2)} €
                </td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    )
  }

  function filterItems(items) {
    if (!search.trim()) return items
    const term = search.trim().toLowerCase()
    return items.filter(item =>
      item.name && item.name.toLowerCase().includes(term)
    )
  }

  return (
    <div style={{ padding: '28px 36px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '26px', fontWeight: 800, color: '#0f172a' }}>
            Такса-Ток
          </h1>
          {data?.uploadedAt ? (
            <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#94a3b8' }}>
              Последно качен файл: {new Date(data.uploadedAt).toLocaleString('bg-BG')}
            </p>
          ) : null}
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Търси по име..."
            style={{
              padding: '9px 14px',
              borderRadius: '10px',
              border: '1px solid #d1d5db',
              fontSize: '14px',
              outline: 'none',
              width: '200px',
              boxSizing: 'border-box',
              color: '#1e293b',
              background: '#ffffff',
              boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
            }}
            onFocus={e => e.target.style.borderColor = '#0f766e'}
            onBlur={e => e.target.style.borderColor = '#d1d5db'}
          />
          {uploadSuccess ? (
            <span style={{ fontSize: '13px', color: '#15803d', fontWeight: 600 }}>
              ✓ Файлът е качен успешно
            </span>
          ) : null}
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileChange}
            style={{ display: 'none' }}
            id="electricity-upload"
          />
          <label
            htmlFor="electricity-upload"
            style={{
              padding: '10px 20px',
              borderRadius: '10px',
              border: 'none',
              background: isUploading
                ? '#d1d5db'
                : 'linear-gradient(135deg, #0f766e, #14532d)',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: 700,
              cursor: isUploading ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              whiteSpace: 'nowrap',
            }}
          >
            {isUploading ? 'Качване...' : ' Качи Excel файл'}
          </label>
        </div>
      </div>

      {error ? (
        <div
          style={{
            color: '#991b1b',
            background: '#fee2e2',
            borderRadius: '8px',
            padding: '12px 16px',
            marginBottom: '20px',
            fontSize: '14px',
          }}
        >
          {error}
        </div>
      ) : null}

      {isLoading ? (
        <div style={{ color: '#94a3b8', fontSize: '14px', textAlign: 'center', padding: '40px' }}>
          Зареждане...
        </div>
      ) : !data || !data.uploadedAt ? (
        <div style={{ color: '#94a3b8', fontSize: '14px', textAlign: 'center', padding: '40px' }}>
          Все още няма качен файл. Качете Excel файл, за да видите данните.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '16px' }}>
          {renderSection('Складове', '', filterItems(data.warehouses || []), 'Склад')}
          {renderSection('Павилиони', '', filterItems(data.pavilions || []), 'Павилион')}
          {renderSection('Паркоместа', '️', filterItems(data.parking || []), 'Паркомясто')}
          {renderSection('Сутерен-складове', '️', filterItems(data.swarehouses || []), 'С-Склад')}
        </div>
      )}
    </div>
  )
}
