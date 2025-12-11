const { searchAllStores } = require('./server/scrapers/index');

async function test() {
  console.log('🔍 Testando busca com filtro por "Ahri"...\n');

  const results = await searchAllStores('Ahri');

  console.log('='.repeat(80));
  console.log('📊 RESUMO DOS RESULTADOS PARA "AHRI"');
  console.log('='.repeat(80));

  // Mostrar resultados da Megageek
  const megageek = results.stores.find(s => s.storeName === 'Megageek');

  if (megageek && megageek.success) {
    console.log(`\n🏪 ${megageek.storeName}`);
    console.log(`   Total encontrado: ${megageek.totalFound}`);
    console.log(`   Relevantes (contêm "Ahri"): ${megageek.relevantFound}`);
    console.log(`   Resultados após filtro: ${megageek.results.length}`);

    console.log('\n   📋 Cartas relevantes:');
    megageek.results.forEach((card, i) => {
      console.log(`      ${i + 1}. ${card.name}`);
      console.log(`         💰 ${card.priceFormatted}`);
    });
  }
}

test().catch(console.error);
