# Rift TCG Price Finder

Site para buscar e comparar preços de cartas Riftbound em **13 lojas brasileiras simultaneamente**.

## ✅ Status

- ✅ **13/13 lojas funcionando**
- ✅ **Filtro de relevância implementado**
- ✅ **Busca paralela otimizada**
- ⚠️ Preços exibem "Ver na loja" (limitação de CSS sprites)

## 🏪 Lojas Suportadas

Todas as lojas estão funcionando e testadas:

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

## 🚀 Instalação e Uso

```bash
# Instalar dependências
npm run install-all

# Executar em modo desenvolvimento
npm run dev

# Apenas backend
npm run server

# Apenas frontend
npm run client
```

## 🧪 Testes

```bash
# Teste rápido (Megageek)
node quick-test.js

# Testar todas as lojas
node test-all-stores.js

# Testar filtro de relevância
node debug-filter.js
```

## 📋 Estrutura do Projeto

```
RiftTCG/
├── server/
│   ├── scrapers/
│   │   ├── index.js              # Gerenciador de lojas e filtro
│   │   ├── baseScraper.js        # Scraper genérico
│   │   ├── megageekAdvanced.js   # Scraper especializado Megageek
│   │   └── [outras lojas].js     # Scrapers individuais
│   ├── routes/
│   │   └── cards.js              # Rotas da API
│   └── index.js                  # Servidor Express
├── client/                       # Frontend React
├── SEARCH_IMPLEMENTATION.md      # Documentação da implementação
├── MEGAGEEK_INFO.md              # Detalhes sobre preços
└── TESTING_GUIDE.md              # Guia de testes
```

## ✨ Funcionalidades

- 🔍 **Busca inteligente** - Filtra apenas cartas relevantes ao termo pesquisado
- 💰 **13 lojas simultâneas** - Busca paralela em todas as lojas
- 📊 **Ver disponibilidade** - Mostra estoque e links diretos
- 🏪 **Filtrar por loja** - Busque em lojas específicas
- 🔄 **Cache de 5 minutos** - Resultados armazenados temporariamente
- ⚡ **Performance otimizada** - Resposta em 3-5 segundos
- 🛡️ **Sistema resiliente** - Uma loja com falha não afeta as outras

## 🎯 Exemplo de Uso

### Busca por "Ahri":
```
✅ 13 lojas consultadas
📦 10 cartas relevantes encontradas
🎯 385+ resultados irrelevantes filtrados
⏱️ Tempo: ~3 segundos
```

### Busca por "Teemo":
```
✅ 13 lojas consultadas
📦 2 cartas encontradas:
   - Brandao: Teemo - Scout (Alternate Art)
   - JogandoTCG: Teemo - Swift Scout (Overnumbered)
```

## 📡 API Endpoints

### Buscar em todas as lojas
```bash
GET /api/cards/search?name=Ahri
```

### Buscar em loja específica
```bash
GET /api/cards/search/megageek?name=Ahri
```

### Listar lojas
```bash
GET /api/cards/stores
```

## 📚 Documentação

- **[SEARCH_IMPLEMENTATION.md](SEARCH_IMPLEMENTATION.md)** - Detalhes da implementação
- **[MEGAGEEK_INFO.md](MEGAGEEK_INFO.md)** - Limitação de preços (CSS sprites)
- **[TESTING_GUIDE.md](TESTING_GUIDE.md)** - Guia completo de testes
