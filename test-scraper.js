/**
 * Script de teste para verificar se os scrapers estão funcionando
 * Execute: node test-scraper.js
 */

const megageekScraper = require('./server/scrapers/megageek');

async function test() {
  console.log('='.repeat(60));
  console.log('🧪 TESTE DE SCRAPER - MEGAGEEK');
  console.log('='.repeat(60));
  console.log('');

  const testCards = ['Ahri', 'Ardent', 'Fire', 'Dragon'];

  for (const cardName of testCards) {
    console.log(`\n📝 Testando busca por: "${cardName}"`);
    console.log('-'.repeat(60));

    try {
      const results = await megageekScraper(cardName);

      if (results.length === 0) {
        console.log('⚠️  Nenhum resultado encontrado');
      } else {
        console.log(`✅ ${results.length} resultado(s) encontrado(s):\n`);

        results.forEach((card, index) => {
          console.log(`${index + 1}. ${card.name}`);
          console.log(`   💰 Preço: ${card.priceFormatted}`);
          console.log(`   📦 Estoque: ${card.stock} unid.`);
          console.log(`   🔗 URL: ${card.url}`);
          console.log('');
        });
      }

      // Pequeno delay entre requisições para não sobrecarregar o servidor
      await new Promise(resolve => setTimeout(resolve, 2000));

    } catch (error) {
      console.error(`❌ Erro ao buscar "${cardName}":`, error.message);
    }
  }

  console.log('='.repeat(60));
  console.log('✅ Teste finalizado!');
  console.log('='.repeat(60));
}

// Executar teste
test().catch(console.error);
