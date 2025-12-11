const scraper = require('./server/scrapers/megageek');

async function test() {
  console.log('🔍 Testando filtro de relevância...\n');

  const results = await scraper('Teemo');
  console.log(`Total de cartas encontradas: ${results.length}\n`);

  // Testar filtro
  function isRelevantCard(cardName, searchTerm) {
    if (!cardName || !searchTerm) return false;

    const normalize = (str) => str.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    const normalizedCardName = normalize(cardName);
    const normalizedSearchTerm = normalize(searchTerm);

    const searchWords = normalizedSearchTerm.split(/\s+/);

    const isRelevant = searchWords.every(word => normalizedCardName.includes(word));

    // Log detalhado
    console.log(`\nCarta: "${cardName}"`);
    console.log(`  Normalizado: "${normalizedCardName}"`);
    console.log(`  Busca: "${normalizedSearchTerm}"`);
    console.log(`  Palavras: [${searchWords.join(', ')}]`);
    console.log(`  Relevante: ${isRelevant ? '✅' : '❌'}`);

    return isRelevant;
  }

  // Testar com primeiras 5 cartas
  console.log('Testando filtro nas primeiras 5 cartas:\n');
  const filtered = results.slice(0, 5).filter(card => isRelevantCard(card.name, 'Teemo'));

  console.log(`\n\nResultado: ${filtered.length} de 5 cartas passaram no filtro`);
}

test().catch(console.error);
