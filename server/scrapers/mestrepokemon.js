const createDetailedScraper = require('./baseScraperWithDetails');

module.exports = createDetailedScraper({
  baseUrl: 'https://www.mestrepokemon.com.br/?view=ecom/itens&tcg=19',
  storeName: 'Mestre Pokemon',
  maxProducts: 10
});
