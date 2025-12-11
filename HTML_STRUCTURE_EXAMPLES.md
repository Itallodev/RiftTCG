# Exemplos de Estrutura HTML dos Sites

Este documento mostra exemplos da estrutura HTML esperada pelos scrapers e como identificar os seletores corretos.

## Estrutura Típica de Card de Produto

A maioria dos sites de e-commerce segue uma estrutura similar:

```html
<div class="product-card">
  <div class="product-image">
    <img src="imagem-carta.jpg" alt="Nome da Carta">
  </div>

  <div class="product-info">
    <h3 class="product-name">Nome da Carta</h3>

    <div class="product-pricing">
      <span class="price">R$ 10,00</span>
      <span class="old-price">R$ 15,00</span>
    </div>

    <div class="stock-info">
      <span class="stock-quantity">5 em estoque</span>
      <span class="stock-status">Disponível</span>
    </div>

    <a href="/produto/123" class="product-link">Ver Detalhes</a>
  </div>
</div>
```

## Variações Comuns

### Variação 1: Classes em Português
```html
<div class="item-produto">
  <img class="imagem-produto" src="carta.jpg">
  <h4 class="titulo-produto">Nome da Carta</h4>
  <span class="preco-produto">R$ 10,00</span>
  <span class="estoque">10 unidades</span>
</div>
```

### Variação 2: Estrutura com Data Attributes
```html
<div class="card" data-product-id="123">
  <img data-src="carta.jpg">
  <h3 data-product-name="Nome da Carta">Nome da Carta</h3>
  <span data-price="10.00">R$ 10,00</span>
  <span data-stock="5">5 em estoque</span>
</div>
```

### Variação 3: Grid com Flexbox
```html
<article class="product-grid-item">
  <figure>
    <img src="carta.jpg">
  </figure>
  <section class="details">
    <h2>Nome da Carta</h2>
    <p class="price-tag">10,00</p>
    <small class="availability">Disponível</small>
  </section>
</article>
```

## Como Identificar os Seletores

### Passo 1: Inspecionar o HTML

1. Abra o site da loja
2. Faça uma busca
3. Clique com botão direito em um card
4. Selecione "Inspecionar" (F12)

### Passo 2: Identificar o Container Principal

Procure pelo elemento que envolve TODO o conteúdo de uma carta:

```html
<!-- Este é o container principal -->
<div class="product-item">
  <!-- Tudo da carta está aqui dentro -->
</div>
```

Possíveis classes de container:
- `.product-item`
- `.card`
- `.item-produto`
- `.product-card`
- `.grid-item`
- `[data-product]`

### Passo 3: Identificar Cada Elemento

#### Nome da Carta
```html
<!-- Exemplos comuns -->
<h3 class="product-name">Nome</h3>
<h4 class="titulo">Nome</h4>
<span class="card-title">Nome</span>
<div class="name">Nome</div>

<!-- Seletor CSS -->
'.product-name, h3, h4, .titulo, .card-title'
```

#### Preço
```html
<!-- Exemplos comuns -->
<span class="price">R$ 10,00</span>
<div class="preco">10,00</div>
<strong class="valor">R$10.00</strong>
<p class="product-price">R$ 10,00</p>

<!-- Seletor CSS -->
'.price, .preco, .valor, .product-price'
```

#### Estoque
```html
<!-- Exemplos comuns -->
<span class="stock">5 em estoque</span>
<div class="estoque">Disponível</div>
<p class="availability">10 unidades</p>
<small class="qty">5</small>

<!-- Seletor CSS -->
'.stock, .estoque, .availability, .qty'
```

#### Imagem
```html
<!-- Exemplos comuns -->
<img src="carta.jpg" class="product-image">
<img data-src="carta.jpg">
<picture>
  <source srcset="carta.webp">
  <img src="carta.jpg">
</picture>

<!-- Seletor CSS -->
'img, .product-image, [data-src]'
```

#### Link
```html
<!-- Exemplos comuns -->
<a href="/produto/123" class="product-link">Ver</a>
<a href="/produto/123">
  <!-- Pode envolver o card inteiro -->
</a>

<!-- Seletor CSS -->
'a, .product-link, [href*="/produto"]'
```

## Exemplos Reais (Hipotéticos)

### Megageek (Exemplo)
```html
<div class="produto-card">
  <a href="/produto/123">
    <img src="carta.jpg" alt="Nome">
  </a>
  <h3 class="nome-carta">Nome da Carta</h3>
  <span class="preco-final">R$ 10,00</span>
  <span class="quantidade">5 unid.</span>
</div>
```

**Configuração do Scraper:**
```javascript
selectors: {
  cardContainer: '.produto-card',
  cardName: 'h3.nome-carta',
  cardPrice: '.preco-final',
  cardStock: '.quantidade',
  cardImage: 'img',
  cardLink: 'a'
}
```

### Legacy (Exemplo)
```html
<article class="card-tcg">
  <div class="card-image">
    <img src="carta.jpg">
  </div>
  <div class="card-info">
    <h4 class="titulo">Nome da Carta</h4>
    <div class="pricing">
      <span class="price-current">R$ 10,00</span>
    </div>
    <div class="stock-badge">Em estoque: 3</div>
  </div>
  <a href="/ver/123" class="btn-view">Ver</a>
</article>
```

**Configuração do Scraper:**
```javascript
selectors: {
  cardContainer: 'article.card-tcg',
  cardName: 'h4.titulo',
  cardPrice: '.price-current',
  cardStock: '.stock-badge',
  cardImage: '.card-image img',
  cardLink: 'a.btn-view'
}
```

## Testando os Seletores

### No Console do Browser

Abra o console (F12) e teste:

```javascript
// Verificar quantos containers foram encontrados
document.querySelectorAll('.product-item').length

// Ver o primeiro item
document.querySelector('.product-item')

// Extrair nome do primeiro item
document.querySelector('.product-item .product-name').textContent

// Extrair preço do primeiro item
document.querySelector('.product-item .price').textContent

// Ver todos os nomes
Array.from(document.querySelectorAll('.product-item')).map(
  item => item.querySelector('.product-name').textContent
)
```

## Problemas Comuns

### 1. Conteúdo Carregado via JavaScript

**Sintoma:** O HTML não mostra os produtos no código fonte

**Solução:** Usar Puppeteer ao invés de Cheerio

```javascript
const puppeteer = require('puppeteer');

async function scraper(cardName) {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  await page.goto(`https://loja.com/busca?q=${cardName}`);

  // Aguardar elementos carregarem
  await page.waitForSelector('.product-item');

  const results = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.product-item')).map(card => ({
      name: card.querySelector('.name')?.textContent,
      price: card.querySelector('.price')?.textContent,
      // ... etc
    }));
  });

  await browser.close();
  return results;
}
```

### 2. Múltiplas Variações de Preço

```html
<div class="pricing">
  <span class="old-price">R$ 15,00</span>
  <span class="price">R$ 10,00</span>
  <span class="discount">-33%</span>
</div>
```

**Solução:** Ser específico no seletor
```javascript
cardPrice: '.pricing .price:not(.old-price)'
```

### 3. Texto com Formatação Extra

```html
<span class="price">
  De: R$ 15,00
  Por: R$ 10,00
</span>
```

**Solução:** O `baseScraper.js` já limpa o texto automaticamente usando regex.

### 4. Imagens Lazy Loading

```html
<img data-src="carta.jpg" src="placeholder.jpg">
```

**Solução:** Buscar no atributo correto
```javascript
// No baseScraper.js, modificar:
const imageUrl = $card.find('img').attr('data-src') ||
                $card.find('img').attr('src') || '';
```

## Ferramentas Úteis

### Chrome DevTools
- Elements: Ver estrutura HTML
- Console: Testar seletores
- Network: Ver requisições

### Extensões Chrome/Firefox
- **SelectorGadget**: Gera seletores CSS automaticamente
- **Web Scraper**: Teste de scraping visual
- **ChroPath**: Teste de XPath e CSS selectors

### Testar Regex para Preços

```javascript
// Teste no console do navegador
const priceText = "R$ 10,50";
const cleaned = priceText.replace(/[^\d,\.]/g, '').replace(',', '.');
parseFloat(cleaned); // 10.50
```

## Padrões de URL de Busca

### Padrão 1: Query Parameter
```
https://loja.com/produtos?busca=Ardent
https://loja.com/search?q=Ardent&tcg=19
```

### Padrão 2: Path Parameter
```
https://loja.com/buscar/Ardent
https://loja.com/s/Ardent
```

### Padrão 3: Hash Fragment
```
https://loja.com/#/search/Ardent
https://loja.com/#!/busca?q=Ardent
```

### Padrão 4: POST Request
```javascript
// Requer envio via POST ao invés de GET
const response = await axios.post('https://loja.com/api/search', {
  query: 'Ardent',
  tcg: 19
});
```

## Debug Tips

### 1. Adicionar Logs Detalhados

```javascript
console.log(`[${storeName}] Container selector:`, selectors.cardContainer);
console.log(`[${storeName}] Cards found:`, $(selectors.cardContainer).length);

$(selectors.cardContainer).each((index, element) => {
  console.log(`[${storeName}] Card ${index}:`, {
    name: $(element).find(selectors.cardName).text(),
    price: $(element).find(selectors.cardPrice).text(),
    stock: $(element).find(selectors.cardStock).text()
  });
});
```

### 2. Salvar HTML para Análise

```javascript
const fs = require('fs');
fs.writeFileSync('debug.html', response.data);
console.log('HTML salvo em debug.html');
```

### 3. Testar com Diferentes Buscas

```javascript
// Teste com termos variados
const testQueries = ['Ardent', 'Fire', 'Dragon', 'Spell'];

for (const query of testQueries) {
  console.log(`Testing: ${query}`);
  const results = await scraper(query);
  console.log(`Found: ${results.length} results`);
}
```

## Conclusão

Cada site é único, mas a maioria segue padrões similares. Use este guia como referência e ajuste os seletores conforme necessário para cada loja específica.

**Lembre-se:**
- Sempre teste seus seletores no console do navegador primeiro
- Use múltiplos seletores como fallback: `'.price, .preco, .valor'`
- Adicione logs para debug
- Respeite os termos de uso dos sites
