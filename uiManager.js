import { formatMoney } from './utils.js';

export class UIManager {
  constructor(game) {
    this.game = game;
    this.needsStockUIUpdate = true;
    this.animatedValues = {};
  }

  updateUI() {
    const cashEl = document.getElementById('cash');
    this.animateNumber(cashEl, this.game.cash, (val) => formatMoney(val));

    this.updateXPUI();

    if (this.needsStockUIUpdate) {
      this.updateStocksUI();
      this.needsStockUIUpdate = false;
    } else {
      this.updateStockPricesOnly();
    }
  }

  updateXPUI() {
    const xpBar = document.getElementById('xp-bar');
    const xpText = document.getElementById('xp-text');
    const levelBadge = document.querySelector('.level-num');

    const progress = (this.game.xp / this.game.xpToNextLevel) * 100;
    xpBar.style.width = progress + '%';

    const xpString = this.game.i18n.t('xp.progress')
      .replace('{{current}}', Math.floor(this.game.xp))
      .replace('{{next}}', this.game.xpToNextLevel);
    xpText.textContent = xpString;
    levelBadge.textContent = this.game.level;
  }

  setupLanguageSelector() {
    const select = document.getElementById('language-select');
    select.value = this.game.i18n.currentLanguage;

    select.addEventListener('change', async (e) => {
      await this.game.i18n.loadLanguage(e.target.value);
      this.game.saveManager.save();
    });
  }

  setupTicker() {
    this.updateTicker();
  }

  updateTicker() {
    const ticker = document.getElementById('ticker');

    const tickerHTML = [...this.game.stockMarket.stocks, ...this.game.stockMarket.stocks].map(stock => {
      const changePercent = ((stock.price - stock.basePrice) / stock.basePrice * 100).toFixed(1);
      const changeClass = changePercent >= 0 ? 'price-up' : 'price-down';

      return `
        <div class="ticker-item">
          <div class="ticker-symbol">${stock.symbol}</div>
          <div class="ticker-price ${changeClass}">${formatMoney(stock.price)}</div>
          <div class="ticker-change ${changeClass}">${changePercent >= 0 ? '+' : ''}${changePercent}%</div>
        </div>
      `;
    }).join('');

    ticker.innerHTML = tickerHTML;
  }

  setupTradePanel() {
    const panel = document.getElementById('trade-panel');
    const tabs = document.querySelectorAll('.tab');

    if (window.innerWidth < 768) {
      setTimeout(() => panel.classList.add('expanded'), 500);
    }

    const handle = document.querySelector('.panel-handle');

    if (window.innerWidth < 768 && handle) {
      let startY = 0;
      let currentY = 0;

      handle.addEventListener('touchstart', (e) => {
        startY = e.touches[0].clientY;
      });

      handle.addEventListener('touchmove', (e) => {
        currentY = e.touches[0].clientY;
        const diff = currentY - startY;

        if (diff > 50) {
          panel.classList.remove('expanded');
        } else if (diff < -50) {
          panel.classList.add('expanded');
        }
      });
    }

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetTab = tab.dataset.tab;

        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        document.querySelectorAll('.tab-content').forEach(content => {
          content.classList.remove('active');
        });
        document.querySelector(`[data-tab="${targetTab}"].tab-content`).classList.add('active');

        if (window.innerWidth < 768) {
          panel.classList.add('expanded');
        }

        this.updateStocksUI();
      });
    });
  }

  updateStockPricesOnly() {
    this.game.stockMarket.stocks.forEach(stock => {
      const changePercent = ((stock.price - stock.basePrice) / stock.basePrice * 100).toFixed(1);
      const changeClass = changePercent >= 0 ? 'price-up' : 'price-down';

      const marketCards = document.querySelectorAll('#market-stocks .stock-card');
      const stockIndex = this.game.stockMarket.stocks.findIndex(s => s.symbol === stock.symbol);
      if (marketCards[stockIndex]) {
        const priceEl = marketCards[stockIndex].querySelector('.stock-price');
        const changeEl = marketCards[stockIndex].querySelector('.stock-change');
        const buyBtn = marketCards[stockIndex].querySelector('.stock-btn:not(.sell)');

        if (priceEl) {
          priceEl.className = `stock-price ${changeClass}`;
          const oldPrice = parseFloat(priceEl.getAttribute('data-price') || stock.price);
          priceEl.setAttribute('data-price', stock.price);

          if (stock.price !== oldPrice) {
            priceEl.classList.add(stock.price > oldPrice ? 'up' : 'down');
            setTimeout(() => {
              priceEl.classList.remove('up', 'down');
            }, 300);
          }

          priceEl.textContent = formatMoney(stock.price);
        }
        if (changeEl) {
          changeEl.className = `stock-change ${changeClass}`;
          changeEl.textContent = `${changePercent >= 0 ? '+' : ''}${changePercent}%`;
        }
        if (buyBtn) {
          buyBtn.disabled = this.game.cash < stock.price;
        }
      }

      const ownedCards = document.querySelectorAll('#owned-stocks .stock-card');
      ownedCards.forEach(card => {
        const symbolText = card.querySelector('.stock-symbol').textContent;
        if (symbolText.startsWith(stock.symbol)) {
          const value = stock.price * stock.owned;
          const priceEl = card.querySelector('.stock-price');
          const changeEl = card.querySelector('.stock-change');
          const buyBtn = card.querySelector('.stock-btn:not(.sell)');

          if (priceEl) {
            priceEl.className = `stock-price ${changeClass}`;
            const oldValue = parseFloat(priceEl.getAttribute('data-value') || value);
            priceEl.setAttribute('data-value', value);

            if (value !== oldValue) {
              priceEl.classList.add(value > oldValue ? 'up' : 'down');
              setTimeout(() => {
                priceEl.classList.remove('up', 'down');
              }, 300);
            }

            priceEl.textContent = formatMoney(value);
          }
          if (changeEl) {
            changeEl.className = `stock-change ${changeClass}`;
            changeEl.textContent = `@ ${formatMoney(stock.price)} (${changePercent >= 0 ? '+' : ''}${changePercent}%)`;
          }
          if (buyBtn) {
            buyBtn.disabled = this.game.cash < stock.price;
          }
        }
      });
    });
  }

  updateStocksUI() {
    const marketStocks = document.getElementById('market-stocks');
    const ownedStocks = document.getElementById('owned-stocks');

    const unlockedStocks = this.game.stockMarket.getUnlockedStocks(this.game.level);
    const lockedStocks = this.game.stockMarket.stocks.filter(stock => !this.game.stockMarket.isStockUnlocked(stock, this.game.level));

    marketStocks.innerHTML = [
      ...unlockedStocks.map(stock => {
        const changePercent = ((stock.price - stock.basePrice) / stock.basePrice * 100).toFixed(1);
        const changeClass = changePercent >= 0 ? 'price-up' : 'price-down';
        const maxAffordable = Math.floor(this.game.cash / stock.price);

        return `
          <div class="stock-card">
            <div class="stock-icon-row">
              <img src="${stock.icon}" alt="${stock.symbol}" class="stock-icon">
              <div class="stock-header-content">
                <div class="stock-symbol">${stock.symbol}</div>
                <div class="stock-price ${changeClass}" data-price="${stock.price}">${formatMoney(stock.price)}</div>
              </div>
            </div>
            <div class="stock-info-row">
              <div class="stock-change ${changeClass}">${changePercent >= 0 ? '+' : ''}${changePercent}%</div>
              ${stock.owned > 0 ? `<div class="stock-owned">Owned: ${stock.owned}</div>` : ''}
            </div>
            <div class="dividend-info">📊 Dividend: ${(stock.dividend * 100).toFixed(1)}%</div>
            <div class="stock-actions">
              <div class="quantity-controls">
                <button class="qty-btn" onclick="game.adjustQuantity('${stock.symbol}', -1)">−</button>
                <input type="number" id="qty-${stock.symbol}" class="qty-input" value="1" min="1" max="${maxAffordable}" readonly>
                <button class="qty-btn" onclick="game.adjustQuantity('${stock.symbol}', 1)">+</button>
              </div>
              <div class="buy-sell-row">
                <button class="stock-btn buy-btn" onclick="game.buyStock('${stock.symbol}')" ${this.game.cash < stock.price ? 'disabled' : ''}>
                  ${this.game.i18n.t('stock.buy')}
                </button>
                ${stock.owned > 0 ? `<button class="stock-btn sell" onclick="game.sellStock('${stock.symbol}')">
                  ${this.game.i18n.t('stock.sell')}
                </button>` : ''}
              </div>
            </div>
          </div>
        `;
      }),
      ...lockedStocks.map(stock => `
        <div class="stock-card locked">
          <div class="stock-icon-row">
            <img src="${stock.icon}" alt="${stock.symbol}" class="stock-icon locked-icon">
            <div class="stock-header-content">
              <div class="stock-symbol">${stock.symbol}</div>
              <div class="locked-badge">🔒 Level ${stock.levelRequired}</div>
            </div>
          </div>
          <div class="locked-message">Reach level ${stock.levelRequired} to unlock</div>
        </div>
      `)
    ].join('');

    const ownedList = this.game.stockMarket.stocks.filter(s => s.owned > 0);
    ownedStocks.innerHTML = ownedList.length === 0
      ? `<div class="empty-state">${this.game.i18n.t('empty.holdings')}</div>`
      : ownedList.map(stock => {
        const value = stock.price * stock.owned;
        const totalCost = stock.basePrice * stock.owned;
        const profitLoss = value - totalCost;
        const profitPercent = ((profitLoss / totalCost) * 100).toFixed(1);
        const changeClass = profitLoss >= 0 ? 'price-up' : 'price-down';

        return `
          <div class="stock-card">
            <div class="stock-icon-row">
              <img src="${stock.icon}" alt="${stock.symbol}" class="stock-icon">
              <div class="stock-header-content">
                <div class="stock-symbol">${stock.symbol} × ${stock.owned}</div>
                <div class="stock-price ${changeClass}" data-value="${value}">${formatMoney(value)}</div>
              </div>
            </div>
            <div class="stock-info-row">
              <div class="stock-detail">@ ${formatMoney(stock.price)}</div>
              <div class="profit-loss ${changeClass}">
                ${profitLoss >= 0 ? '+' : ''}${formatMoney(profitLoss)} (${profitPercent >= 0 ? '+' : ''}${profitPercent}%)
              </div>
            </div>
            <div class="dividend-info">📊 Dividend: ${(stock.dividend * 100).toFixed(1)}%</div>
            <div class="stock-actions">
              <div class="quantity-controls">
                <button class="qty-btn" onclick="game.adjustSellQuantity('${stock.symbol}', -1)">−</button>
                <input type="number" id="sell-qty-${stock.symbol}" class="qty-input" value="1" min="1" max="${stock.owned}" readonly>
                <button class="qty-btn" onclick="game.adjustSellQuantity('${stock.symbol}', 1)">+</button>
              </div>
              <div class="buy-sell-row">
                <button class="stock-btn buy-btn" onclick="game.buyStock('${stock.symbol}')" ${this.game.cash < stock.price ? 'disabled' : ''}>
                  ${this.game.i18n.t('stock.buy')}
                </button>
                <button class="stock-btn sell" onclick="game.sellStock('${stock.symbol}')">
                  ${this.game.i18n.t('stock.sell')}
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('');
  }

  animateNumber(element, targetValue, formatter = null, duration = 500) {
    if (!element) return;

    const key = element.id || element.className;

    if (!element.id || element.id !== 'cash') {
      element.textContent = formatter ? formatter(targetValue) : Math.floor(targetValue);
      this.animatedValues[key] = targetValue;
      return;
    }

    const currentText = element.textContent;

    let startValue = this.animatedValues[key];
    if (startValue === undefined) {
      const match = currentText.match(/\\$([\\d.]+)([KMBT]?)/);
      if (match) {
        const num = parseFloat(match[1]);
        const suffix = match[2];
        const multipliers = { 'K': 1e3, 'M': 1e6, 'B': 1e9, 'T': 1e12 };
        startValue = num * (multipliers[suffix] || 1);
      } else {
        startValue = 0;
      }
    }

    if (Math.abs(targetValue - startValue) < 0.01) {
      element.textContent = formatter ? formatter(targetValue) : Math.floor(targetValue);
      this.animatedValues[key] = targetValue;
      return;
    }

    const isEarning = targetValue > startValue;
    const direction = isEarning ? 'up' : 'down';
    const startTime = Date.now();

    element.classList.remove('up', 'down', 'rolling-number');
    element.classList.add('rolling-number', direction);

    const adjustedDuration = 400;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / adjustedDuration, 1);

      const easeProgress = 1 - Math.pow(1 - progress, 3);

      const currentValue = startValue + (targetValue - startValue) * easeProgress;

      element.textContent = formatter ? formatter(currentValue) : Math.floor(currentValue);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        element.textContent = formatter ? formatter(targetValue) : Math.floor(targetValue);
        this.animatedValues[key] = targetValue;

        setTimeout(() => {
          element.classList.remove('up', 'down', 'rolling-number');
        }, 300);
      }
    };

    animate();
  }
}