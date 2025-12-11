const axios = require('axios');
const cheerio = require('cheerio');

/**
 * Scraper especializado para Megageek
 * Estrutura identificada: <div class="card-item">
 */
async function megageekScraper(cardName) {
  try {
    const baseUrl = 'https://www.megageek.com.br';
    const searchUrl = `${baseUrl}/?view=ecom/itens&tcg=19&txt_buscar=${encodeURIComponent(cardName)}`;

    console.log(`[Megageek] Buscando: ${searchUrl}`);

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

    // Buscar cards na página (estrutura correta da Megageek)
    $('.card-item').each((index, element) => {
      try {
        const $card = $(element);

        // Extrair nome do título
        const name = $card.find('.card-desc .title a').first().text().trim();

        // Extrair preço (pode não ter preço, então é opcional)
        const $priceDiv = $card.find('.card-desc .price');
        let priceText = '';
        if ($priceDiv.length > 0) {
          // O preço está em divs com classes especiais, vamos pegar o texto completo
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

          // Na Megageek, os preços estão em sprites de imagens na listagem
          // Por isso sempre retornamos "Consultar" e o link para o produto
          results.push({
            name,
            price: price || 0,
            priceFormatted: 'Ver na loja', // Preço real está na página do produto
            stock: stock || 0,
            inStock: true, // Assumir disponível, usuário clica para verificar
            imageUrl: normalizeUrl(imageUrl, baseUrl),
            url: normalizeUrl(linkUrl, baseUrl),
            store: 'Megageek'
          });
        }
      } catch (error) {
        console.error(`[Megageek] Erro ao processar card ${index}:`, error.message);
      }
    });

    console.log(`[Megageek] Encontradas ${results.length} cartas`);

    // Remover duplicatas baseado no nome
    const unique = results.filter((item, index, self) =>
      index === self.findIndex((t) => t.name === item.name)
    );

    return unique;

  } catch (error) {
    console.error(`[Megageek] Erro no scraper:`, error.message);
    return []; // Retornar array vazio ao invés de throw para não quebrar a busca em outras lojas
  }
}

// Funções auxiliares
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

module.exports = megageekScraper;
