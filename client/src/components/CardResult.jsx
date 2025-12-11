import './CardResult.css'

function CardResult({ card, hideStore = false }) {
  const handleClick = () => {
    if (card.url) {
      window.open(card.url, '_blank')
    }
  }

  return (
    <div
      className={`card-result ${card.url ? 'clickable' : ''} ${!card.inStock ? 'out-of-stock' : ''}`}
      onClick={handleClick}
    >
      {card.imageUrl && (
        <div className="card-image-wrapper">
          <img
            src={card.imageUrl}
            alt={card.name}
            className="card-image"
            onError={(e) => {
              e.target.style.display = 'none'
            }}
          />
        </div>
      )}

      <div className="card-info">
        <h4 className="card-name">{card.name}</h4>

        {!hideStore && (
          <div className="card-store">
            <span className="store-icon">🏪</span>
            {card.storeName}
          </div>
        )}

        <div className="card-price-section">
          <div className="card-price">
            {card.priceFormatted || card.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </div>

          <div className={`card-stock ${card.inStock ? 'in-stock' : 'out-of-stock'}`}>
            {card.inStock ? (
              <>
                <span className="stock-icon">✓</span>
                {card.stock > 0 ? `${card.stock} em estoque` : 'Em estoque'}
              </>
            ) : (
              <>
                <span className="stock-icon">✗</span>
                Sem estoque
              </>
            )}
          </div>
        </div>

        {card.url && (
          <div className="card-link">
            Ver na loja →
          </div>
        )}
      </div>
    </div>
  )
}

export default CardResult
