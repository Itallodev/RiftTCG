import { useState } from 'react'
import './CardDetailView.css'

function CardDetailView({ cardName, offers }) {
  const [hoveredOffer, setHoveredOffer] = useState(null)

  // Pegar a primeira imagem disponível
  const cardImage = offers.find(o => o.imageUrl)?.imageUrl || null

  // Estatísticas da carta
  const prices = offers.map(o => o.price).filter(p => p > 0)
  const lowestPrice = prices.length > 0 ? Math.min(...prices) : 0
  const highestPrice = prices.length > 0 ? Math.max(...prices) : 0
  const avgPrice = prices.length > 0 ? prices.reduce((a, b) => a + b, 0) / prices.length : 0

  const totalStock = offers.reduce((sum, o) => sum + (o.stock || 0), 0)

  return (
    <div className="card-detail-view">
      {/* Lado Esquerdo - Imagem e Info da Carta */}
      <div className="card-left-panel">
        <div className="card-image-container">
          {cardImage ? (
            <img
              src={cardImage}
              alt={cardName}
              className="card-detail-image"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/300x420?text=Card+Image'
              }}
            />
          ) : (
            <div className="card-placeholder">
              <span>📷</span>
              <p>Imagem não disponível</p>
            </div>
          )}
        </div>

        <div className="card-main-info">
          <h2 className="card-detail-name">{cardName}</h2>

          <div className="card-price-range">
            <div className="price-stat">
              <span className="price-label">Menor preço</span>
              <span className="price-value price-lowest">
                {lowestPrice > 0
                  ? lowestPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
                  : 'Ver na loja'}
              </span>
            </div>

            <div className="price-stat">
              <span className="price-label">Preço médio</span>
              <span className="price-value">
                {avgPrice > 0
                  ? avgPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
                  : '-'}
              </span>
            </div>

            <div className="price-stat">
              <span className="price-label">Maior preço</span>
              <span className="price-value price-highest">
                {highestPrice > 0
                  ? highestPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
                  : '-'}
              </span>
            </div>
          </div>

          <div className="card-availability">
            <div className="availability-stat">
              <span className="availability-icon">🏪</span>
              <span className="availability-text">
                {offers.length} {offers.length === 1 ? 'loja' : 'lojas'}
              </span>
            </div>

            <div className="availability-stat">
              <span className="availability-icon">📦</span>
              <span className="availability-text">
                {totalStock > 0 ? `${totalStock} em estoque` : 'Ver disponibilidade'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Lado Direito - Tabela de Ofertas */}
      <div className="card-right-panel">
        <div className="offers-header">
          <h3>Ofertas disponíveis ({offers.length})</h3>
          <p className="offers-subtitle">Clique para ver na loja</p>
        </div>

        <div className="offers-table-container">
          <table className="offers-table">
            <thead>
              <tr>
                <th>Loja</th>
                <th>Condição</th>
                <th>Quantidade</th>
                <th>Preço</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((offer, index) => (
                <tr
                  key={`${offer.storeKey}-${index}`}
                  className={`offer-row ${hoveredOffer === index ? 'hovered' : ''}`}
                  onMouseEnter={() => setHoveredOffer(index)}
                  onMouseLeave={() => setHoveredOffer(null)}
                >
                  <td className="store-cell">
                    <div className="store-info">
                      <span className="store-badge">{offer.storeKey}</span>
                      <span className="store-name">{offer.storeName}</span>
                    </div>
                  </td>

                  <td className="condition-cell">
                    <span className="condition-badge condition-nm">
                      NM - Quase nova
                    </span>
                  </td>

                  <td className="quantity-cell">
                    <span className="quantity-value">
                      {offer.stock > 0 ? `${offer.stock} un.` : '1 un.'}
                    </span>
                  </td>

                  <td className="price-cell">
                    <div className="price-info">
                      <span className={`offer-price ${offer.price === lowestPrice && offer.price > 0 ? 'lowest-price' : ''}`}>
                        {offer.priceFormatted || (offer.price > 0
                          ? offer.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
                          : 'Ver na loja')}
                      </span>
                      {offer.price === lowestPrice && offer.price > 0 && (
                        <span className="best-price-tag">Melhor preço</span>
                      )}
                    </div>
                  </td>

                  <td className="actions-cell">
                    <div className="offer-actions">
                      <button
                        className="btn-details"
                        onClick={() => window.open(offer.url, '_blank')}
                        title="Ver detalhes na loja"
                      >
                        📋
                      </button>
                      <button
                        className="btn-buy"
                        onClick={() => window.open(offer.url, '_blank')}
                        title="Comprar"
                      >
                        🛒
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default CardDetailView
