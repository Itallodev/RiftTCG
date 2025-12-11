const createDetailedScraper = require('./baseScraperWithDetails');

module.exports = createDetailedScraper({
  baseUrl: 'https://www.turnozerotcg.com.br/?view=ecom/itens&tcg=19&txt_edicao=1',
  storeName: 'Turn Zero',
  maxProducts: 10
});
