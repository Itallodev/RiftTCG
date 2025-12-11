# Informações sobre o Scraper da Megageek

## ✅ Status: Funcionando

O scraper da Megageek está funcionando e retorna os nomes das cartas e links para os produtos.

## ⚠️ Limitação dos Preços

**IMPORTANTE**: Os preços na página de listagem da Megageek são exibidos usando **sprites de imagens CSS**. Isso significa que cada dígito do preço é uma pequena imagem de fundo, tornando impossível extrair o valor numérico diretamente via scraping HTML.

### Exemplo da Estrutura de Preço:

```html
<div class="price">
  <div class="vidlbl">R$</div>
  <div class="vidgmi">
    <div class="dPmDk nBtBr zCdTx">&nbsp;</div> <!-- Dígito 5 -->
    <div class="zCdTx mEfJy nBtBr">&nbsp;</div>  <!-- Dígito 5 -->
    <div style="width:5px;...">&nbsp;</div>       <!-- Vírgula -->
    <div class="zCdTx mEfJy nBtBr">&nbsp;</div>  <!-- Dígito 0 -->
    <div class="nBtBr mEfJy zCdTx">&nbsp;</div>  <!-- Dígito 0 -->
  </div>
</div>
```

Cada classe CSS (como `dPmDk`, `mEfJy`, etc.) representa um número diferente através de `background-position` em um sprite de imagem.

## 💡 Solução Atual

O scraper retorna:
- ✅ Nome da carta
- ✅ Link direto para o produto
- ✅ Imagem da carta
- ⚠️ Preço = **"Ver na loja"** (link clicável)

O usuário precisa clicar no link para ver o preço real na página do produto.

## 🔧 Soluções Alternativas (Não Implementadas)

### Opção 1: Mapeamento de Classes CSS
Mapear cada classe CSS para seu número correspondente. **Problema**: As classes mudam frequentemente.

```javascript
const digitMap = {
  'dPmDk': '5',
  'mEfJy': '0',
  'zOaWk': '1',
  // ... etc
};
```

### Opção 2: Buscar Detalhes de Cada Produto
Acessar cada URL de produto individualmente para extrair o preço. **Problema**: Muito lento (30+ requisições).

Arquivo criado: `server/scrapers/megageekWithDetails.js` (não está sendo usado por padrão)

### Opção 3: Puppeteer com OCR
Usar Puppeteer para carregar a página e OCR para ler os números nas imagens. **Problema**: Complexo e lento.

### Opção 4: API Oficial
Verificar se a Megageek tem uma API oficial. **Status**: Não encontrada.

## 📊 Resultados

### Exemplo de Busca por "Ahri":

```json
{
  "name": "Ahri - Alluring (Alternate Art) (#66A)",
  "price": 0,
  "priceFormatted": "Ver na loja",
  "stock": 0,
  "inStock": true,
  "imageUrl": "https://repositorio.sbrauble.com/...",
  "url": "https://www.megageek.com.br/?view=ecom/item&tcg=19&edicao=1&cardID=66A&card=346",
  "store": "Megageek"
}
```

## 🎯 Recomendação

Para obter preços precisos da Megageek, recomendamos:

1. **Usar o link fornecido** - O usuário clica e vê o preço na loja
2. **Implementar busca manual** - Permitir que o usuário adicione o preço manualmente
3. **Focar em outras lojas** - Priorizar lojas que exibem preços em texto HTML

## 🔄 Outras Lojas

As outras lojas da lista provavelmente usam estruturas diferentes e podem ter os preços em texto normal. O scraper base (`baseScraper.js`) foi desenvolvido para funcionar com essas estruturas mais comuns.

### Prioridade de Testes:

1. ✅ **Megageek** - Funciona (sem preços)
2. 🔄 **Mestre Pokemon** - Testar
3. 🔄 **Legacy** - Testar
4. 🔄 **tcgBr** - Testar
5. ... (outras lojas)

## 💻 Como Usar

### Via CLI:
```bash
node quick-test.js
```

### Via API:
```bash
curl "http://localhost:3001/api/cards/search/megageek?name=Ahri"
```

### Via Interface Web:
```
http://localhost:3000
```

## 📝 Notas

- O scraper retorna até 30 resultados por busca (limitação da página)
- As imagens usam lazy loading (`data-src`)
- Links são normalizados para URLs completas
- Duplicatas são removidas baseado no nome

## 🐛 Troubleshooting

### Nenhuma carta encontrada?
- Verifique se o site está acessível
- Teste com nomes de cartas populares (Ahri, Fire, Dragon)
- Veja os logs do servidor para erros

### Erros de timeout?
- Aumente o timeout em `megageekAdvanced.js` (linha 17)
- Verifique sua conexão com a internet

### Estrutura HTML mudou?
- Salve o HTML: adicione `fs.writeFileSync('debug.html', response.data)` no scraper
- Analise o HTML e atualize os seletores CSS

## 🚀 Próximos Passos

1. Testar e ajustar scrapers para as outras 12 lojas
2. Implementar sistema de prioridade (lojas com preços primeiro)
3. Adicionar cache mais inteligente
4. Permitir que usuário marque lojas favoritas
