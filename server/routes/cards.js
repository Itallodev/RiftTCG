const express = require('express');
const router = express.Router();
const scrapers = require('../scrapers');

// Cache simples em memória
const cache = new Map();
const CACHE_DURATION = process.env.CACHE_DURATION || 300000; // 5 minutos

// Buscar carta em todas as lojas
router.get('/search', async (req, res) => {
  try {
    const { name } = req.query;

    if (!name) {
      return res.status(400).json({ error: 'Nome da carta é obrigatório' });
    }

    // Verificar cache
    const cacheKey = `search_${name.toLowerCase()}`;
    const cached = cache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return res.json({ ...cached.data, fromCache: true });
    }

    // Buscar em todas as lojas em paralelo
    const results = await scrapers.searchAllStores(name);

    // Salvar no cache
    cache.set(cacheKey, {
      timestamp: Date.now(),
      data: results
    });

    res.json(results);
  } catch (error) {
    console.error('Erro na busca:', error);
    res.status(500).json({ error: 'Erro ao buscar cartas' });
  }
});

// Buscar carta em uma loja específica
router.get('/search/:store', async (req, res) => {
  try {
    const { store } = req.params;
    const { name } = req.query;

    if (!name) {
      return res.status(400).json({ error: 'Nome da carta é obrigatório' });
    }

    const scraper = scrapers.getStoreScraper(store);

    if (!scraper) {
      return res.status(404).json({ error: 'Loja não encontrada' });
    }

    const results = await scraper(name);
    res.json(results);
  } catch (error) {
    console.error(`Erro na busca em ${req.params.store}:`, error);
    res.status(500).json({ error: 'Erro ao buscar cartas' });
  }
});

// Listar lojas disponíveis
router.get('/stores', (req, res) => {
  res.json(scrapers.getStoreList());
});

module.exports = router;
