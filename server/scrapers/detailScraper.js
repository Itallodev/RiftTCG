const axios = require('axios');
const cheerio = require('cheerio');

/**
 * Scraper para buscar detalhes de um produto específico
 * Extrai preço e estoque da página individual do produto
 */
async function scrapeProductDetails(productUrl, storeName) {
  try {
    console.log(`[${storeName}] Buscando detalhes: ${productUrl}`);

    const response = await axios.get(productUrl, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html',
      }
    });

    const $ = cheerio.load(response.data);
    const offers = [];

    // Buscar na tabela de ofertas (estrutura padrão das lojas)
    $('table.table-cards tbody tr, table tbody tr').each((index, row) => {
      const $row = $(row);
      const cells = $row.find('td');

      if (cells.length >= 5) {
        // Extrair informações das células
        // Estrutura típica: Loja | Idioma | Qualidade | Extras | Estoque | Preço | Botão

        // Tentar encontrar estoque (geralmente tem "unid." ou número seguido de "un.")
        let stock = 0;
        let stockText = '';

        cells.each((i, cell) => {
          const text = $(cell).text().trim();
          if (text.includes('unid.') || text.includes('un.')) {
            stockText = text;
          }
        });

        // Tentar encontrar preço (geralmente tem "R$" ou valor decimal)
        let price = 0;
        let priceText = '';

        cells.each((i, cell) => {
          const text = $(cell).text().trim();
          if (text.includes('R$') || /\d+[,\.]\d{2}/.test(text)) {
            priceText = text;
          }
        });

        // Extrair qualidade/condição
        let condition = 'NM';
        cells.each((i, cell) => {
          const text = $(cell).text().trim();
          if (['NM', 'SP', 'MP', 'HP', 'Quase nova'].some(c => text.includes(c))) {
            condition = text;
          }
        });

        // Parse dos valores
        if (priceText) {
          price = parsePrice(priceText);
        }
        if (stockText) {
          stock = parseStock(stockText);
        }

        // Só adicionar se tiver preço e estoque
        if (price > 0 && stock > 0) {
          offers.push({ price, stock, condition });
        }
      }
    });

    // Se não encontrou na tabela, tentar buscar preço direto
    if (offers.length === 0) {
      const priceElements = $('.card-price, .price, [class*="preco"], [class*="price"]');

      priceElements.each((index, element) => {
        const priceText = $(element).text().trim();
        const price = parsePrice(priceText);

        if (price > 0) {
          // Tentar encontrar estoque próximo
          let stock = 1; // Default
          const parent = $(element).parent();
          const stockText = parent.find('[class*="stock"], [class*="estoque"], .qty').text().trim();

          if (stockText) {
            stock = parseStock(stockText) || 1;
          }

          if (stock > 0) {
            offers.push({ price, stock, condition: 'NM' });
          }
        }
      });
    }

    return offers;

  } catch (error) {
    console.error(`[${storeName}] Erro ao buscar detalhes:`, error.message);
    return [];
  }
}

function parsePrice(priceText) {
  if (!priceText) return 0;

  // Remove tudo exceto números, vírgula e ponto
  const cleanPrice = priceText.replace(/[^\d,\.]/g, '');
  if (!cleanPrice) return 0;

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

module.exports = { scrapeProductDetails };
