# Guia de Ajuste dos Scrapers

## Como Funcionam os Scrapers

Todos os scrapers usam um sistema base genérico ([baseScraper.js](server/scrapers/baseScraper.js)) que pode ser configurado para cada loja.

## Anatomia de um Scraper

```javascript
const createBaseScraper = require('./baseScraper');

module.exports = createBaseScraper({
  baseUrl: 'https://www.loja.com.br/?view=ecom/itens&tcg=19',
  storeName: 'Nome da Loja',
  searchParam: 'txt_buscar', // Parâmetro de busca na URL
  selectors: {
    cardContainer: '.product-item',  // Container de cada carta
    cardName: '.product-name',       // Nome da carta
    cardPrice: '.product-price',     // Preço
    cardStock: '.stock',             // Estoque
    cardImage: 'img',                // Imagem
    cardLink: 'a'                    // Link
  }
});
```

## Como Identificar os Seletores Corretos

### Passo 1: Inspecionar o Site

1. Abra o site da loja no navegador
2. Faça uma busca por qualquer carta
3. Clique com botão direito em um card de produto
4. Selecione "Inspecionar" ou "Inspecionar Elemento"

### Passo 2: Encontrar o Container Principal

Procure pelo elemento HTML que envolve TODAS as informações de uma carta:

```html
<div class="product-item">
  <img src="carta.jpg" />
  <h3 class="product-name">Nome da Carta</h3>
  <span class="product-price">R$ 10,00</span>
  <span class="stock">5 em estoque</span>
  <a href="/produto/123">Ver mais</a>
</div>
```

O seletor do container seria: `.product-item`

### Passo 3: Identificar Cada Elemento

Anote os seletores CSS para:
- Nome da carta
- Preço
- Estoque (se disponível)
- Imagem
- Link para produto

## Exemplos de Seletores Comuns

### Por Classe
```javascript
cardName: '.product-name'
cardPrice: '.price, .product-price, .valor'
```

### Por Tag HTML
```javascript
cardName: 'h3, h4'
cardImage: 'img'
cardLink: 'a'
```

### Por Hierarquia
```javascript
cardPrice: '.product-info .price'
cardName: '.card-body h3'
```

### Múltiplos Seletores (tentará todos)
```javascript
cardPrice: '.price, .product-price, .valor, span.preco'
```

## Ajustando um Scraper Específico

### Exemplo: Ajustar o Megageek

1. Abra [server/scrapers/megageek.js](server/scrapers/megageek.js)

2. Se os seletores padrão não funcionarem, adicione configuração customizada:

```javascript
const createBaseScraper = require('./baseScraper');

module.exports = createBaseScraper({
  baseUrl: 'https://www.megageek.com.br/?view=ecom/itens&tcg=19',
  storeName: 'Megageek',
  searchParam: 'txt_buscar',
  selectors: {
    cardContainer: '.produto-card, .item-produto',
    cardName: 'h3.nome-carta, .titulo-produto',
    cardPrice: '.preco-final, .valor',
    cardStock: '.quantidade, .estoque-info',
    cardImage: 'img.card-image',
    cardLink: 'a.link-produto'
  }
});
```

## Testando o Scraper

### Via API

```bash
# Testar loja específica
curl "http://localhost:3001/api/cards/search/megageek?name=Ardent"
```

### Verificar Logs

O servidor mostra logs úteis:
```
[Megageek] Buscando: https://www.megageek.com.br/?view=ecom/itens&tcg=19&txt_buscar=Ardent
[Megageek] Encontradas 5 cartas
```

## Problemas Comuns e Soluções

### Problema: Nenhuma carta encontrada

**Causa:** Seletores CSS incorretos

**Solução:**
1. Inspecione o HTML do site
2. Ajuste os seletores no arquivo do scraper
3. Use múltiplos seletores como fallback

### Problema: Preços não são parseados corretamente

**Causa:** Formato de preço diferente

**Solução:** O `baseScraper.js` já tenta lidar com formatos como:
- R$ 10,00
- 10,00
- R$10.00

Se ainda não funcionar, pode ser necessário customizar a função `parsePrice`.

### Problema: Site bloqueia requisições

**Causa:** Anti-bot ou rate limiting

**Solução:**
1. Adicionar delays entre requisições
2. Usar headers mais realistas
3. Em casos extremos, usar Puppeteer (já está instalado)

## Criando um Scraper do Zero

### Para uma nova loja:

1. Crie o arquivo: `server/scrapers/novaloja.js`

```javascript
const createBaseScraper = require('./baseScraper');

module.exports = createBaseScraper({
  baseUrl: 'https://www.novaloja.com.br/riftbound',
  storeName: 'Nova Loja',
  searchParam: 'search', // ou 'q', 'busca', etc.
  selectors: {
    // ... seus seletores aqui
  }
});
```

2. Adicione no `server/scrapers/index.js`:

```javascript
novaloja: {
  name: 'Nova Loja',
  url: 'https://www.novaloja.com.br/riftbound',
  scraper: require('./novaloja')
}
```

## Scraper Avançado com Puppeteer

Se o site usar JavaScript para renderizar conteúdo:

```javascript
const puppeteer = require('puppeteer');

async function scraperComPuppeteer(cardName) {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  await page.goto(`https://loja.com.br/busca?q=${cardName}`);
  await page.waitForSelector('.produto-card');

  const results = await page.evaluate(() => {
    const cards = document.querySelectorAll('.produto-card');
    return Array.from(cards).map(card => ({
      name: card.querySelector('.nome')?.textContent,
      price: card.querySelector('.preco')?.textContent,
      // ... mais campos
    }));
  });

  await browser.close();
  return results;
}

module.exports = scraperComPuppeteer;
```

## Dicas Finais

1. Sempre teste com cartas reais
2. Use múltiplos seletores como fallback
3. Logs são seus amigos - adicione `console.log` para debug
4. Alguns sites podem mudar HTML frequentemente
5. Respeite os termos de uso dos sites
