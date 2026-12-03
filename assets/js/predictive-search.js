/* ==========================================================================
   PUSHPA — The Design Studio | Predictive Search Web Component
   Connects to /api/search/suggest when served via server.js, with seamless
   offline fallback to window.PUSHPA_CATALOG.
   ========================================================================== */

class PredictiveSearch extends HTMLElement {
  constructor() {
    super();
    this.cachedResults = {};
    this.input = this.querySelector('input[type="search"]');
    this.predictiveSearchResults = this.querySelector('[data-predictive-search]');
    this.isOpen = false;
    if (!this.input || !this.predictiveSearchResults) return;
    this.setupEventListeners();
  }

  setupEventListeners() {
    this.querySelector('form.search').addEventListener('submit', this.onFormSubmit.bind(this));
    this.input.addEventListener(
      'input',
      debounce((event) => {
        this.onChange(event);
      }, 220)
    );
    this.input.addEventListener('focus', this.onFocus.bind(this));
    this.addEventListener('focusout', this.onFocusOut.bind(this));
    this.addEventListener('keyup', this.onKeyup.bind(this));
    this.addEventListener('keydown', this.onKeydown.bind(this));
  }

  getQuery() {
    return this.input.value.trim();
  }

  onChange() {
    const searchTerm = this.getQuery();
    if (!searchTerm.length) {
      this.close(true);
      return;
    }
    this.getSearchResults(searchTerm);
  }

  onFormSubmit(event) {
    if (!this.getQuery().length || this.querySelector('[aria-selected="true"] a')) {
      event.preventDefault();
    }
  }

  onFocus() {
    const searchTerm = this.getQuery();
    if (searchTerm.length) {
      if (this.getAttribute('results') === 'true') this.open();
      else this.getSearchResults(searchTerm);
    }
  }

  onFocusOut() {
    setTimeout(() => {
      if (!this.contains(document.activeElement)) this.close();
    });
  }

  onKeyup(event) {
    if (!this.getQuery().length) this.close(true);
    switch (event.code) {
      case 'ArrowUp':
        event.preventDefault();
        this.switchOption('up');
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.switchOption('down');
        break;
      case 'Enter':
        this.selectOption();
        break;
    }
  }

  onKeydown(event) {
    if (event.code === 'ArrowUp' || event.code === 'ArrowDown') {
      event.preventDefault();
    }
  }

  switchOption(direction) {
    if (!this.getAttribute('open')) return;
    const moveUp = direction === 'up';
    const selectedElement = this.querySelector('[aria-selected="true"]');
    const allElements = this.querySelectorAll('li');
    if (!allElements.length) return;
    let activeElement = this.querySelector('li');
    if (moveUp && !selectedElement) return;
    this.statusElement.textContent = '';
    if (!moveUp && selectedElement) {
      activeElement = selectedElement.nextElementSibling || allElements[0];
    } else if (moveUp) {
      activeElement = selectedElement.previousElementSibling || allElements[allElements.length - 1];
    }
    if (activeElement !== selectedElement) {
      activeElement.setAttribute('aria-selected', 'true');
      if (selectedElement) selectedElement.setAttribute('aria-selected', 'false');
      this.setLiveRegionText(activeElement.textContent);
      this.input.setAttribute('aria-activedescendant', activeElement.id || '');
    }
  }

  selectOption() {
    const selectedProduct = this.querySelector('[aria-selected="true"] a, [aria-selected="true"] button');
    if (selectedProduct) selectedProduct.click();
  }

  async getSearchResults(searchTerm) {
    const queryKey = searchTerm.replace(/\s+/g, '-').toLowerCase();
    this.setLiveRegionLoadingState();

    if (this.cachedResults[queryKey]) {
      this.renderSearchResults(this.cachedResults[queryKey]);
      return;
    }

    try {
      const results = await window.PUSHPA_STORE.suggestProducts(searchTerm, 4);
      const markup = this.buildResultsHtml(searchTerm, results);
      this.cachedResults[queryKey] = markup;
      this.renderSearchResults(markup);
    } catch (err) {
      this.close();
    }
  }

  buildResultsHtml(searchTerm, results) {
    const catalog = window.PUSHPA_CATALOG;
    const itemsHtml = results
      .map((item, idx) => {
        const prod = catalog.findProduct(item.handle);
        const imgUrl = catalog.getProductImageUrl(prod, 'primary');
        return [
          '<li id="predictive-search-option-' + (idx + 1) + '" class="predictive-search__list-item" role="option" aria-selected="false">',
          '  <a href="product.html?handle=' + encodeURIComponent(prod.handle) + '" class="predictive-search__item predictive-search__item--link link link--text" tabindex="-1">',
          '    <img class="predictive-search__image" src="' + imgUrl + '" alt="' + prod.title + '" width="50" height="75">',
          '    <div class="predictive-search__item-content predictive-search__item-content--centered">',
          '      <span class="predictive-search__item-vendor caption-with-letter-spacing">PUSHPA STUDIO</span>',
          '      <p class="predictive-search__item-heading h5">' + prod.title + '</p>',
          '      <div class="price"><span class="price-item price-item--regular">' + catalog.formatINR(prod.price) + '</span></div>',
          '    </div>',
          '  </a>',
          '</li>'
        ].join('');
      })
      .join('');

    const emptyNotice = results.length
      ? ''
      : '<li class="predictive-search__list-item" style="padding:1.4rem 2rem;opacity:.75;">No studio pieces matched "' + searchTerm + '".</li>';

    return [
      '<div id="predictive-search-results">',
      '  <h2 id="predictive-search-products" class="predictive-search__heading text-body caption-with-letter-spacing">Products</h2>',
      '  <ul id="predictive-search-results-list" class="predictive-search__results-list list-unstyled" role="listbox" aria-labelledby="predictive-search-products">',
      itemsHtml + emptyNotice,
      '    <li id="predictive-search-option-search-keywords" class="predictive-search__list-item" role="option" aria-selected="false">',
      '      <a href="search.html?q=' + encodeURIComponent(searchTerm) + '" class="predictive-search__item predictive-search__item--term link link--text h5 animate-arrow" tabindex="-1">',
      '        Search for “' + searchTerm + '”',
      '        <svg viewBox="0 0 14 10" fill="none" aria-hidden="true" class="icon icon-arrow"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.537.808a.5.5 0 01.817-.162l4 4a.5.5 0 010 .708l-4 4a.5.5 0 11-.708-.708L11.793 5.5H1a.5.5 0 010-1h10.793L8.646 1.354a.5.5 0 01-.109-.546z" fill="currentColor"></path></svg>',
      '      </a>',
      '    </li>',
      '  </ul>',
      '  <span class="hidden" data-predictive-search-live-region-count-value>' + results.length + ' results found</span>',
      '</div>'
    ].join('');
  }

  setLiveRegionLoadingState() {
    this.statusElement = this.statusElement || this.querySelector('.predictive-search-status');
    this.loadingText = this.loadingText || this.getAttribute('data-loading-text') || 'Loading...';
    this.setLiveRegionText(this.loadingText);
    this.setAttribute('loading', 'true');
  }

  setLiveRegionText(statusText) {
    if (!this.statusElement) return;
    this.statusElement.setAttribute('aria-hidden', 'false');
    this.statusElement.textContent = statusText;
    setTimeout(() => {
      this.statusElement.setAttribute('aria-hidden', 'true');
    }, 1000);
  }

  renderSearchResults(resultsMarkup) {
    this.predictiveSearchResults.innerHTML = resultsMarkup;
    this.setAttribute('results', 'true');
    this.setLiveRegionResults();
    this.open();
  }

  setLiveRegionResults() {
    this.removeAttribute('loading');
    const countEl = this.querySelector('[data-predictive-search-live-region-count-value]');
    if (countEl) this.setLiveRegionText(countEl.textContent);
  }

  getResultsMaxHeight() {
    const header = document.getElementById('shopify-section-header');
    const bottom = header ? header.getBoundingClientRect().bottom : 120;
    this.resultsMaxHeight = Math.max(240, window.innerHeight - bottom - 20);
    return this.resultsMaxHeight;
  }

  open() {
    this.predictiveSearchResults.style.maxHeight = `${this.resultsMaxHeight || this.getResultsMaxHeight()}px`;
    this.setAttribute('open', 'true');
    this.input.setAttribute('aria-expanded', 'true');
    this.isOpen = true;
  }

  close(clearSearchTerm = false) {
    if (clearSearchTerm) {
      this.input.value = '';
      this.removeAttribute('results');
    }
    const selected = this.querySelector('[aria-selected="true"]');
    if (selected) selected.setAttribute('aria-selected', 'false');
    this.input.setAttribute('aria-activedescendant', '');
    this.removeAttribute('open');
    this.input.setAttribute('aria-expanded', 'false');
    this.resultsMaxHeight = false;
    this.predictiveSearchResults.removeAttribute('style');
    this.isOpen = false;
  }
}

if (!customElements.get('predictive-search')) {
  customElements.define('predictive-search', PredictiveSearch);
}
