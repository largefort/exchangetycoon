export class StockMarket {
  constructor() {
    this.stocks = [
      { symbol: 'TECH', name: 'TechCorp', price: 100, basePrice: 100, volatility: 0.02, owned: 0, history: [], icon: 'tech_icon.png', levelRequired: 1, dividend: 0.02 },
      { symbol: 'ENRG', name: 'Energy Inc', price: 50, basePrice: 50, volatility: 0.03, owned: 0, history: [], icon: 'enrg_icon.png', levelRequired: 2, dividend: 0.015 },
      { symbol: 'BANK', name: 'MegaBank', price: 150, basePrice: 150, volatility: 0.015, owned: 0, history: [], icon: 'bank_icon.png', levelRequired: 3, dividend: 0.025 },
      { symbol: 'ROBO', name: 'RoboTech', price: 200, basePrice: 200, volatility: 0.04, owned: 0, history: [], icon: 'robo_icon.png', levelRequired: 4, dividend: 0.018 },
      { symbol: 'BIO', name: 'BioLife', price: 75, basePrice: 75, volatility: 0.025, owned: 0, history: [], icon: 'bio_icon.png', levelRequired: 5, dividend: 0.022 },
      { symbol: 'AERO', name: 'AeroSpace', price: 120, basePrice: 120, volatility: 0.035, owned: 0, history: [], icon: 'aero_icon.png', levelRequired: 6, dividend: 0.019 },
      { symbol: 'FOOD', name: 'FoodChain', price: 85, basePrice: 85, volatility: 0.02, owned: 0, history: [], icon: 'food_icon.png', levelRequired: 7, dividend: 0.021 },
      { symbol: 'AUTO', name: 'AutoDrive', price: 140, basePrice: 140, volatility: 0.03, owned: 0, history: [], icon: 'auto_icon.png', levelRequired: 8, dividend: 0.017 },
      { symbol: 'JEG', name: 'Jafet Egill Games', price: 95, basePrice: 95, volatility: 0.028, owned: 0, history: [], icon: 'jeg_icon.png', levelRequired: 9, dividend: 0.023 },
      { symbol: 'MINE', name: 'MiningCo', price: 60, basePrice: 60, volatility: 0.045, owned: 0, history: [], icon: 'mine_icon.png', levelRequired: 10, dividend: 0.026 },
      { symbol: 'PHARM', name: 'PharmaLife', price: 180, basePrice: 180, volatility: 0.022, owned: 0, history: [], icon: 'pharm_icon.png', levelRequired: 11, dividend: 0.02 },
      { symbol: 'CYBER', name: 'CyberSec', price: 110, basePrice: 110, volatility: 0.038, owned: 0, history: [], icon: 'cyber_icon.png', levelRequired: 12, dividend: 0.024 },
      { symbol: 'MEDIA', name: 'MediaNet', price: 70, basePrice: 70, volatility: 0.032, owned: 0, history: [], icon: 'media_icon.png', levelRequired: 13, dividend: 0.016 },
      { symbol: 'RETAIL', name: 'RetailMax', price: 90, basePrice: 90, volatility: 0.026, owned: 0, history: [], icon: 'retail_icon.png', levelRequired: 14, dividend: 0.019 },
      { symbol: 'CLOUD', name: 'CloudTech', price: 165, basePrice: 165, volatility: 0.029, owned: 0, history: [], icon: 'cloud_icon.png', levelRequired: 15, dividend: 0.021 }
    ];
  }

  getStock(symbol) {
    return this.stocks.find(s => s.symbol === symbol);
  }

  isStockUnlocked(stock, playerLevel) {
    return playerLevel >= stock.levelRequired;
  }

  getUnlockedStocks(playerLevel) {
    return this.stocks.filter(stock => this.isStockUnlocked(stock, playerLevel));
  }

  initializeHistory() {
    this.stocks.forEach(stock => {
      if (!stock.history || stock.history.length === 0) {
        stock.history = [];
        for (let i = 0; i < 30; i++) {
          const variance = (Math.random() - 0.5) * stock.volatility * 2;
          const open = stock.price * (1 + variance);
          const close = stock.price * (1 + (Math.random() - 0.5) * stock.volatility * 2);
          const high = Math.max(open, close) * (1 + Math.random() * stock.volatility);
          const low = Math.min(open, close) * (1 - Math.random() * stock.volatility);

          stock.history.push({ open, high, low, close });
        }
      }
    });
  }

  updatePrices() {
    this.stocks.forEach(stock => {
      const randomChange = (Math.random() - 0.5) * 2 * stock.volatility;
      const meanReversion = (stock.basePrice - stock.price) * 0.001;
      const change = randomChange + meanReversion;

      const oldPrice = stock.price;
      stock.price = Math.max(1, stock.price * (1 + change));

      if (!stock.currentCandle) {
        stock.currentCandle = {
          open: oldPrice,
          high: stock.price,
          low: stock.price,
          close: stock.price,
          startTime: Date.now()
        };
      } else {
        stock.currentCandle.high = Math.max(stock.currentCandle.high, stock.price);
        stock.currentCandle.low = Math.min(stock.currentCandle.low, stock.price);
        stock.currentCandle.close = stock.price;
      }
    });
  }

  finalizeCandleSticks() {
    this.stocks.forEach(stock => {
      if (stock.currentCandle) {
        stock.history.push({
          open: stock.currentCandle.open,
          high: stock.currentCandle.high,
          low: stock.currentCandle.low,
          close: stock.currentCandle.close
        });

        if (stock.history.length > 50) {
          stock.history.shift();
        }

        stock.currentCandle = null;
      }
    });
  }
}