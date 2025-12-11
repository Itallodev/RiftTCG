const createDetailedScraper = require('./baseScraperWithDetails');

module.exports = createDetailedScraper({
  baseUrl: 'https://www.brandaocardgame.com.br/?view=ecom/itens&tcg=19',
  storeName: 'Brandao',
  maxProducts: 10
});
