# 🚀 Bem-vindo ao Rift TCG Price Finder!

Este projeto permite buscar e comparar preços de cartas Riftbound em 13 lojas brasileiras.

## 📋 Início Rápido

### 1. Instalar Dependências

```bash
npm run install-all
```

Este comando irá instalar as dependências do backend E do frontend automaticamente.

### 2. Executar o Projeto

```bash
npm run dev
```

Isso irá iniciar:
- ✅ Backend (API) em http://localhost:3001
- ✅ Frontend (React) em http://localhost:3000

### 3. Acessar o Site

Abra seu navegador e acesse: **http://localhost:3000**

## 🎯 Como Usar

1. Digite o nome de uma carta no campo de busca (ex: "Ardent", "Fire", "Dragon")
2. Clique em "Buscar"
3. Aguarde enquanto o sistema busca em todas as 13 lojas
4. Veja os resultados organizados por carta ou loja
5. Compare preços e encontre a melhor oferta!

## 🏪 Lojas Suportadas

O sistema busca automaticamente em:

1. Megageek
2. Mestre Pokemon
3. Legacy
4. tcgBr
5. Epic Games
6. Bolovo
7. Brandao
8. Miragem
9. Lostbox
10. JogandoTCG
11. Kedge
12. Infinity
13. Turn Zero

## 📚 Documentação

- [INSTALL.md](INSTALL.md) - Guia detalhado de instalação
- [API_EXAMPLES.md](API_EXAMPLES.md) - Exemplos de uso da API
- [SCRAPER_GUIDE.md](SCRAPER_GUIDE.md) - Como ajustar os scrapers

## 🧪 Testar a API

### Opção 1: Via Navegador (Interface Visual)

Abra o arquivo [test.html](test.html) no seu navegador para testar a API com uma interface visual.

### Opção 2: Via Terminal

```bash
# Listar lojas
curl http://localhost:3001/api/cards/stores

# Buscar uma carta
curl "http://localhost:3001/api/cards/search?name=Ardent"

# Buscar em loja específica
curl "http://localhost:3001/api/cards/search/megageek?name=Ardent"
```

## 🎨 Funcionalidades

### Frontend (React)
- ✅ Busca em todas as lojas simultaneamente
- ✅ Comparação de preços em tempo real
- ✅ Filtro por loja
- ✅ Agrupamento por carta ou loja
- ✅ Ordenação por preço, nome ou loja
- ✅ Estatísticas (menor preço, maior preço, média)
- ✅ Indicação de estoque
- ✅ Links diretos para as lojas
- ✅ Interface moderna e responsiva
- ✅ Cache de 5 minutos

### Backend (Node.js)
- ✅ API REST com Express
- ✅ Web scraping com Cheerio/Axios
- ✅ Sistema de cache inteligente
- ✅ Buscas paralelas em todas as lojas
- ✅ Tratamento de erros robusto
- ✅ Arquitetura modular e extensível

## 🔧 Estrutura do Projeto

```
RiftTCG/
├── server/                    # Backend Node.js
│   ├── index.js              # Servidor Express
│   ├── routes/               # Rotas da API
│   │   └── cards.js
│   └── scrapers/             # Web scrapers
│       ├── index.js
│       ├── baseScraper.js    # Scraper base genérico
│       ├── megageek.js
│       ├── legacy.js
│       └── ... [outras lojas]
│
├── client/                    # Frontend React
│   ├── src/
│   │   ├── components/       # Componentes React
│   │   │   ├── SearchBar.jsx
│   │   │   ├── Results.jsx
│   │   │   ├── CardResult.jsx
│   │   │   └── StoreFilter.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── test.html                  # Teste da API (abrir no navegador)
├── package.json              # Dependências do backend
├── .env                      # Configurações
├── README.md                 # Documentação principal
├── INSTALL.md                # Guia de instalação
├── API_EXAMPLES.md           # Exemplos de uso da API
├── SCRAPER_GUIDE.md          # Como ajustar scrapers
└── START_HERE.md             # Este arquivo!
```

## 🛠️ Tecnologias Utilizadas

### Backend
- Node.js
- Express (servidor web)
- Axios (requisições HTTP)
- Cheerio (parsing HTML)
- Puppeteer (scraping avançado, se necessário)

### Frontend
- React 18
- Vite (build tool)
- Axios (requisições HTTP)
- CSS moderno (variáveis, grid, flexbox)

## 🐛 Solução de Problemas

### Porta já em uso
```bash
# Windows - Matar processo na porta 3001
netstat -ano | findstr :3001
taskkill /PID [PID] /F

# Linux/Mac
lsof -ti:3001 | xargs kill
```

### Scrapers não retornam resultados

1. Os seletores CSS podem precisar de ajuste
2. Consulte o [SCRAPER_GUIDE.md](SCRAPER_GUIDE.md)
3. Use o `test.html` para verificar qual loja está falhando

### Erro ao instalar dependências

```bash
# Limpar cache e reinstalar
rm -rf node_modules client/node_modules
npm cache clean --force
npm run install-all
```

## 🚀 Próximos Passos

### Melhorias Sugeridas

1. **Histórico de Preços**
   - Salvar preços em banco de dados
   - Gráfico de variação de preço

2. **Notificações**
   - Alertar quando carta entrar em estoque
   - Alertar quando preço baixar

3. **Favoritos**
   - Salvar cartas favoritas
   - Monitorar preços automaticamente

4. **Comparação Avançada**
   - Comparar múltiplas cartas
   - Calcular melhor combo de compra

5. **Export**
   - Exportar resultados para CSV/Excel
   - Compartilhar comparações

## 📝 Contribuindo

Para adicionar uma nova loja:

1. Crie arquivo em `server/scrapers/novaloja.js`
2. Configure usando o `baseScraper.js`
3. Adicione no `server/scrapers/index.js`
4. Teste com o `test.html`

## 📄 Licença

MIT - Fique à vontade para usar e modificar!

## 🤝 Suporte

Se encontrar problemas:

1. Verifique os logs do servidor no terminal
2. Consulte a documentação nos arquivos .md
3. Use o `test.html` para debug da API
4. Ajuste os scrapers conforme necessário

---

**Dica:** Comece testando com uma carta popular como "Ardent" ou "Fire" para ver o sistema em ação!

🎮 Boas buscas e bons jogos!
