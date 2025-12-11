const createDetailedScraper = require('./baseScraperWithDetails');

module.exports = createDetailedScraper({
  baseUrl: 'https://www.bolovogames.com.br/?view=ecom/itens&tcg=19',
  storeName: 'Bolovo',
  maxProducts: 10
});
