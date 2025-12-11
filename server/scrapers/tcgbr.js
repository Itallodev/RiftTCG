const createDetailedScraper = require('./baseScraperWithDetails');

module.exports = createDetailedScraper({
  baseUrl: 'https://www.tcgbr.com/?view=ecom/itens&tcg=19&txt_edicao=1',
  storeName: 'tcgBr',
  maxProducts: 10
});
