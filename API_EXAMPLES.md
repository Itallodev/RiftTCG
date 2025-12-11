# Exemplos de Uso da API

## Endpoints Disponíveis

### 1. Listar Lojas Disponíveis

```bash
GET /api/cards/stores
```

**Exemplo:**
```bash
curl http://localhost:3001/api/cards/stores
```

**Resposta:**
```json
[
  {
    "key": "megageek",
    "name": "Megageek",
    "url": "https://www.megageek.com.br/?view=ecom/itens&tcg=19"
  },
  {
    "key": "mestrepokemon",
    "name": "Mestre Pokemon",
    "url": "https://www.mestrepokemon.com.br/?view=ecom/itens&tcg=19"
  }
  // ... mais lojas
]
```

### 2. Buscar em Todas as Lojas

```bash
GET /api/cards/search?name={NOME_DA_CARTA}
```

**Exemplo:**
```bash
curl "http://localhost:3001/api/cards/search?name=Ardent Swordsman"
```

**Resposta:**
```json
{
  "query": "Ardent Swordsman",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "fromCache": false,
  "stores": [
    {
      "store": "megageek",
      "storeName": "Megageek",
      "success": true,
      "results": [
        {
          "name": "Ardent Swordsman",
          "price": 5.99,
          "priceFormatted": "R$ 5,99",
          "stock": 10,
          "inStock": true,
          "imageUrl": "https://www.megageek.com.br/images/card.jpg",
          "url": "https://www.megageek.com.br/produto/123",
          "store": "Megageek"
        }
      ]
    },
    {
      "store": "legacy",
      "storeName": "Legacy",
      "success": true,
      "results": [
        {
          "name": "Ardent Swordsman",
          "price": 6.50,
          "priceFormatted": "R$ 6,50",
          "stock": 5,
          "inStock": true,
          "imageUrl": "https://www.legacytcg.com.br/images/card.jpg",
          "url": "https://www.legacytcg.com.br/produto/456",
          "store": "Legacy"
        }
      ]
    }
    // ... mais lojas
  ]
}
```

### 3. Buscar em Loja Específica

```bash
GET /api/cards/search/{LOJA}?name={NOME_DA_CARTA}
```

**Exemplo:**
```bash
curl "http://localhost:3001/api/cards/search/megageek?name=Ardent"
```

**Lojas disponíveis:**
- megageek
- mestrepokemon
- legacy
- tcgbr
- epicgames
- bolovo
- brandao
- miragem
- lostbox
- jogandotcg
- kedge
- infinity
- turnzero

## Usando no JavaScript

### Fetch API

```javascript
// Buscar em todas as lojas
async function searchCard(cardName) {
  const response = await fetch(
    `/api/cards/search?name=${encodeURIComponent(cardName)}`
  );
  const data = await response.json();
  return data;
}

// Usar
const results = await searchCard('Ardent Swordsman');
console.log(results);
```

### Axios

```javascript
import axios from 'axios';

// Buscar em todas as lojas
const searchCard = async (cardName) => {
  const { data } = await axios.get('/api/cards/search', {
    params: { name: cardName }
  });
  return data;
};

// Buscar em loja específica
const searchInStore = async (store, cardName) => {
  const { data } = await axios.get(`/api/cards/search/${store}`, {
    params: { name: cardName }
  });
  return data;
};
```

## Filtrando e Processando Resultados

### Encontrar Menor Preço

```javascript
function findLowestPrice(results) {
  const allCards = [];

  results.stores.forEach(store => {
    if (store.success && store.results) {
      allCards.push(...store.results);
    }
  });

  return allCards
    .filter(card => card.inStock)
    .sort((a, b) => a.price - b.price)[0];
}

// Usar
const results = await searchCard('Ardent Swordsman');
const cheapest = findLowestPrice(results);
console.log(`Menor preço: ${cheapest.priceFormatted} na ${cheapest.store}`);
```

### Comparar Preços

```javascript
function comparePrices(results) {
  const comparison = [];

  results.stores.forEach(store => {
    if (store.success && store.results.length > 0) {
      const lowestInStore = store.results
        .filter(card => card.inStock)
        .sort((a, b) => a.price - b.price)[0];

      if (lowestInStore) {
        comparison.push({
          store: store.storeName,
          price: lowestInStore.price,
          priceFormatted: lowestInStore.priceFormatted,
          stock: lowestInStore.stock,
          url: lowestInStore.url
        });
      }
    }
  });

  return comparison.sort((a, b) => a.price - b.price);
}

// Usar
const results = await searchCard('Ardent Swordsman');
const comparison = comparePrices(results);
console.table(comparison);
```

### Agrupar por Carta

```javascript
function groupByCard(results) {
  const grouped = {};

  results.stores.forEach(store => {
    if (store.success && store.results) {
      store.results.forEach(card => {
        if (!grouped[card.name]) {
          grouped[card.name] = [];
        }

        grouped[card.name].push({
          store: store.storeName,
          ...card
        });
      });
    }
  });

  // Ordenar por preço em cada grupo
  Object.keys(grouped).forEach(cardName => {
    grouped[cardName].sort((a, b) => a.price - b.price);
  });

  return grouped;
}
```

## Cache

A API usa cache automático de 5 minutos. Para verificar se o resultado veio do cache:

```javascript
const results = await searchCard('Ardent Swordsman');

if (results.fromCache) {
  console.log('Resultado do cache');
} else {
  console.log('Resultado atualizado');
}
```

## Tratamento de Erros

```javascript
async function searchCardWithErrorHandling(cardName) {
  try {
    const response = await fetch(
      `/api/cards/search?name=${encodeURIComponent(cardName)}`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Verificar se alguma loja retornou resultados
    const hasResults = data.stores.some(
      store => store.success && store.results.length > 0
    );

    if (!hasResults) {
      throw new Error('Nenhum resultado encontrado em nenhuma loja');
    }

    return data;
  } catch (error) {
    console.error('Erro ao buscar:', error);
    throw error;
  }
}
```

## Estatísticas

```javascript
function getStats(results) {
  const allCards = [];

  results.stores.forEach(store => {
    if (store.success && store.results) {
      allCards.push(...store.results);
    }
  });

  const prices = allCards.map(card => card.price);
  const inStock = allCards.filter(card => card.inStock);

  return {
    totalResults: allCards.length,
    inStock: inStock.length,
    outOfStock: allCards.length - inStock.length,
    lowestPrice: Math.min(...prices),
    highestPrice: Math.max(...prices),
    averagePrice: prices.reduce((a, b) => a + b, 0) / prices.length,
    storesSearched: results.stores.length,
    storesWithResults: results.stores.filter(
      s => s.success && s.results.length > 0
    ).length
  };
}
```

## Rate Limiting

Atualmente não há rate limiting, mas recomendamos:

- Não fazer mais de 1 requisição por segundo
- Usar o cache sempre que possível
- Evitar buscas excessivas em paralelo

## Próximas Funcionalidades (Planejadas)

- [ ] Histórico de preços
- [ ] Alertas de preço
- [ ] Comparação de múltiplas cartas
- [ ] Export para CSV/Excel
- [ ] API de favoritos
- [ ] Notificações quando carta entrar em estoque
