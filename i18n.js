export class I18n {
  constructor() {
    this.currentLanguage = 'en';
    this.translations = {};
  }

  async loadLanguage(lang) {
    try {
      const response = await fetch(`${lang}.json`);
      this.translations = await response.json();
      this.currentLanguage = lang;
      this.updateAllTranslations();
    } catch (error) {
      console.error('Failed to load language:', error);
    }
  }

  t(key) {
    const keys = key.split('.');
    let value = this.translations;
    for (const k of keys) {
      value = value?.[k];
    }
    return value || key;
  }

  updateAllTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      el.textContent = this.t(key);
    });
  }
}