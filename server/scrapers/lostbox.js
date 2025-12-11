const createDetailedScraper = require('./baseScraperWithDetails');

module.exports = createDetailedScraper({
  baseUrl: 'https://www.lostboxcardshop.com.br/?view=ecom/itens&tcg=19',
  storeName: 'Lostbox',
  maxProducts: 10
});
