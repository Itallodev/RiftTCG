const axios = require('axios');
const cheerio = require('cheerio');

/**
 * Scraper Megageek que busca detalhes de cada produto
 * Os preços na lista estão em sprite de imagens, então precisamos
 * acessar cada produto para pegar o preço real
 */
async function megageekScraperWithDetails(cardName) {
  try {
    const baseUrl = 'https://www.megageek.com.br';
    const searchUrl = `${baseUrl}/?view=ecom/itens&tcg=19&txt_buscar=${encodeURIComponent(cardName)}`;

    console.log(`[Megageek] Buscando: ${searchUrl}`);

    // Fazer requisição
    const response = await axios.get(searchUrl, {
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html',
        'Accept-Language': 'pt-BR,pt;q=0.9',
      }
    });

    const $ = cheerio.load(response.data);
    const productLinks = [];

    // Buscar links dos produtos
    $('.card-item').each((index, element) => {
      const $card = $(element);
      const name = $card.find('.card-desc .title a').first().text().trim();
      const linkUrl = $card.find('.card-desc .title a').attr('href') || '';
      const imageUrl = $card.find('.card-img img').attr('data-src') || '';

      if (name && linkUrl) {
        productLinks.push({
          name,
          url: normalizeUrl(linkUrl, baseUrl),
          imageUrl: normalizeUrl(imageUrl, baseUrl)
        });
      }
    });

    console.log(`[Megageek] Encontradas ${productLinks.length} cartas, buscando detalhes...`);

    // Buscar detalhes de cada produto (limitar a 10 para não sobrecarregar)
    const limit = Math.min(productLinks.length, 10);
    const results = [];

    for (let i = 0; i < limit; i++) {
      const product = productLinks[i];

      try {
        // Pequeno delay para não sobrecarregar o servidor
        await new Promise(resolve => setTimeout(resolve, 500));

        const detailResponse = await axios.get(product.url, {
          timeout: 10000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          }
        });

        const $detail = cheerio.load(detailResponse.data);

        // Na página do produto, o preço aparece na tabela
        const priceAndStock = extractPriceAndStockFromProduct($detail);

        if (priceAndStock.length > 0) {
          // Pode haver múltiplas ofertas (diferentes condições/lojas)
          priceAndStock.forEach(item => {
            results.push({
              name: product.name,
              price: item.price,
              priceFormatted: item.price > 0 ? formatPrice(item.price) : 'Consultar',
              stock: item.stock,
              inStock: item.stock > 0,
              imageUrl: product.imageUrl,
              url: product.url,
              store: 'Megageek',
              condition: item.condition || 'NM'
            });
          });
        } else {
          // Se não encontrou preço, adiciona sem preço
          results.push({
            name: product.name,
            price: 0,
            priceFormatted: 'Consultar',
            stock: 0,
            inStock: false,
            imageUrl: product.imageUrl,
            url: product.url,
            store: 'Megageek'
          });
        }
      } catch (error) {
        console.error(`[Megageek] Erro ao buscar detalhes de ${product.name}:`, error.message);
      }
    }

    console.log(`[Megageek] Processadas ${results.length} ofertas`);
    return results;

  } catch (error) {
    console.error(`[Megageek] Erro no scraper:`, error.message);
    return [];
  }
}

// Extrair preço e estoque da página do produto
function extractPriceAndStockFromProduct($) {
  const offers = [];

  // Buscar na tabela de ofertas
  $('table.table-cards tbody tr, .table-cart-body tr').each((index, row) => {
    const $row = $(row);
    const cells = $row.find('td');

    if (cells.length >= 5) {
      // Estrutura típica: Loja | Idioma | Qualidade | Extras | Estoque | Preço | Botão
      const stockText = cells.eq(-3).text().trim() || cells.eq(-2).text().trim();
      const priceText = cells.eq(-2).text().trim() || cells.eq(-1).text().trim();
      const condition = cells.eq(2).text().trim() || 'NM';

      const price = parsePrice(priceText);
      const stock = parseStock(stockText);

      if (price > 0) {
        offers.push({ price, stock, condition });
      }
    }
  });

  // Se não encontrou na tabela, tentar buscar preço direto
  if (offers.length === 0) {
    const priceElements = $('.card-price, .price, [class*="preco"]');

    priceElements.each((index, element) => {
      const priceText = $(element).text().trim();
      const price = parsePrice(priceText);

      if (price > 0) {
        offers.push({ price, stock: 1, condition: 'NM' });
      }
    });
  }

  return offers;
}

function parsePrice(priceText) {
  if (!priceText) return 0;

  const cleanPrice = priceText.replace(/[^\d,\.]/g, '');
  if (!cleanPrice) return 0;

  const normalized = cleanPrice.replace(',', '.');
  return parseFloat(normalized) || 0;
}

function parseStock(stockText) {
  if (!stockText) return 0;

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

  const domain = baseUrl.match(/https?:\/\/[^\/]+/)?.[0] || baseUrl;

  if (url.startsWith('/')) return domain + url;
  if (url.startsWith('./?')) return domain + url.substring(1);

  return domain + '/' + url;
}

module.exports = megageekScraperWithDetails;
