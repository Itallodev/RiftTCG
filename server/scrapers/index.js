const axios = require('axios');
const cheerio = require('cheerio');

// Lista de lojas
const STORES = {
  megageek: {
    name: 'Megageek',
    url: 'https://www.megageek.com.br/?view=ecom/itens&tcg=19',
    scraper: require('./megageek')
  },
  mestrepokemon: {
    name: 'Mestre Pokemon',
    url: 'https://www.mestrepokemon.com.br/?view=ecom/itens&tcg=19',
    scraper: require('./mestrepokemon')
  },
  legacy: {
    name: 'Legacy',
    url: 'https://www.legacytcg.com.br/?view=ecom/itens&tcg=19',
    scraper: require('./legacy')
  },
  tcgbr: {
    name: 'tcgBr',
    url: 'https://www.tcgbr.com/?view=ecom/itens&tcg=19&txt_edicao=1',
    scraper: require('./tcgbr')
  },
  epicgames: {
    name: 'Epic Games',
    url: 'https://www.epicgame.com.br/?view=ecom%2Fitens&page=1&id=461&comdesconto=&tcg=19',
    scraper: require('./epicgames')
  },
  bolovo: {
    name: 'Bolovo',
    url: 'https://www.bolovogames.com.br/?view=ecom/itens&tcg=19',
    scraper: require('./bolovo')
  },
  brandao: {
    name: 'Brandao',
    url: 'https://www.brandaocardgame.com.br/?view=ecom/itens&tcg=19',
    scraper: require('./brandao')
  },
  miragem: {
    name: 'Miragem',
    url: 'https://www.miragemhobby.com.br/?view=ecom/itens&tcg=19',
    scraper: require('./miragem')
  },
  lostbox: {
    name: 'Lostbox',
    url: 'https://www.lostboxcardshop.com.br/?view=ecom/itens&tcg=19',
    scraper: require('./lostbox')
  },
  jogandotcg: {
    name: 'JogandoTCG',
    url: 'https://www.jogandotcg.com.br/?view=ecom/itens&tcg=19',
    scraper: require('./jogandotcg')
  },
  kedge: {
    name: 'Kedge',
    url: 'https://www.kedgecardgames.com.br/?view=ecom/itens&tcg=19',
    scraper: require('./kedge')
  },
  infinity: {
    name: 'Infinity',
    url: 'https://www.infinityshoptcg.com.br/?view=ecom/itens&tcg=19',
    scraper: require('./infinity')
  },
  turnzero: {
    name: 'Turn Zero',
    url: 'https://www.turnozerotcg.com.br/?view=ecom/itens&tcg=19&txt_edicao=1',
    scraper: require('./turnzero')
  }
};

// Verificar se o nome da carta é relevante para a busca
function isRelevantCard(cardName, searchTerm) {
  if (!cardName || !searchTerm) return false;

  // Normalizar strings para comparação (lowercase, remover acentos)
  const normalize = (str) => str.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const normalizedCardName = normalize(cardName);
  const normalizedSearchTerm = normalize(searchTerm);

  // Dividir o termo de busca em palavras
  const searchWords = normalizedSearchTerm.split(/\s+/);

  // A carta é relevante se contém TODAS as palavras da busca
  // Exemplo: busca "Teemo" -> deve conter "teemo"
  // Exemplo: busca "Fire Spell" -> deve conter "fire" E "spell"
  return searchWords.every(word => normalizedCardName.includes(word));
}

// Buscar em todas as lojas
async function searchAllStores(cardName) {
  const promises = Object.entries(STORES).map(async ([key, store]) => {
    try {
      const allResults = await store.scraper(cardName);

      // Filtrar apenas resultados relevantes
      const relevantResults = allResults.filter(card =>
        isRelevantCard(card.name, cardName)
      );

      return {
        store: key,
        storeName: store.name,
        results: relevantResults,
        totalFound: allResults.length,
        relevantFound: relevantResults.length,
        success: true
      };
    } catch (error) {
      console.error(`Erro em ${store.name}:`, error.message);
      return {
        store: key,
        storeName: store.name,
        results: [],
        totalFound: 0,
        relevantFound: 0,
        success: false,
        error: error.message
      };
    }
  });

  const results = await Promise.allSettled(promises);

  return {
    query: cardName,
    timestamp: new Date().toISOString(),
    stores: results.map(r => r.status === 'fulfilled' ? r.value : r.reason)
  };
}

// Obter scraper de uma loja específica
function getStoreScraper(storeKey) {
  return STORES[storeKey]?.scraper;
}

// Listar todas as lojas
function getStoreList() {
  return Object.entries(STORES).map(([key, store]) => ({
    key,
    name: store.name,
    url: store.url
  }));
}

module.exports = {
  searchAllStores,
  getStoreScraper,
  getStoreList
};
