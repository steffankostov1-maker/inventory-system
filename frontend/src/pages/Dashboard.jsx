import React, { useEffect, useState } from 'react'
import './Dashboard.css'

const COLS_Y19 = 43; const COLS_Y19_EXTRA = 14
const COLS_Y16 = 53; const COLS_Y16_EXTRA = 13
const COLS_Y15 = 53; const COLS_Y15_EXTRA = 13
const COLS_Y12 = 47
const COLS_Y11 = 47
const COLS_Y8 = 57
const COLS_Y7 = 58
const COLS_Y4 = 46
const COLS_Y1 = 61

const DATA_Y_TO_LABEL = {
  0: 19, 1: 18, 2: 17, 3: 16, 4: 15,
  5: 14, 6: 13, 7: 12, 8: 11, 9: 10,
  10: 9, 11: 8, 12: 7, 13: 6, 14: 5,
  15: 4, 16: 3, 17: 2, 18: 1,
}

export default function Dashboard() {
  const [filter, setFilter] = useState(null)
  const [filterOpen, setFilterOpen] = useState(false)

  function isBlue(dataX, dataY) {
    const y = DATA_Y_TO_LABEL[dataY]
    const x = dataX + 1

    if (y === 1) return true
    if (y === 3) return true
    if (y === 7 && ((x >= 1 && x <= 58) || x === 62)) return true
    if (y === 8 && ((x >= 1 && x <= 57) || x === 69)) return true
    if (y === 9 && x === 4) return true
    if (y === 10 && x === 4) return true
    if (y === 13 && (x === 2 || x === 3)) return true
    if (y === 15) return true
    if (y === 16) return true

    return false
  }

  function getCellClassName(dataX, dataY) {
    const blue = isBlue(dataX, dataY)
    if (filter === null) {
      return `grid-cell${blue ? ' grid-cell--blue' : ''}`
    }
    if (filter === 'parking') {
      return blue ? 'grid-cell grid-cell--blue' : 'grid-cell grid-cell--ghost'
    }
    if (filter === 'pavilion') {
      return !blue ? 'grid-cell' : 'grid-cell grid-cell--ghost'
    }
    return `grid-cell${blue ? ' grid-cell--blue' : ''}`
  }

  useEffect(() => {
    if (!filterOpen) return

    function handleClickOutside(e) {
      if (!e.target.closest('.filter-container')) {
        setFilterOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [filterOpen])

  function handleCellClick(event) {
    const x = Number(event.currentTarget.getAttribute('data-x')) + 1
    const dataY = Number(event.currentTarget.getAttribute('data-y'))
    const y = DATA_Y_TO_LABEL[dataY] ?? dataY
    console.log(`X: ${x}, Y: ${y}`)
  }

  return (
    <div className="dashboard">
      {/* Filter button - top right */}
      <div className="filter-container">
        <button
          className="filter-button"
          onClick={() => setFilterOpen((prev) => !prev)}
          title="Филтър"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          {filter !== null && <span className="filter-active-dot" />}
        </button>

        {filterOpen && (
          <div className="filter-dropdown">
            <button
              className={`filter-option${filter === null ? ' filter-option--active' : ''}`}
              onClick={() => { setFilter(null); setFilterOpen(false) }}
            >
              Всички
            </button>
            <button
              className={`filter-option${filter === 'parking' ? ' filter-option--active' : ''}`}
              onClick={() => { setFilter('parking'); setFilterOpen(false) }}
            >
              Паркоместа
            </button>
            <button
              className={`filter-option${filter === 'pavilion' ? ' filter-option--active' : ''}`}
              onClick={() => { setFilter('pavilion'); setFilterOpen(false) }}
            >
              Павилиони
            </button>
          </div>
        )}
      </div>

      <h1>Карта</h1>

      <div className="street-label">ул.Амстердам</div>

      {/* Y19 - real, 43 + 14 extra */}
      <div className="grid-row-wrapper row-gap-after">
        <div className="grid grid-y19">
          {Array.from({ length: COLS_Y19 }).map((_, i) => (
            <button key={`y19-${i}`} className={getCellClassName(i, 0)} data-x={i} data-y={0} onClick={handleCellClick} />
          ))}
        </div>
        <div className="grid grid-y19-extra">
          {Array.from({ length: COLS_Y19_EXTRA }).map((_, i) => (
            <button key={`y19e-${i}`} className={getCellClassName(COLS_Y19 + i, 0)} data-x={COLS_Y19 + i} data-y={0} onClick={handleCellClick} />
          ))}
        </div>
      </div>

      {/* Y18 - empty placeholder */}
      <div className="grid-row-wrapper row-flush">
        <div className="grid grid-y18" />
      </div>

      {/* Y17 - empty placeholder, gap after */}
      <div className="grid-row-wrapper row-gap-after">
        <div className="grid grid-y17" />
      </div>

      {/* Y16 - real, 53 + 13 extra, flush with Y15 */}
      <div className="grid-row-wrapper row-flush">
        <div className="grid grid-y16">
          {Array.from({ length: COLS_Y16 }).map((_, i) => (
            <button key={`y16-${i}`} className={getCellClassName(i, 3)} data-x={i} data-y={3} onClick={handleCellClick} />
          ))}
        </div>
        <div className="grid grid-y16-extra">
          {Array.from({ length: COLS_Y16_EXTRA }).map((_, i) => (
            <button key={`y16e-${i}`} className={getCellClassName(COLS_Y16 + i, 3)} data-x={COLS_Y16 + i} data-y={3} onClick={handleCellClick} />
          ))}
        </div>
      </div>

      {/* Y15 - real, 53 + 13 extra, gap after */}
      <div className="grid-row-wrapper row-gap-after">
        <div className="grid grid-y15">
          {Array.from({ length: COLS_Y15 }).map((_, i) => (
            <button key={`y15-${i}`} className={getCellClassName(i, 4)} data-x={i} data-y={4} onClick={handleCellClick} />
          ))}
        </div>
        <div className="grid grid-y15-extra">
          {Array.from({ length: COLS_Y15_EXTRA }).map((_, i) => (
            <button key={`y15e-${i}`} className={getCellClassName(COLS_Y15 + i, 4)} data-x={COLS_Y15 + i} data-y={4} onClick={handleCellClick} />
          ))}
        </div>
      </div>

      {/* Y14 - empty placeholder */}
      <div className="grid-row-wrapper row-flush">
        <div className="grid grid-y14" />
      </div>

      {/* Y13 - single cells */}
      <div className="grid-row-wrapper row-flush">
        <div className="grid-single-cell" style={{ marginLeft: '976px' }}>
          <button className={getCellClassName(0, 6)} data-x={0} data-y={6} onClick={handleCellClick} />
        </div>
        <div className="grid grid-y13-x2">
          <button className={getCellClassName(1, 6)} data-x={1} data-y={6} onClick={handleCellClick} />
        </div>
        <div className="grid grid-y13-x3">
          <button className={getCellClassName(2, 6)} data-x={2} data-y={6} onClick={handleCellClick} />
        </div>
      </div>

      {/* Y12 - real, 47 cells, plus single cell X:48, plus single cell X:49 */}
      <div className="grid-row-wrapper row-flush">
        <div className="grid grid-y12">
          {Array.from({ length: COLS_Y12 }).map((_, i) => (
            <button key={`y12-${i}`} className={getCellClassName(i, 7)} data-x={i} data-y={7} onClick={handleCellClick} />
          ))}
        </div>
        <div className="grid grid-single-cell">
          <button className={getCellClassName(47, 7)} data-x={47} data-y={7} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell-gap">
          <button className={getCellClassName(48, 7)} data-x={48} data-y={7} onClick={handleCellClick} />
        </div>
      </div>

      {/* Y11 - real, 47 cells, X:48, X:49, then X:50 directly above X:3,Y10, plus X:51 */}
      <div className="grid-row-wrapper row-gap-after">
        <div className="grid grid-y11">
          {Array.from({ length: COLS_Y11 }).map((_, i) => (
            <button key={`y11-${i}`} className={getCellClassName(i, 8)} data-x={i} data-y={8} onClick={handleCellClick} />
          ))}
        </div>
        <div className="grid grid-single-cell">
          <button className={getCellClassName(47, 8)} data-x={47} data-y={8} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell-gap">
          <button className={getCellClassName(48, 8)} data-x={48} data-y={8} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '114px' }}>
          <button className={getCellClassName(49, 8)} data-x={49} data-y={8} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '48px' }}>
          <button className={getCellClassName(50, 8)} data-x={50} data-y={8} onClick={handleCellClick} />
        </div>
      </div>

      {/* Y10 - X:1 at 976px, X:2 at 1008px, X:3 at 1136px, X:4 at 1200px */}
      <div className="grid-row-wrapper row-flush">
        <div className="grid-single-cell" style={{ marginLeft: '976px' }}>
          <button className={getCellClassName(0, 9)} data-x={0} data-y={9} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '16px' }}>
          <button className={getCellClassName(1, 9)} data-x={1} data-y={9} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '112px' }}>
          <button className={getCellClassName(2, 9)} data-x={2} data-y={9} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '48px' }}>
          <button className={getCellClassName(3, 9)} data-x={3} data-y={9} onClick={handleCellClick} />
        </div>
      </div>

      {/* Y9 - X:1 at 976px, X:2 at 1008px, X:3 at 1136px, X:4 at 1200px */}
      <div className="grid-row-wrapper row-flush">
        <div className="grid-single-cell" style={{ marginLeft: '976px' }}>
          <button className={getCellClassName(0, 10)} data-x={0} data-y={10} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '16px' }}>
          <button className={getCellClassName(1, 10)} data-x={1} data-y={10} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '112px' }}>
          <button className={getCellClassName(2, 10)} data-x={2} data-y={10} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '48px' }}>
          <button className={getCellClassName(3, 10)} data-x={3} data-y={10} onClick={handleCellClick} />
        </div>
      </div>

      {/* Y8 - real, 57 cells, X:58, then X:59-X:68 starting under X:2,Y9, plus X:69 at 1200px */}
      <div className="grid-row-wrapper row-flush">
        <div className="grid grid-y8">
          {Array.from({ length: COLS_Y8 }).map((_, i) => (
            <button key={`y8-${i}`} className={getCellClassName(i, 11)} data-x={i} data-y={11} onClick={handleCellClick} />
          ))}
        </div>
        <div className="grid grid-single-cell">
          <button className={getCellClassName(57, 11)} data-x={57} data-y={11} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '14px' }}>
          <button className={getCellClassName(58, 11)} data-x={58} data-y={11} onClick={handleCellClick} />
        </div>
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={`y8-extra-${i}`} className="grid-single-cell" style={{ marginLeft: '0px' }}>
            <button className={getCellClassName(59 + i, 11)} data-x={59 + i} data-y={11} onClick={handleCellClick} />
          </div>
        ))}
        <div className="grid-single-cell" style={{ marginLeft: '34px' }}>
          <button className={getCellClassName(68, 11)} data-x={68} data-y={11} onClick={handleCellClick} />
        </div>
      </div>

      {/* Y7 - real, 58 cells, X:59, then X:60 under X:61,Y8, X:61 under X:68,Y8, plus X:62 at 1200px */}
      <div className="grid-row-wrapper row-gap-after">
        <div className="grid grid-y7">
          {Array.from({ length: COLS_Y7 }).map((_, i) => (
            <button key={`y7-${i}`} className={getCellClassName(i, 12)} data-x={i} data-y={12} onClick={handleCellClick} />
          ))}
        </div>
        <div className="grid grid-single-cell">
          <button className={getCellClassName(58, 12)} data-x={58} data-y={12} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '48px' }}>
          <button className={getCellClassName(59, 12)} data-x={59} data-y={12} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '78px' }}>
          <button className={getCellClassName(60, 12)} data-x={60} data-y={12} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '50px' }}>
          <button className={getCellClassName(61, 12)} data-x={61} data-y={12} onClick={handleCellClick} />
        </div>
      </div>

      {/* Y6 - X:1 at 976px, then X:2-X:10 starting at 1008px under X:59,Y8, plus X:11 at 1200px */}
      <div className="grid-row-wrapper row-flush">
        <div className="grid-single-cell" style={{ marginLeft: '976px' }}>
          <button className={getCellClassName(0, 13)} data-x={0} data-y={13} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '16px' }}>
          <button className={getCellClassName(1, 13)} data-x={1} data-y={13} onClick={handleCellClick} />
        </div>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={`y6-extra-${i}`} className="grid-single-cell" style={{ marginLeft: '0px' }}>
            <button className={getCellClassName(2 + i, 13)} data-x={2 + i} data-y={13} onClick={handleCellClick} />
          </div>
        ))}
        <div className="grid-single-cell" style={{ marginLeft: '0px' }}>
          <button className={getCellClassName(10, 13)} data-x={10} data-y={13} onClick={handleCellClick} />
        </div>
      </div>

      {/* Y5 - X:1 at 976px, X:2 at 1008px directly under X:2,Y6 */}
      <div className="grid-row-wrapper row-flush">
        <div className="grid-single-cell" style={{ marginLeft: '976px' }}>
          <button className={getCellClassName(0, 14)} data-x={0} data-y={14} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '16px' }}>
          <button className={getCellClassName(1, 14)} data-x={1} data-y={14} onClick={handleCellClick} />
        </div>
      </div>

      {/* Y4 - real, 46 cells, X:47 and X:48 unchanged */}
      <div className="grid-row-wrapper row-gap-after">
        <div className="grid grid-y4">
          {Array.from({ length: COLS_Y4 }).map((_, i) => (
            <button key={`y4-${i}`} className={getCellClassName(i, 15)} data-x={i} data-y={15} onClick={handleCellClick} />
          ))}
        </div>
        <div className="grid grid-single-cell">
          <button className={getCellClassName(46, 15)} data-x={46} data-y={15} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '14px' }}>
          <button className={getCellClassName(47, 15)} data-x={47} data-y={15} onClick={handleCellClick} />
        </div>
      </div>

      {/* Y3 - four cells starting under X:48,Y4 at 1008px */}
      <div className="grid-row-wrapper row-flush">
        {/* X:1,Y3 - starts at 1008px, directly under X:48,Y4 */}
        <div className="grid-single-cell" style={{ marginLeft: '1008px' }}>
          <button className={getCellClassName(0, 16)} data-x={0} data-y={16} onClick={handleCellClick} />
        </div>
        {/* X:2,Y3 - flush */}
        <div className="grid-single-cell" style={{ marginLeft: '0px' }}>
          <button className={getCellClassName(1, 16)} data-x={1} data-y={16} onClick={handleCellClick} />
        </div>
        {/* X:3,Y3 - flush */}
        <div className="grid-single-cell" style={{ marginLeft: '0px' }}>
          <button className={getCellClassName(2, 16)} data-x={2} data-y={16} onClick={handleCellClick} />
        </div>
        {/* X:4,Y3 - flush */}
        <div className="grid-single-cell" style={{ marginLeft: '0px' }}>
          <button className={getCellClassName(3, 16)} data-x={3} data-y={16} onClick={handleCellClick} />
        </div>
      </div>

      {/* Y2 - empty placeholder, flush with Y1 */}
      <div className="grid-row-wrapper row-flush">
        <div className="grid grid-y2" />
      </div>

      {/* Y1 - real, 61 cells, last row, plus X:61-X:77 */}
      <div className="grid-row-wrapper row-last">
        <div className="grid grid-y1">
          {Array.from({ length: COLS_Y1 }).map((_, i) => (
            <button key={`y1-${i}`} className={getCellClassName(i, 18)} data-x={i} data-y={18} onClick={handleCellClick} />
          ))}
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '30px' }}>
          <button className={getCellClassName(60, 18)} data-x={60} data-y={18} onClick={handleCellClick} />
        </div>
        <div className="grid-single-cell" style={{ marginLeft: '32px' }}>
          <button className={getCellClassName(61, 18)} data-x={61} data-y={18} onClick={handleCellClick} />
        </div>
        {Array.from({ length: 15 }).map((_, i) => (
          <div key={`y1-extra-${i}`} className="grid-single-cell" style={{ marginLeft: '0px' }}>
            <button className={getCellClassName(62 + i, 18)} data-x={62 + i} data-y={18} onClick={handleCellClick} />
          </div>
        ))}
      </div>

    </div>
  )
}
