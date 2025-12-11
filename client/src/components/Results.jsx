import { useState, useMemo } from 'react'
import CardDetailView from './CardDetailView'
import './Results.css'

function Results({ data }) {
  const [sortBy, setSortBy] = useState('price') // 'price', 'store', 'name'
  const [viewMode, setViewMode] = useState('detailed') // 'detailed', 'compact'

  // Consolidar todos os resultados
  const allResults = useMemo(() => {
    const results = []

    data.stores.forEach(store => {
      if (store.success && store.results) {
        store.results.forEach(card => {
          results.push({
            ...card,
            storeKey: store.store,
            storeName: store.storeName
          })
        })
      }
    })

    return results
  }, [data])

  // Agrupar por carta
  const groupedByCard = useMemo(() => {
    const grouped = {}

    allResults.forEach(result => {
      if (!grouped[result.name]) {
        grouped[result.name] = []
      }
      grouped[result.name].push(result)
    })

    // Ordenar ofertas de cada carta
    Object.keys(grouped).forEach(cardName => {
      grouped[cardName].sort((a, b) => {
        if (sortBy === 'price') {
          // Colocar preços válidos primeiro, depois "Ver na loja"
          if (a.price === 0 && b.price === 0) return 0
          if (a.price === 0) return 1
          if (b.price === 0) return -1
          return a.price - b.price
        }
        if (sortBy === 'store') return a.storeName.localeCompare(b.storeName)
        return 0
      })
    })

    // Ordenar cartas por nome
    return Object.keys(grouped)
      .sort((a, b) => a.localeCompare(b))
      .reduce((acc, key) => {
        acc[key] = grouped[key]
        return acc
      }, {})
  }, [allResults, sortBy])

  // Estatísticas
  const stats = useMemo(() => {
    if (allResults.length === 0) return null

    const prices = allResults.map(r => r.price).filter(p => p > 0)
    const lowestPrice = prices.length > 0 ? Math.min(...prices) : 0
    const highestPrice = prices.length > 0 ? Math.max(...prices) : 0
    const averagePrice = prices.length > 0 ? prices.reduce((a, b) => a + b, 0) / prices.length : 0

    const uniqueCards = Object.keys(groupedByCard).length

    const storesWithResults = new Set(
      allResults.map(r => r.storeKey)
    ).size

    return {
      totalOffers: allResults.length,
      uniqueCards,
      lowestPrice,
      highestPrice,
      averagePrice,
      storesWithResults,
      totalStores: data.stores.filter(s => s.success).length
    }
  }, [allResults, groupedByCard, data.stores])

  if (!allResults.length) {
    return (
      <div className="no-results">
        <span className="no-results-icon">😕</span>
        <h3>Nenhum resultado encontrado</h3>
        <p>Tente buscar por outro nome de carta</p>
      </div>
    )
  }

  return (
    <div className="results">
      <div className="results-header">
        <div className="results-info">
          <h2>Resultados da Busca</h2>
          {stats && (
            <div className="stats">
              <div className="stat">
                <span className="stat-label">Cartas:</span>
                <span className="stat-value">{stats.uniqueCards}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Ofertas:</span>
                <span className="stat-value">{stats.totalOffers}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Menor preço:</span>
                <span className="stat-value stat-success">
                  {stats.lowestPrice > 0
                    ? stats.lowestPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
                    : 'Ver na loja'}
                </span>
              </div>
              {stats.averagePrice > 0 && (
                <div className="stat">
                  <span className="stat-label">Preço médio:</span>
                  <span className="stat-value">
                    {stats.averagePrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </span>
                </div>
              )}
              <div className="stat">
                <span className="stat-label">Lojas:</span>
                <span className="stat-value">{stats.storesWithResults}/{stats.totalStores}</span>
              </div>
            </div>
          )}
        </div>

        <div className="results-controls">
          <div className="control-group">
            <label>Ordenar ofertas por:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="price">Menor Preço</option>
              <option value="store">Loja</option>
            </select>
          </div>
        </div>
      </div>

      <div className="results-cards">
        {Object.entries(groupedByCard).map(([cardName, offers]) => (
          <CardDetailView
            key={cardName}
            cardName={cardName}
            offers={offers}
          />
        ))}
      </div>
    </div>
  )
}

export default Results
