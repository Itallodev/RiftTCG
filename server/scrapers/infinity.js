const createDetailedScraper = require('./baseScraperWithDetails');

module.exports = createDetailedScraper({
  baseUrl: 'https://www.infinityshoptcg.com.br/?view=ecom/itens&tcg=19',
  storeName: 'Infinity',
  maxProducts: 10
});
