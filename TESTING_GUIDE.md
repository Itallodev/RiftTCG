# Guia de Testes e Debug dos Scrapers

## 🧪 Como Testar os Scrapers

### Opção 1: Teste Rápido via Script

```bash
# Testar o scraper da Megageek
node test-scraper.js
```

Este script irá testar várias buscas e mostrar os resultados.

### Opção 2: Testar via API

1. Inicie o servidor:
```bash
npm run server
```

2. Em outro terminal, faça uma requisição:
```bash
# Testar Megageek específica
curl "http://localhost:3001/api/cards/search/megageek?name=Ahri"

# Testar todas as lojas
curl "http://localhost:3001/api/cards/search?name=Ahri"
```

### Opção 3: Testar no Browser

1. Inicie o servidor completo:
```bash
npm run dev
```

2. Abra: http://localhost:3000

3. Digite o nome de uma carta e busque

## 🔍 Como Identificar Problemas

### 1. Verificar os Logs do Servidor

Ao executar `npm run server` ou `npm run dev`, você verá logs como:

```
[Megageek] Buscando: https://www.megageek.com.br/?view=ecom/itens&tcg=19&txt_buscar=Ahri
[Megageek] Encontradas 5 cartas
```

**Problemas comuns:**
- `Encontradas 0 cartas` → Os seletores CSS estão incorretos
- `Erro no scraper: timeout` → O site está lento ou bloqueou
- `Erro ao processar item` → Estrutura HTML mudou

### 2. Inspecionar o HTML do Site

```bash
# Salvar HTML para análise (adicione no scraper)
const fs = require('fs');
fs.writeFileSync('debug-megageek.html', response.data);
```

Depois abra o arquivo `debug-megageek.html` no navegador e inspecione.

### 3. Usar Puppeteer para Ver a Página

Se o scraper normal não funcionar, use a versão Puppeteer que salva screenshot:

```javascript
// Em megageek.js, temporariamente use:
module.exports = require('./megageekPuppeteer');
```

Isso irá gerar `debug-megageek.png` quando houver erro.

## 🛠️ Ajustando os Scrapers

### Estrutura Atual da Megageek

Baseado na imagem fornecida, a Megageek usa uma estrutura de **tabela** com:

1. **Loja** (coluna 1)
2. **Idioma** (coluna 2)
3. **Qualidade** (coluna 3)
4. **Extras** (coluna 4)
5. **Estoque** (coluna 5)
6. **Preço** (coluna 6)

### Exemplo de HTML Esperado

```html
<table class="table-cards">
  <tbody>
    <tr>
      <td>006</td>
      <td>🇺🇸</td>
      <td>NM</td>
      <td>-</td>
      <td>2 unid.</td>
      <td>R$ 55,00</td>
      <td><button>COMPRAR</button></td>
    </tr>
  </tbody>
</table>
```

### Como Ajustar os Seletores

1. **Abra a página no navegador**
   - Vá para: https://www.megageek.com.br/?view=ecom/itens&tcg=19&txt_buscar=Ahri

2. **Inspecione o HTML** (F12)

3. **Identifique os seletores corretos:**

```javascript
// No console do browser:

// Contar linhas da tabela
document.querySelectorAll('table tbody tr').length

// Ver primeira linha
document.querySelector('table tbody tr')

// Extrair preço da primeira linha
document.querySelector('table tbody tr td:nth-child(6)').textContent

// Extrair estoque da primeira linha
document.querySelector('table tbody tr td:nth-child(5)').textContent

// Extrair nome da carta (geralmente está fora da tabela)
document.querySelector('h1, .card-title, [class*="product-name"]').textContent
```

4. **Atualize o scraper com os seletores corretos**

## 📊 Estrutura de Resposta Esperada

O scraper deve retornar um array de objetos:

```javascript
[
  {
    name: "Ahri - Alluring (Alternate Art) (#66A)",
    price: 55.00,
    priceFormatted: "R$ 55,00",
    stock: 2,
    inStock: true,
    imageUrl: "https://www.megageek.com.br/images/card.jpg",
    url: "https://www.megageek.com.br/?view=ecom/produto&id=123",
    store: "Megageek"
  }
]
```

## 🐛 Debug Avançado

### Salvar HTML Completo

Adicione no início da função scraper:

```javascript
const fs = require('fs');

// Após receber o response
fs.writeFileSync('debug.html', response.data);
console.log('HTML salvo em debug.html');
```

### Testar Seletores no Código

```javascript
// Adicione logs detalhados
console.log('Testando seletores:');
console.log('- Containers encontrados:', $(selectors.cardContainer).length);

$(selectors.cardContainer).each((index, element) => {
  const $card = $(element);
  console.log(`\nCard ${index}:`);
  console.log('  Nome:', $card.find(selectors.cardName).text());
  console.log('  Preço:', $card.find(selectors.cardPrice).text());
  console.log('  Estoque:', $card.find(selectors.cardStock).text());
});
```

### Usar Puppeteer para Debug Visual

```javascript
// Salvar screenshot antes de fechar
await page.screenshot({
  path: 'screenshot-debug.png',
  fullPage: true
});

// Salvar HTML da página renderizada
const html = await page.content();
fs.writeFileSync('page-rendered.html', html);
```

## 🔄 Testando Diferentes Cenários

### 1. Teste com Nomes Diferentes

```javascript
const testCases = [
  'Ahri',              // Nome exato
  'Alluring',          // Parte do nome
  'Dragon',            // Termo genérico
  '#66A',              // Número da carta
  'Fire Spell'         // Múltiplas palavras
];
```

### 2. Teste com Caracteres Especiais

```javascript
const specialChars = [
  'Pokémon',           // Acentos
  'Fire & Ice',        // &
  'Dragon/Phoenix',    // /
  "Warrior's Blade"    // Apóstrofo
];
```

### 3. Teste de Performance

```javascript
console.time('scraper');
const results = await megageekScraper('Ahri');
console.timeEnd('scraper');
console.log(`Tempo: XXms para ${results.length} resultados`);
```

## 📝 Checklist de Teste

- [ ] Scraper retorna resultados com nome válido?
- [ ] Preços estão sendo parseados corretamente?
- [ ] Estoque está sendo extraído?
- [ ] URLs estão completas (começam com http)?
- [ ] Imagens estão com URL completa?
- [ ] Não há duplicatas nos resultados?
- [ ] Funciona com nomes parciais?
- [ ] Funciona com caracteres especiais?
- [ ] Tempo de resposta < 10 segundos?
- [ ] Erros são tratados graciosamente?

## 🚨 Problemas Comuns e Soluções

### Problema: "Encontradas 0 cartas"

**Causa:** Seletores CSS incorretos

**Solução:**
1. Salve o HTML: `fs.writeFileSync('debug.html', response.data)`
2. Abra no browser e inspecione
3. Atualize os seletores no scraper

### Problema: "Timeout" ou "ECONNREFUSED"

**Causa:** Site está bloqueando ou lento

**Solução:**
1. Aumentar timeout: `timeout: 30000`
2. Adicionar delay entre requisições
3. Usar Puppeteer ao invés de Axios

### Problema: Preços com valor 0

**Causa:** Regex de parse não está pegando o formato correto

**Solução:**
```javascript
// Testar diferentes formatos
console.log(parsePrice('R$ 55,00'));    // 55.00
console.log(parsePrice('55.00'));       // 55.00
console.log(parsePrice('R$55,00'));     // 55.00
console.log(parsePrice('55,00'));       // 55.00
```

### Problema: Duplicatas nos resultados

**Causa:** Múltiplas variações da mesma carta

**Solução:**
```javascript
// Filtrar duplicatas
const unique = results.filter((item, index, self) =>
  index === self.findIndex((t) => (
    t.name === item.name && t.price === item.price
  ))
);
```

## 🎯 Próximos Passos

Depois de ter o scraper funcionando:

1. **Teste todas as outras lojas** seguindo o mesmo processo
2. **Documente as particularidades** de cada loja
3. **Crie scrapers específicos** para lojas com estruturas muito diferentes
4. **Implemente cache** para não sobrecarregar os sites
5. **Adicione retry logic** para requisições que falharem

## 📚 Recursos Úteis

- **Cheerio Docs**: https://cheerio.js.org/
- **Puppeteer Docs**: https://pptr.dev/
- **CSS Selectors Reference**: https://www.w3schools.com/cssref/css_selectors.asp
- **Regex Testing**: https://regex101.com/

## 🤝 Contribuindo

Quando conseguir fazer um scraper funcionar para uma loja:

1. Documente os seletores usados
2. Adicione exemplos de HTML da loja
3. Compartilhe dicas específicas daquela loja
4. Atualize este guia com novos aprendizados
