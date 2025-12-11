const { searchAllStores } = require('./server/scrapers/index');

async function runFinalTest() {
  console.log('🎯 TESTE FINAL - SISTEMA DE BUSCA\n');
  console.log('='.repeat(80));

  // Teste 1: Busca específica (Ahri)
  console.log('\n📋 TESTE 1: Busca por "Ahri"\n');
  const ahriResults = await searchAllStores('Ahri');

  const ahriSuccess = ahriResults.stores.filter(s => s.success).length;
  const ahriCards = ahriResults.stores.reduce((sum, s) => sum + s.results.length, 0);

  console.log(`   Lojas funcionando: ${ahriSuccess}/13 ✅`);
  console.log(`   Cartas relevantes encontradas: ${ahriCards}`);

  // Teste 2: Busca genérica (Fire)
  console.log('\n📋 TESTE 2: Busca por "Fire"\n');
  const fireResults = await searchAllStores('Fire');

  const fireSuccess = fireResults.stores.filter(s => s.success).length;
  const fireCards = fireResults.stores.reduce((sum, s) => sum + s.results.length, 0);

  console.log(`   Lojas funcionando: ${fireSuccess}/13 ✅`);
  console.log(`   Cartas relevantes encontradas: ${fireCards}`);

  // Teste 3: Busca específica rara (Teemo)
  console.log('\n📋 TESTE 3: Busca por "Teemo"\n');
  const teemoResults = await searchAllStores('Teemo');

  const teemoSuccess = teemoResults.stores.filter(s => s.success).length;
  const teemoCards = teemoResults.stores.reduce((sum, s) => sum + s.results.length, 0);

  console.log(`   Lojas funcionando: ${teemoSuccess}/13 ✅`);
  console.log(`   Cartas relevantes encontradas: ${teemoCards}`);

  if (teemoCards > 0) {
    console.log('\n   Cartas encontradas:');
    teemoResults.stores.forEach(store => {
      if (store.results.length > 0) {
        store.results.forEach(card => {
          console.log(`      - ${store.storeName}: ${card.name}`);
        });
      }
    });
  }

  // Resumo final
  console.log('\n' + '='.repeat(80));
  console.log('📊 RESUMO FINAL\n');

  const allTests = [
    { name: 'Ahri', success: ahriSuccess, cards: ahriCards },
    { name: 'Fire', success: fireSuccess, cards: fireCards },
    { name: 'Teemo', success: teemoSuccess, cards: teemoCards }
  ];

  allTests.forEach(test => {
    const storesOk = test.success === 13 ? '✅' : '⚠️';
    const cardsOk = test.cards > 0 ? '✅' : '⚠️';
    console.log(`   ${test.name.padEnd(10)} ${storesOk} ${test.success}/13 lojas    ${cardsOk} ${test.cards} cartas`);
  });

  console.log('\n' + '='.repeat(80));

  const allStoresWorking = ahriSuccess === 13 && fireSuccess === 13 && teemoSuccess === 13;
  const filterWorking = ahriCards > 0 && fireCards > 0;

  if (allStoresWorking && filterWorking) {
    console.log('\n✅ SISTEMA TOTALMENTE FUNCIONAL!');
    console.log('   - Todas as 13 lojas funcionando');
    console.log('   - Filtro de relevância funcionando');
    console.log('   - Busca paralela otimizada');
    console.log('\n🎉 Pronto para uso!\n');
  } else {
    console.log('\n⚠️  Alguns testes falharam. Verifique os logs acima.\n');
  }
}

runFinalTest().catch(console.error);
