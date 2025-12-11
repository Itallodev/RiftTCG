const createDetailedScraper = require('./baseScraperWithDetails');

module.exports = createDetailedScraper({
  baseUrl: 'https://www.epicgame.com.br/?view=ecom%2Fitens&page=1&id=461&comdesconto=&tcg=19',
  storeName: 'Epic Games',
  maxProducts: 10
});
