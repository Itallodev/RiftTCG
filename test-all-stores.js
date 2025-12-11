const { searchAllStores } = require('./server/scrapers/index');

async function test() {
  console.log('🔍 Testando busca em todas as lojas...\n');

  // Testar com "Teemo" para validar filtro de relevância
  const searchTerm = 'Teemo';
  console.log(`📋 Buscando por: "${searchTerm}"\n`);

  const results = await searchAllStores(searchTerm);

  console.log('='.repeat(80));
  console.log('📊 RESUMO DOS RESULTADOS');
  console.log('='.repeat(80));
  console.log(`Query: ${results.query}`);
  console.log(`Timestamp: ${results.timestamp}`);
  console.log(`Total de lojas: ${results.stores.length}\n`);

  // Mostrar resumo de cada loja
  results.stores.forEach(store => {
    console.log(`\n🏪 ${store.storeName}`);
    console.log(`   Status: ${store.success ? '✅ Sucesso' : '❌ Falha'}`);

    if (store.success) {
      console.log(`   Total encontrado: ${store.totalFound || store.results.length}`);
      console.log(`   Relevantes: ${store.relevantFound || store.results.length}`);
      console.log(`   Resultados: ${store.results.length}`);

      // Mostrar primeiros 3 resultados
      if (store.results.length > 0) {
        console.log('\n   📋 Primeiros resultados:');
        store.results.slice(0, 3).forEach((card, i) => {
          console.log(`      ${i + 1}. ${card.name}`);
          console.log(`         💰 ${card.priceFormatted}`);
          console.log(`         📦 Estoque: ${card.stock || 'N/A'}`);
          console.log(`         🔗 ${card.url.substring(0, 60)}...`);
        });
      }
    } else {
      console.log(`   Erro: ${store.error}`);
    }
  });

  // Estatísticas finais
  const successfulStores = results.stores.filter(s => s.success);
  const totalResults = successfulStores.reduce((sum, s) => sum + s.results.length, 0);

  console.log('\n' + '='.repeat(80));
  console.log('📈 ESTATÍSTICAS FINAIS');
  console.log('='.repeat(80));
  console.log(`✅ Lojas com sucesso: ${successfulStores.length}/${results.stores.length}`);
  console.log(`📦 Total de cartas encontradas: ${totalResults}`);
  console.log(`🎯 Média por loja: ${(totalResults / successfulStores.length).toFixed(1)} cartas`);
  console.log('\n');

  // Listar lojas que falharam
  const failedStores = results.stores.filter(s => !s.success);
  if (failedStores.length > 0) {
    console.log('⚠️  Lojas que falharam:');
    failedStores.forEach(store => {
      console.log(`   - ${store.storeName}: ${store.error}`);
    });
  }
}

test().catch(console.error);
