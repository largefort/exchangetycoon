import { formatMoney } from './utils.js';

export class ChartRenderer {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.selectedStock = null;
  }

  setup(stocks, selectedSymbol) {
    this.canvas = document.getElementById('candlestick-chart');
    this.ctx = this.canvas.getContext('2d');

    const select = document.getElementById('chart-stock-select');
    select.innerHTML = stocks.map(stock => 
      `<option value="${stock.symbol}">${stock.symbol}</option>`
    ).join('');
    select.value = selectedSymbol;

    select.addEventListener('change', (e) => {
      const stock = stocks.find(s => s.symbol === e.target.value);
      this.draw(stock);
    });

    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());

    const stock = stocks.find(s => s.symbol === selectedSymbol);
    this.draw(stock);
  }

  resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();

    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;

    this.ctx.scale(dpr, dpr);
    this.canvas.style.width = rect.width + 'px';
    this.canvas.style.height = rect.height + 'px';

    if (this.selectedStock) {
      this.draw(this.selectedStock);
    }
  }

  draw(stock) {
    if (!stock || !stock.history || stock.history.length === 0) return;

    this.selectedStock = stock;

    const rect = this.canvas.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const padding = { top: 20, right: 50, bottom: 20, left: 10 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    this.ctx.clearRect(0, 0, width, height);

    const data = stock.history.slice(-30);
    const prices = data.map(candle => candle.close);

    const minPrice = Math.min(...prices) * 0.95;
    const maxPrice = Math.max(...prices) * 1.05;
    const priceRange = maxPrice - minPrice;

    // Draw grid lines
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    this.ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartHeight / 4) * i;
      this.ctx.beginPath();
      this.ctx.moveTo(padding.left, y);
      this.ctx.lineTo(width - padding.right, y);
      this.ctx.stroke();

      const price = maxPrice - (priceRange / 4) * i;
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      this.ctx.font = '10px -apple-system, BlinkMacSystemFont, sans-serif';
      this.ctx.textAlign = 'left';
      this.ctx.fillText('$' + price.toFixed(1), width - padding.right + 5, y + 4);
    }

    // Draw line chart
    this.ctx.strokeStyle = '#3b82f6';
    this.ctx.lineWidth = 2;
    this.ctx.lineJoin = 'round';
    this.ctx.lineCap = 'round';

    this.ctx.beginPath();

    prices.forEach((price, i) => {
      const x = padding.left + (i / (prices.length - 1)) * chartWidth;
      const y = padding.top + ((maxPrice - price) / priceRange) * chartHeight;

      if (i === 0) {
        this.ctx.moveTo(x, y);
      } else {
        this.ctx.lineTo(x, y);
      }
    });

    this.ctx.stroke();

    // Draw gradient fill
    const gradient = this.ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
    gradient.addColorStop(0, 'rgba(59, 130, 246, 0.2)');
    gradient.addColorStop(1, 'rgba(59, 130, 246, 0)');

    this.ctx.fillStyle = gradient;
    this.ctx.beginPath();

    prices.forEach((price, i) => {
      const x = padding.left + (i / (prices.length - 1)) * chartWidth;
      const y = padding.top + ((maxPrice - price) / priceRange) * chartHeight;

      if (i === 0) {
        this.ctx.moveTo(x, y);
      } else {
        this.ctx.lineTo(x, y);
      }
    });

    this.ctx.lineTo(padding.left + chartWidth, height - padding.bottom);
    this.ctx.lineTo(padding.left, height - padding.bottom);
    this.ctx.closePath();
    this.ctx.fill();

    // Draw current price line
    const currentPrice = stock.price;
    const yCurrentPrice = padding.top + ((maxPrice - currentPrice) / priceRange) * chartHeight;

    this.ctx.strokeStyle = 'rgba(16, 185, 129, 0.8)';
    this.ctx.lineWidth = 1;
    this.ctx.setLineDash([5, 5]);
    this.ctx.beginPath();
    this.ctx.moveTo(padding.left, yCurrentPrice);
    this.ctx.lineTo(width - padding.right, yCurrentPrice);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    this.ctx.fillStyle = '#10b981';
    this.ctx.fillRect(width - padding.right + 2, yCurrentPrice - 8, padding.right - 4, 16);
    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 10px -apple-system, BlinkMacSystemFont, sans-serif';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('$' + currentPrice.toFixed(1), width - padding.right + 5, yCurrentPrice + 4);
  }
}