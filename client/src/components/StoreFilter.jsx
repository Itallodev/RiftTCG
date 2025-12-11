import { useState } from 'react'
import './StoreFilter.css'

function StoreFilter({ stores, selectedStores, onFilterChange }) {
  const [isOpen, setIsOpen] = useState(false)

  const handleToggle = (storeKey) => {
    if (selectedStores.includes(storeKey)) {
      onFilterChange(selectedStores.filter(s => s !== storeKey))
    } else {
      onFilterChange([...selectedStores, storeKey])
    }
  }

  const handleSelectAll = () => {
    if (selectedStores.length === stores.length) {
      onFilterChange([])
    } else {
      onFilterChange(stores.map(s => s.store))
    }
  }

  const storesWithResults = stores.filter(s => s.success && s.results.length > 0)

  return (
    <div className="store-filter">
      <button
        className="filter-toggle"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>Filtrar Lojas</span>
        <span className="filter-badge">
          {selectedStores.length > 0 ? selectedStores.length : storesWithResults.length} / {storesWithResults.length}
        </span>
        <span className={`arrow ${isOpen ? 'open' : ''}`}>▼</span>
      </button>

      {isOpen && (
        <div className="filter-dropdown">
          <div className="filter-header">
            <button className="filter-action" onClick={handleSelectAll}>
              {selectedStores.length === stores.length ? 'Desmarcar Todas' : 'Selecionar Todas'}
            </button>
          </div>

          <div className="filter-list">
            {storesWithResults.map(store => (
              <label key={store.store} className="filter-item">
                <input
                  type="checkbox"
                  checked={selectedStores.length === 0 || selectedStores.includes(store.store)}
                  onChange={() => handleToggle(store.store)}
                />
                <span className="store-name">{store.storeName}</span>
                <span className="results-count">
                  {store.results.length} resultado{store.results.length !== 1 ? 's' : ''}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default StoreFilter
