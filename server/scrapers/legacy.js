const createDetailedScraper = require('./baseScraperWithDetails');

module.exports = createDetailedScraper({
  baseUrl: 'https://www.legacytcg.com.br/?view=ecom/itens&tcg=19',
  storeName: 'Legacy',
  maxProducts: 10
});
