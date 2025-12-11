const scraper = require('./server/scrapers/megageek');

async function test() {
  console.log('Testando scraper Megageek...\n');

  const results = await scraper('Ahri');

  console.log(`✅ Total de cartas encontradas: ${results.length}\n`);
  console.log('📋 Primeiros 5 resultados:\n');

  results.slice(0, 5).forEach((card, i) => {
    console.log(`${i + 1}. ${card.name}`);
    console.log(`   💰 ${card.priceFormatted}`);
    console.log(`   🔗 ${card.url}`);
    console.log('');
  });
}

test().catch(console.error);
