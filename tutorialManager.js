export class TutorialManager {
  constructor(game) {
    this.game = game;
    this.currentStep = 0;
    this.completed = false;
    this.steps = [
      {
        id: 'welcome',
        target: '#cash',
        title: 'Welcome to Exchange Tycoon!',
        content: 'This is your cash. Use it to buy stocks and grow your wealth.',
        position: 'bottom'
      },
      {
        id: 'xp',
        target: '#xp-bar',
        title: 'Experience & Levels',
        content: 'Earn XP by trading stocks. Level up to unlock new features!',
        position: 'bottom'
      },
      {
        id: 'ticker',
        target: '#ticker-container',
        title: 'Live Market Ticker',
        content: 'Watch stock prices change in real-time here.',
        position: 'bottom'
      },
      {
        id: 'chart',
        target: '#chart-container',
        title: 'Price Charts',
        content: 'Track price history and trends for each stock.',
        position: 'top'
      },
      {
        id: 'market',
        target: '[data-tab="market"]',
        title: 'Market Tab',
        content: 'Browse all available stocks here. Use the quantity selector and buy button to purchase shares.',
        position: 'bottom'
      },
      {
        id: 'holdings',
        target: '[data-tab="owned"]',
        title: 'Holdings Tab',
        content: 'View your portfolio and sell stocks for profit here.',
        position: 'bottom'
      }
    ];
  }

  load() {
    const saved = localStorage.getItem('exchangeTycoonTutorial');
    if (saved) {
      const data = JSON.parse(saved);
      this.currentStep = data.currentStep || 0;
      this.completed = data.completed || false;
    }
  }

  save() {
    localStorage.setItem('exchangeTycoonTutorial', JSON.stringify({
      currentStep: this.currentStep,
      completed: this.completed
    }));
  }

  start() {
    this.load();
    if (!this.completed && this.currentStep < this.steps.length) {
      setTimeout(() => this.showStep(this.currentStep), 1500);
    }
  }

  showStep(index) {
    if (index >= this.steps.length) {
      this.complete();
      return;
    }

    const step = this.steps[index];
    const target = document.querySelector(step.target);

    if (!target) {
      this.nextStep();
      return;
    }

    this.removeTooltip();

    const tooltip = document.createElement('div');
    tooltip.className = 'tutorial-tooltip';
    tooltip.id = 'tutorial-tooltip';

    tooltip.innerHTML = `
      <div class="tutorial-content">
        <div class="tutorial-header">
          <div class="tutorial-title">${step.title}</div>
          <button class="tutorial-skip" onclick="game.tutorialManager.skip()">Skip</button>
        </div>
        <div class="tutorial-text">${step.content}</div>
        <div class="tutorial-footer">
          <div class="tutorial-progress">${index + 1}/${this.steps.length}</div>
          <button class="tutorial-next" onclick="game.tutorialManager.nextStep()">
            ${index === this.steps.length - 1 ? 'Got it!' : 'Next'}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(tooltip);

    this.positionTooltip(tooltip, target, step.position);

    const isMobile = window.innerWidth < 768;
    if (!isMobile) {
      this.addHighlight(target);
    }

    this.game.vibrate(15);
  }

  positionTooltip(tooltip, target, position) {
    const targetRect = target.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const isMobile = window.innerWidth < 768;

    let top, left;

    if (isMobile) {
      // Mobile: center horizontally, position safely
      left = (window.innerWidth - tooltipRect.width) / 2;
      left = Math.max(16, Math.min(window.innerWidth - tooltipRect.width - 16, left));

      if (position === 'bottom') {
        top = targetRect.bottom + 16;
        // If too close to bottom, move up
        if (top + tooltipRect.height > window.innerHeight - 16) {
          top = targetRect.top - tooltipRect.height - 16;
        }
      } else {
        top = targetRect.top - tooltipRect.height - 16;
        // If too close to top, move down
        if (top < 16) {
          top = targetRect.bottom + 16;
        }
      }
    } else {
      // Desktop: original behavior
      if (position === 'bottom') {
        top = targetRect.bottom + 10;
        left = targetRect.left + targetRect.width / 2 - tooltipRect.width / 2;
      } else {
        top = targetRect.top - tooltipRect.height - 10;
        left = targetRect.left + targetRect.width / 2 - tooltipRect.width / 2;
      }
      left = Math.max(10, Math.min(window.innerWidth - tooltipRect.width - 10, left));
    }

    tooltip.style.top = top + 'px';
    tooltip.style.left = left + 'px';
    tooltip.style.opacity = '0';
    tooltip.style.transform = isMobile ? 'scale(0.9)' : 'translateY(-10px)';

    setTimeout(() => {
      tooltip.style.transition = 'opacity 0.3s ease, transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
      tooltip.style.opacity = '1';
      tooltip.style.transform = isMobile ? 'scale(1)' : 'translateY(0)';
    }, 10);
  }

  addHighlight(target) {
    const targetRect = target.getBoundingClientRect();
    const highlight = document.createElement('div');
    highlight.className = 'tutorial-highlight';
    highlight.id = 'tutorial-highlight';
    highlight.style.top = (targetRect.top - 4) + 'px';
    highlight.style.left = (targetRect.left - 4) + 'px';
    highlight.style.width = (targetRect.width + 8) + 'px';
    highlight.style.height = (targetRect.height + 8) + 'px';
    document.body.appendChild(highlight);
  }

  nextStep() {
    this.game.vibrate(10);
    this.currentStep++;
    this.save();
    this.removeTooltip();

    if (this.currentStep < this.steps.length) {
      setTimeout(() => this.showStep(this.currentStep), 400);
    } else {
      this.complete();
    }
  }

  skip() {
    this.game.vibrate([10, 50, 10]);
    this.completed = true;
    this.save();
    this.removeTooltip();
    this.game.showToast('Tutorial skipped', 'default');
  }

  complete() {
    this.game.vibrate(20);
    this.completed = true;
    this.save();
    this.removeTooltip();
    this.game.showToast('Tutorial complete!', 'success');
  }

  removeTooltip() {
    const tooltip = document.getElementById('tutorial-tooltip');
    const highlight = document.getElementById('tutorial-highlight');
    if (tooltip) {
      tooltip.style.opacity = '0';
      tooltip.style.transform = window.innerWidth < 768 ? 'scale(0.9)' : 'translateY(-10px)';
      setTimeout(() => tooltip.remove(), 300);
    }
    if (highlight) highlight.remove();
  }
}