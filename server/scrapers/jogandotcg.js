const createDetailedScraper = require('./baseScraperWithDetails');

module.exports = createDetailedScraper({
  baseUrl: 'https://www.jogandotcg.com.br/?view=ecom/itens&tcg=19',
  storeName: 'JogandoTCG',
  maxProducts: 10
});
