const puppeteer = require('puppeteer');

/**
 * Scraper Megageek usando Puppeteer (para conteúdo JavaScript)
 * Use este se o scraper normal não funcionar
 */
async function megageekPuppeteerScraper(cardName) {
  let browser;

  try {
    const baseUrl = 'https://www.megageek.com.br';
    const searchUrl = `${baseUrl}/?view=ecom/itens&tcg=19&txt_buscar=${encodeURIComponent(cardName)}`;

    console.log(`[Megageek-Puppeteer] Buscando: ${searchUrl}`);

    // Iniciar navegador
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();

    // Configurar user agent
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

    // Navegar para a página
    await page.goto(searchUrl, {
      waitUntil: 'networkidle0',
      timeout: 30000
    });

    // Aguardar o conteúdo carregar
    await page.waitForTimeout(2000);

    // Tentar diferentes seletores
    const possibleSelectors = [
      '.table-cards tbody tr',
      '.product-list .product-item',
      '[class*="card-produto"]',
      'table tbody tr',
      '.item-card'
    ];

    let foundSelector = null;

    for (const selector of possibleSelectors) {
      const elements = await page.$$(selector);
      if (elements.length > 0) {
        foundSelector = selector;
        console.log(`[Megageek-Puppeteer] Usando seletor: ${selector} (${elements.length} elementos)`);
        break;
      }
    }

    if (!foundSelector) {
      console.log('[Megageek-Puppeteer] Nenhum seletor encontrado, salvando screenshot para debug...');
      await page.screenshot({ path: 'debug-megageek.png', fullPage: true });
      throw new Error('Nenhum produto encontrado na página');
    }

    // Extrair dados da página
    const results = await page.evaluate((selector) => {
      const items = [];
      const rows = document.querySelectorAll(selector);

      rows.forEach((row) => {
        try {
          // Tentar extrair nome
          let name = '';
          const nameElement = row.querySelector('.title-mobile, .card-name, h3, h4, a[href*="view=ecom/produto"]');
          if (nameElement) {
            name = nameElement.textContent.trim() || nameElement.getAttribute('title') || '';
          }

          // Tentar extrair preço
          let priceText = '';
          const priceElement = row.querySelector('.card-price, [class*="preco"], td');
          if (priceElement) {
            const text = priceElement.textContent;
            if (text && text.includes('R$')) {
              priceText = text;
            }
          }

          // Se não encontrou preço, buscar em todas as células
          if (!priceText) {
            const cells = row.querySelectorAll('td');
            cells.forEach(cell => {
              const text = cell.textContent;
              if (text && text.includes('R$') && !priceText) {
                priceText = text;
              }
            });
          }

          // Tentar extrair estoque
          let stockText = '';
          const stockElement = row.querySelector('.tooltip-line, [class*="estoque"]');
          if (stockElement) {
            stockText = stockElement.textContent;
          } else {
            // Buscar em células da tabela
            const cells = row.querySelectorAll('td');
            cells.forEach(cell => {
              const text = cell.textContent;
              if (text && (text.includes('unid') || text.match(/\d+\s*$/)) && !stockText) {
                stockText = text;
              }
            });
          }

          // Extrair imagem
          let imageUrl = '';
          const img = row.querySelector('img');
          if (img) {
            imageUrl = img.src || '';
          }

          // Extrair link
          let linkUrl = '';
          const link = row.querySelector('a[href*="view=ecom/produto"]');
          if (link) {
            linkUrl = link.href || '';
          }

          if (name && priceText) {
            items.push({
              name,
              priceText,
              stockText,
              imageUrl,
              linkUrl
            });
          }
        } catch (error) {
          console.error('Erro ao processar item:', error);
        }
      });

      return items;
    }, foundSelector);

    // Processar resultados
    const processed = results.map(item => {
      const price = parsePrice(item.priceText);
      const stock = parseStock(item.stockText);

      return {
        name: item.name,
        price,
        priceFormatted: formatPrice(price),
        stock,
        inStock: stock > 0,
        imageUrl: item.imageUrl,
        url: item.linkUrl || `${baseUrl}/?view=ecom/itens&tcg=19`,
        store: 'Megageek'
      };
    }).filter(item => item.price > 0);

    // Remover duplicatas
    const unique = processed.filter((item, index, self) =>
      index === self.findIndex((t) => (
        t.name === item.name && t.price === item.price
      ))
    );

    console.log(`[Megageek-Puppeteer] Encontradas ${unique.length} cartas`);

    return unique;

  } catch (error) {
    console.error(`[Megageek-Puppeteer] Erro no scraper:`, error.message);
    throw new Error(`Falha ao buscar em Megageek: ${error.message}`);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// Funções auxiliares
function parsePrice(priceText) {
  if (!priceText) return 0;

  const cleanPrice = priceText.replace(/[^\d,\.]/g, '');
  const normalized = cleanPrice.replace(',', '.');

  return parseFloat(normalized) || 0;
}

function parseStock(stockText) {
  if (!stockText) return 0;

  const match = stockText.match(/(\d+)\s*unid/i) || stockText.match(/\d+/);
  return match ? parseInt(match[0]) : 0;
}

function formatPrice(price) {
  return price.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

module.exports = megageekPuppeteerScraper;
