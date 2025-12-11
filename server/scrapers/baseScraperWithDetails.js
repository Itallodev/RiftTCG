const axios = require('axios');
const cheerio = require('cheerio');
const { scrapeProductDetails } = require('./detailScraper');

/**
 * Scraper com busca de detalhes dos produtos
 * Busca preços e estoques REAIS das páginas individuais
 * Filtra apenas produtos com estoque >= 1
 */
function createDetailedScraper(config) {
  const {
    baseUrl,
    storeName,
    searchParam = 'txt_buscar',
    maxProducts = 10 // Limitar para não sobrecarregar
  } = config;

  return async function scraper(cardName) {
    try {
      // 1. Buscar listagem de produtos
      const searchUrl = `${baseUrl}&${searchParam}=${encodeURIComponent(cardName)}`;
      console.log(`[${storeName}] Buscando: ${searchUrl}`);

      const response = await axios.get(searchUrl, {
        timeout: 15000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept': 'text/html',
        }
      });

      const $ = cheerio.load(response.data);
      const productLinks = [];

      // 2. Extrair links dos produtos
      $('.card-item').each((index, element) => {
        if (index >= maxProducts) return false; // Limitar

        const $card = $(element);
        const name = $card.find('.card-desc .title a').first().text().trim();
        const linkUrl = $card.find('.card-desc .title a').attr('href') ||
                       $card.find('.card-img a').attr('href') || '';
        const imageUrl = $card.find('.card-img img').attr('data-src') ||
                        $card.find('.card-img img').attr('src') || '';

        if (name && linkUrl) {
          productLinks.push({
            name,
            url: normalizeUrl(linkUrl, baseUrl),
            imageUrl: normalizeUrl(imageUrl, baseUrl)
          });
        }
      });

      console.log(`[${storeName}] Encontrados ${productLinks.length} produtos, buscando detalhes...`);

      // 3. Buscar detalhes de cada produto em paralelo (mas limitado)
      const results = [];
      const batchSize = 3; // Processar em lotes de 3 por vez

      for (let i = 0; i < productLinks.length; i += batchSize) {
        const batch = productLinks.slice(i, i + batchSize);

        const batchPromises = batch.map(async (product) => {
          // Pequeno delay para não sobrecarregar
          await new Promise(resolve => setTimeout(resolve, 300));

          const offers = await scrapeProductDetails(product.url, storeName);

          // Adicionar cada oferta como resultado separado
          offers.forEach(offer => {
            // Filtrar apenas ofertas com estoque >= 1
            if (offer.stock >= 1) {
              results.push({
                name: product.name,
                price: offer.price,
                priceFormatted: formatPrice(offer.price),
                stock: offer.stock,
                inStock: true,
                imageUrl: product.imageUrl,
                url: product.url,
                store: storeName,
                condition: offer.condition
              });
            }
          });
        });

        await Promise.all(batchPromises);
      }

      console.log(`[${storeName}] ${results.length} ofertas com estoque >= 1`);

      // Remover duplicatas
      const unique = results.filter((item, index, self) =>
        index === self.findIndex((t) =>
          t.name === item.name && t.price === item.price
        )
      );

      return unique;

    } catch (error) {
      console.error(`[${storeName}] Erro no scraper:`, error.message);
      return [];
    }
  };
}

function formatPrice(price) {
  return price.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function normalizeUrl(url, baseUrl) {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  if (url.startsWith('//')) return 'https:' + url;

  const domain = baseUrl.match(/https?:\/\/[^\/]+/)?.[0] || baseUrl;

  if (url.startsWith('/')) return domain + url;
  if (url.startsWith('./?')) return domain + url.substring(1);

  return domain + '/' + url;
}

module.exports = createDetailedScraper;
