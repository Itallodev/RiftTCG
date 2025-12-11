// Usar scraper com detalhes (busca preços e estoques reais)
const createDetailedScraper = require('./baseScraperWithDetails');

module.exports = createDetailedScraper({
  baseUrl: 'https://www.megageek.com.br/?view=ecom/itens&tcg=19',
  storeName: 'Megageek',
  maxProducts: 10 // Limitar para não demorar muito
});
