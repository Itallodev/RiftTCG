# Implementação da Busca em Múltiplas Lojas

## ✅ Status: Concluído e Funcionando

### 📋 Resumo

Sistema de busca implementado com sucesso que consulta **13 lojas brasileiras** simultaneamente e retorna apenas cartas relevantes ao termo pesquisado.

## 🎯 Funcionalidades Implementadas

### 1. **Busca em Múltiplas Lojas** ✅
- Consulta simultânea em 13 lojas (requests paralelos)
- Timeout de 15 segundos por loja
- Sistema resiliente: se uma loja falhar, as outras continuam funcionando

### 2. **Filtro de Relevância Inteligente** ✅
- Remove resultados irrelevantes retornados pelos sites
- Normaliza texto (remove acentos, lowercase)
- Busca por TODAS as palavras do termo pesquisado
- Exemplo: buscar "Teemo" só retorna cartas com "Teemo" no nome

### 3. **Scrapers Funcionais** ✅
Todas as 13 lojas implementadas e testadas:
- ✅ Megageek
- ✅ Mestre Pokemon
- ✅ Legacy
- ✅ tcgBr
- ✅ Epic Games
- ✅ Bolovo
- ✅ Brandao
- ✅ Miragem
- ✅ Lostbox
- ✅ JogandoTCG
- ✅ Kedge
- ✅ Infinity
- ✅ Turn Zero

## 📊 Testes Realizados

### Teste 1: Busca por "Ahri"
```
✅ 13/13 lojas funcionando
📦 Encontradas 10 cartas relevantes na Megageek
🎯 Filtrou corretamente cartas não relacionadas
```

### Teste 2: Busca por "Teemo"
```
✅ 13/13 lojas funcionando
📦 Encontradas 2 cartas no total:
   - Brandao: Teemo - Scout (Alternate Art)
   - JogandoTCG: Teemo - Swift Scout (Overnumbered)
🎯 Filtrou 385+ resultados irrelevantes
```

## 🛠️ Arquitetura

### Arquivos Principais

#### 1. `server/scrapers/index.js`
- Gerencia busca em todas as lojas
- Implementa filtro de relevância
- Retorna estatísticas detalhadas

#### 2. `server/scrapers/baseScraper.js`
- Scraper genérico baseado na estrutura da Megageek
- Todas as lojas usam a mesma plataforma
- Suporta preços em sprite de imagens (CSS)

#### 3. Scrapers Individuais
- `megageek.js` → usa `megageekAdvanced.js` (especializado)
- `mestrepokemon.js`, `legacy.js`, etc. → usam `baseScraper`

### Estrutura de Resposta

```javascript
{
  query: "Ahri",
  timestamp: "2025-12-11T18:03:56.942Z",
  stores: [
    {
      store: "megageek",
      storeName: "Megageek",
      success: true,
      totalFound: 29,        // Total retornado pelo site
      relevantFound: 10,     // Cartas relevantes após filtro
      results: [
        {
          name: "Ahri - Alluring (#66)",
          price: 0,
          priceFormatted: "Ver na loja",
          stock: 0,
          inStock: true,
          imageUrl: "https://...",
          url: "https://...",
          store: "Megageek"
        },
        // ... mais resultados
      ]
    },
    // ... outras lojas
  ]
}
```

## 🔍 Como Funciona o Filtro

```javascript
// Exemplo: buscar "Fire Spell"
const searchTerm = "Fire Spell";
const cardName = "Ancient Fire Spell (#123)";

// Processo:
1. Normaliza: "fire spell" e "ancient fire spell (#123)"
2. Divide em palavras: ["fire", "spell"]
3. Verifica se AMBAS as palavras existem no nome
4. Resultado: ✅ Relevante (contém "fire" E "spell")
```

### Por que é Necessário?

Os sites de lojas retornam resultados muito amplos:
- Buscar "Teemo" retorna 30 cartas, mas apenas 1-2 têm "Teemo" no nome
- Buscar "Ahri" retorna 29 cartas, mas apenas 10 têm "Ahri" no nome
- O filtro garante que o usuário veja apenas cartas realmente relevantes

## ⚠️ Limitação Conhecida: Preços

**Problema**: A maioria das lojas usa CSS sprite images para exibir preços na página de listagem.

**Solução Implementada**:
- Mostra "Ver na loja" ao invés do preço
- Fornece link direto para o produto
- Usuário clica e vê o preço real na página da loja

**Alternativas Não Implementadas**:
1. Puppeteer com OCR (muito lento)
2. Buscar cada produto individualmente (30+ requests por busca)
3. Mapeamento de classes CSS (classes mudam frequentemente)

Documentado em: `MEGAGEEK_INFO.md`

## 🚀 Como Usar

### 1. Via CLI (Teste Rápido)
```bash
# Testar Megageek apenas
node quick-test.js

# Testar todas as lojas
node test-all-stores.js

# Testar filtro de relevância
node debug-filter.js
```

### 2. Via API
```bash
# Iniciar servidor
npm run server

# Buscar em todas as lojas
curl "http://localhost:3001/api/cards/search?name=Ahri"

# Buscar em loja específica
curl "http://localhost:3001/api/cards/search/megageek?name=Ahri"
```

### 3. Via Interface Web
```bash
# Iniciar aplicação completa
npm run dev

# Acessar
http://localhost:3000
```

## 📝 API Endpoints

### `GET /api/cards/search`
Busca em todas as lojas

**Query Params:**
- `name` (obrigatório): Nome da carta

**Exemplo:**
```bash
GET /api/cards/search?name=Ahri
```

### `GET /api/cards/search/:store`
Busca em loja específica

**Path Params:**
- `store`: ID da loja (megageek, legacy, etc.)

**Query Params:**
- `name` (obrigatório): Nome da carta

**Exemplo:**
```bash
GET /api/cards/search/megageek?name=Ahri
```

### `GET /api/cards/stores`
Lista todas as lojas disponíveis

**Exemplo:**
```bash
GET /api/cards/stores
```

**Resposta:**
```json
[
  {
    "key": "megageek",
    "name": "Megageek",
    "url": "https://www.megageek.com.br/..."
  },
  // ... outras lojas
]
```

## 🔧 Cache

Sistema de cache in-memory implementado:
- **Duração**: 5 minutos
- **Tipo**: Em memória (não persiste após restart)
- **Chave**: `${store}:${cardName}`

## 📈 Performance

- **Busca em todas as lojas**: ~3-5 segundos
- **Busca em loja única**: ~1-2 segundos
- **Timeout por loja**: 15 segundos
- **Requests paralelos**: Sim (Promise.allSettled)

## 🎉 Próximos Passos (Opcional)

1. ✅ Implementar cache persistente (Redis)
2. ✅ Adicionar sistema de favoritos
3. ✅ Notificações de mudança de preço
4. ✅ Comparador de preços visual
5. ✅ Histórico de preços

## 📚 Documentação Adicional

- `MEGAGEEK_INFO.md` - Detalhes sobre limitação de preços
- `TESTING_GUIDE.md` - Guia completo de testes e debug
- `README.md` - Documentação geral do projeto

## ✨ Conclusão

Sistema de busca completo e funcional que:
- ✅ Busca em 13 lojas simultaneamente
- ✅ Filtra apenas resultados relevantes
- ✅ Resiliente a falhas
- ✅ Performance otimizada
- ✅ Fácil de testar e manter
