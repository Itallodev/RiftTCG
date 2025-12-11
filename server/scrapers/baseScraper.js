const axios = require('axios');
const cheerio = require('cheerio');

/**
 * Scraper base genérico para sites com estrutura similar
 * Baseado na estrutura da Megageek (todas as lojas listadas usam a mesma plataforma)
 */
function createBaseScraper(config) {
  const {
    baseUrl,
    storeName,
    searchParam = 'txt_buscar'
  } = config;

  return async function scraper(cardName) {
    try {
      // Construir URL de busca
      const searchUrl = `${baseUrl}&${searchParam}=${encodeURIComponent(cardName)}`;

      console.log(`[${storeName}] Buscando: ${searchUrl}`);

      // Fazer requisição
      const response = await axios.get(searchUrl, {
        timeout: 15000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
        }
      });

      const $ = cheerio.load(response.data);
      const results = [];

      // Buscar cards na página (estrutura padrão da plataforma)
      $('.card-item').each((index, element) => {
        try {
          const $card = $(element);

          // Extrair nome do título
          const name = $card.find('.card-desc .title a').first().text().trim();

          // Extrair preço (pode estar em sprite de imagens)
          const $priceDiv = $card.find('.card-desc .price');
          let priceText = '';
          if ($priceDiv.length > 0) {
            priceText = $priceDiv.text().trim();
          }

          // Extrair quantidade/estoque
          const $qtyDiv = $card.find('.card-desc .qty');
          let stockText = '';
          if ($qtyDiv.length > 0) {
            stockText = $qtyDiv.text().trim();
          }

          // Extrair imagem (usa lazy loading com data-src)
          let imageUrl = $card.find('.card-img img').attr('data-src') ||
                        $card.find('.card-img img').attr('src') || '';

          // Extrair link
          let linkUrl = $card.find('.card-desc .title a').attr('href') ||
                       $card.find('.card-img a').attr('href') || '';

          if (name) {
            const price = parsePrice(priceText);
            const stock = parseStock(stockText);

            // Algumas lojas podem ter preços em sprites de imagens
            // Nesses casos, o preço será 0 e mostraremos "Ver na loja"
            results.push({
              name,
              price: price || 0,
              priceFormatted: price > 0 ? formatPrice(price) : 'Ver na loja',
              stock: stock || 0,
              inStock: true, // Assumir disponível se está listado
              imageUrl: normalizeUrl(imageUrl, baseUrl),
              url: normalizeUrl(linkUrl, baseUrl),
              store: storeName
            });
          }
        } catch (error) {
          console.error(`[${storeName}] Erro ao processar card ${index}:`, error.message);
        }
      });

      console.log(`[${storeName}] Encontradas ${results.length} cartas`);

      // Remover duplicatas baseado no nome
      const unique = results.filter((item, index, self) =>
        index === self.findIndex((t) => t.name === item.name)
      );

      return unique;

    } catch (error) {
      console.error(`[${storeName}] Erro no scraper:`, error.message);
      return []; // Retornar array vazio ao invés de throw para não quebrar a busca em outras lojas
    }
  };
}

// Funções auxiliares
function parsePrice(priceText) {
  if (!priceText) return 0;

  // Remove tudo exceto números, vírgula e ponto
  const cleanPrice = priceText.replace(/[^\d,\.]/g, '');

  // Substitui vírgula por ponto
  const normalized = cleanPrice.replace(',', '.');

  return parseFloat(normalized) || 0;
}

function parseStock(stockText) {
  if (!stockText) return 0;

  // Procura por números no texto
  const match = stockText.match(/\d+/);
  return match ? parseInt(match[0]) : 0;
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

  // Remove parâmetros da baseUrl
  const domain = baseUrl.match(/https?:\/\/[^\/]+/)?.[0] || baseUrl;

  if (url.startsWith('/')) {
    return domain + url;
  }

  if (url.startsWith('./?')) {
    return domain + url.substring(1); // Remove o ponto
  }

  return domain + '/' + url;
}

module.exports = createBaseScraper;
