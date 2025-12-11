import { useState } from 'react'
import axios from 'axios'
import './SearchBar.css'

function SearchBar({ onSearch, onLoading, onError }) {
  const [query, setQuery] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!query.trim()) {
      onError('Por favor, digite o nome de uma carta')
      return
    }

    onLoading(true)
    onError(null)

    try {
      const response = await axios.get('/api/cards/search', {
        params: { name: query }
      })

      onSearch(response.data)
    } catch (error) {
      console.error('Erro ao buscar:', error)
      onError('Erro ao buscar cartas. Tente novamente.')
    } finally {
      onLoading(false)
    }
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <div className="search-input-wrapper">
        <input
          type="text"
          className="search-input"
          placeholder="Digite o nome da carta... (ex: Ardent Swordsman)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="search-button">
          <span className="search-icon">🔍</span>
          Buscar
        </button>
      </div>
    </form>
  )
}

export default SearchBar
