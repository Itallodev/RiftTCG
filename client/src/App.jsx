import { useState } from 'react'
import SearchBar from './components/SearchBar'
import Results from './components/Results'
import StoreFilter from './components/StoreFilter'
import './App.css'

function App() {
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedStores, setSelectedStores] = useState([])

  const handleSearch = async (searchResults) => {
    setResults(searchResults)
    setError(null)
  }

  const handleLoading = (isLoading) => {
    setLoading(isLoading)
  }

  const handleError = (errorMsg) => {
    setError(errorMsg)
    setResults(null)
  }

  // Filtrar resultados por lojas selecionadas
  const filteredResults = results && selectedStores.length > 0
    ? {
        ...results,
        stores: results.stores.filter(store => selectedStores.includes(store.store))
      }
    : results

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <h1 className="title">
            <span className="title-main">Rift TCG</span>
            <span className="title-sub">Price Finder</span>
          </h1>
          <p className="subtitle">
            Encontre as melhores ofertas de cartas Riftbound em diversas lojas
          </p>
        </div>
      </header>

      <main className="main">
        <div className="container">
          <SearchBar
            onSearch={handleSearch}
            onLoading={handleLoading}
            onError={handleError}
          />

          {loading && (
            <div className="loading">
              <div className="spinner"></div>
              <p>Buscando nas lojas...</p>
            </div>
          )}

          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              <p>{error}</p>
            </div>
          )}

          {results && !loading && (
            <>
              <StoreFilter
                stores={results.stores}
                selectedStores={selectedStores}
                onFilterChange={setSelectedStores}
              />
              <Results data={filteredResults} />
            </>
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <p>Rift TCG Price Finder - Busca e comparação de preços</p>
          <p className="footer-note">
            Os preços são atualizados em tempo real. Cache de 5 minutos.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
