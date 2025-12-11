const createDetailedScraper = require('./baseScraperWithDetails');

module.exports = createDetailedScraper({
  baseUrl: 'https://www.miragemhobby.com.br/?view=ecom/itens&tcg=19',
  storeName: 'Miragem',
  maxProducts: 10
});
