export class SaveManager {
  constructor(game) {
    this.game = game;
  }

  save() {
    const saveData = {
      cash: this.game.cash,
      xp: this.game.xp,
      level: this.game.level,
      xpToNextLevel: this.game.xpToNextLevel,
      currentLanguage: this.game.i18n.currentLanguage,
      lastDividendPayout: this.game.lastDividendPayout,
      stocks: this.game.stockMarket.stocks.map(s => ({
        symbol: s.symbol,
        price: s.price,
        owned: s.owned,
        history: s.history.slice(-50)
      })),
      selectedChartStock: this.game.selectedChartStock,
      lastSave: Date.now()
    };
    localStorage.setItem('exchangeTycoon', JSON.stringify(saveData));
  }

  load() {
    const saved = localStorage.getItem('exchangeTycoon');
    if (saved) {
      const data = JSON.parse(saved);
      this.game.cash = data.cash || this.game.cash;
      this.game.xp = data.xp || 0;
      this.game.level = data.level || 1;
      this.game.xpToNextLevel = data.xpToNextLevel || 100;
      this.game.i18n.currentLanguage = data.currentLanguage || 'en';
      this.game.selectedChartStock = data.selectedChartStock || 'TECH';
      this.game.lastDividendPayout = data.lastDividendPayout || Date.now();

      if (data.stocks) {
        data.stocks.forEach((savedStock, i) => {
          if (this.game.stockMarket.stocks[i]) {
            this.game.stockMarket.stocks[i].owned = savedStock.owned || 0;
            this.game.stockMarket.stocks[i].price = savedStock.price || this.game.stockMarket.stocks[i].price;
            this.game.stockMarket.stocks[i].history = savedStock.history || [];
          }
        });
      }

      if (data.lastSave) {
        const offlineTime = (Date.now() - data.lastSave) / 1000;
        // Removed: offline income calculation
      }
    }
  }
}