const scraper = require('./server/scrapers/megageek');

async function test() {
  console.log('🔍 Procurando cartas Teemo...\n');

  const results = await scraper('Teemo');
  console.log(`Total de cartas encontradas: ${results.length}\n`);

  // Filtrar apenas cartas com "Teemo" no nome
  const teemoCards = results.filter(card =>
    card.name.toLowerCase().includes('teemo')
  );

  console.log(`Cartas com "Teemo" no nome: ${teemoCards.length}\n`);

  if (teemoCards.length > 0) {
    teemoCards.forEach((card, i) => {
      console.log(`${i + 1}. ${card.name}`);
      console.log(`   💰 ${card.priceFormatted}`);
      console.log(`   🔗 ${card.url}\n`);
    });
  } else {
    console.log('❌ Nenhuma carta com "Teemo" no nome foi encontrada.');
    console.log('\n📋 Mostrando todas as cartas encontradas:\n');
    results.forEach((card, i) => {
      console.log(`${i + 1}. ${card.name}`);
    });
  }
}

test().catch(console.error);
