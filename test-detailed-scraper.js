const createDetailedScraper = require('./server/scrapers/baseScraperWithDetails');

async function test() {
  console.log('🔍 Testando scraper com detalhes (preços e estoque reais)...\n');

  // Testar com Megageek
  const megageekScraper = createDetailedScraper({
    baseUrl: 'https://www.megageek.com.br/?view=ecom/itens&tcg=19',
    storeName: 'Megageek',
    maxProducts: 5 // Limitar a 5 para teste rápido
  });

  const results = await megageekScraper('Jinx');

  console.log('='.repeat(80));
  console.log('📊 RESULTADOS COM DETALHES');
  console.log('='.repeat(80));
  console.log(`Total de ofertas encontradas: ${results.length}\n`);

  if (results.length > 0) {
    console.log('Ofertas com estoque >= 1:\n');
    results.forEach((card, i) => {
      console.log(`${i + 1}. ${card.name}`);
      console.log(`   💰 Preço: ${card.priceFormatted}`);
      console.log(`   📦 Estoque: ${card.stock} unidades`);
      console.log(`   🏪 Loja: ${card.store}`);
      console.log(`   🔗 ${card.url}`);
      console.log('');
    });
  } else {
    console.log('❌ Nenhuma oferta com estoque encontrada.');
  }
}

test().catch(console.error);
