const createDetailedScraper = require('./baseScraperWithDetails');

module.exports = createDetailedScraper({
  baseUrl: 'https://www.kedgecardgames.com.br/?view=ecom/itens&tcg=19',
  storeName: 'Kedge',
  maxProducts: 10
});
