# Guia de Instalação - Rift TCG Price Finder

## Pré-requisitos

- Node.js 18+ instalado
- npm ou yarn

## Instalação Completa

### Opção 1: Instalação Automática (Recomendado)

```bash
# Instalar todas as dependências (backend e frontend)
npm run install-all
```

### Opção 2: Instalação Manual

```bash
# Instalar dependências do backend
npm install

# Instalar dependências do frontend
cd client
npm install
cd ..
```

## Executar o Projeto

### Desenvolvimento (Backend + Frontend)

```bash
# Executar backend e frontend simultaneamente
npm run dev
```

Isso irá iniciar:
- Backend em http://localhost:3001
- Frontend em http://localhost:3000

### Executar Separadamente

```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

## Testar a API

### Listar lojas disponíveis

```bash
curl http://localhost:3001/api/cards/stores
```

### Buscar uma carta

```bash
curl "http://localhost:3001/api/cards/search?name=Ardent"
```

### Buscar em uma loja específica

```bash
curl "http://localhost:3001/api/cards/search/megageek?name=Ardent"
```

## Estrutura de Pastas

```
RiftTCG/
├── server/                 # Backend
│   ├── index.js           # Servidor Express
│   ├── routes/            # Rotas da API
│   │   └── cards.js
│   └── scrapers/          # Scrapers das lojas
│       ├── index.js
│       ├── baseScraper.js
│       └── [lojas].js
├── client/                # Frontend React
│   ├── src/
│   │   ├── components/   # Componentes React
│   │   ├── App.jsx       # App principal
│   │   └── main.jsx
│   └── package.json
└── package.json          # Dependências do backend
```

## Possíveis Problemas

### Erro de porta em uso

Se a porta 3001 ou 3000 já estiver em uso:

```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID [PID] /F

# Linux/Mac
lsof -ti:3001 | xargs kill
```

### Erro ao fazer scraping

- Verifique sua conexão com a internet
- Alguns sites podem ter proteção anti-bot
- O scraper pode precisar de ajustes nos seletores CSS

## Próximos Passos

1. Testar a busca com diferentes nomes de cartas
2. Ajustar os seletores CSS no baseScraper.js se necessário
3. Adicionar mais funcionalidades (histórico, favoritos, etc.)

## Notas

- O cache de busca dura 5 minutos por padrão
- Os scrapers funcionam em paralelo para maior velocidade
- Algumas lojas podem demorar mais para responder
