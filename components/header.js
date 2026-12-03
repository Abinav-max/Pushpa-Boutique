/* ==========================================================================
   PUSHPA — The Design Studio | Shared Header Component
   Renders Announcement Bar, Sticky Header, Mobile Drawer, Predictive Search
   Modal, Theme Switcher, and Cart Notification directly into <body>.
   ========================================================================== */

(function () {
  'use strict';

  var NAV_ITEMS = [
    { label: 'Home', href: 'index.html', key: 'home' },
    { label: 'Bestsellers', href: 'collection.html?category=best-seller', key: 'best-seller' },
    { label: 'Long Kurta', href: 'collection.html?category=long-kurtis', key: 'long-kurtis' },
    { label: 'Dresses', href: 'collection.html?category=dresses', key: 'dresses' },
    { label: 'Ethnic Suits', href: 'collection.html?category=ethnic-suits', key: 'ethnic-suits' },
    { label: 'Kaftans', href: 'collection.html?category=kaftans', key: 'kaftans' },
    { label: 'Short Kurtis', href: 'collection.html?category=short-kurtis', key: 'short-kurtis' },
    { label: 'Contact', href: 'contact.html', key: 'contact' }
  ];

  function getActiveKey() {
    var path = (window.location.pathname || '').toLowerCase();
    var params = new URLSearchParams(window.location.search || '');
    var cat = params.get('category');
    if (cat) return cat;
    if (path.indexOf('contact') !== -1) return 'contact';
    if (path === '/' || path.endsWith('/index.html') || path.endsWith('/boutique/')) return 'home';
    return '';
  }

  function buildSearchModalHtml(inputId) {
    return [
      '<details-modal class="header__search">',
      '  <details>',
      '    <summary class="header__icon header__icon--search header__icon--summary link focus-inset modal__toggle" aria-haspopup="dialog" aria-label="Search" role="button">',
      '      <span>',
      '        <svg class="modal__toggle-open icon icon-search" aria-hidden="true" focusable="false"><use href="#icon-search"></use></svg>',
      '        <svg class="modal__toggle-close icon icon-close" aria-hidden="true" focusable="false"><use href="#icon-close"></use></svg>',
      '      </span>',
      '    </summary>',
      '    <div class="search-modal modal__content gradient" role="dialog" aria-modal="true" aria-label="Search">',
      '      <div class="modal-overlay"></div>',
      '      <div class="search-modal__content search-modal__content-bottom" tabindex="-1">',
      '        <predictive-search class="search-modal__form" data-loading-text="Loading...">',
      '          <form action="search.html" method="get" role="search" class="search search-modal__form">',
      '            <div class="field">',
      '              <input class="search__input field__input" id="' + inputId + '" type="search" name="q" value="" placeholder="Search" role="combobox" aria-expanded="false" aria-owns="predictive-search-results-list" aria-controls="predictive-search-results-list" aria-haspopup="listbox" aria-autocomplete="list" autocorrect="off" autocomplete="off" autocapitalize="off" spellcheck="false">',
      '              <label class="field__label" for="' + inputId + '">Search kurtas, suits, kaftans...</label>',
      '              <button class="search__button field__button" aria-label="Search">',
      '                <svg class="icon icon-search" aria-hidden="true" focusable="false"><use href="#icon-search"></use></svg>',
      '              </button>',
      '            </div>',
      '            <div class="predictive-search predictive-search--header" tabindex="-1" data-predictive-search="">',
      '              <div class="predictive-search__loading-state">',
      '                <svg aria-hidden="true" focusable="false" class="spinner" viewBox="0 0 66 66" xmlns="http://www.w3.org/2000/svg"><circle class="path" fill="none" stroke-width="6" cx="33" cy="33" r="30"></circle></svg>',
      '              </div>',
      '            </div>',
      '            <span class="predictive-search-status visually-hidden" role="status" aria-hidden="true"></span>',
      '          </form>',
      '        </predictive-search>',
      '        <button type="button" class="search-modal__close-button modal__close-button link link--text focus-inset" aria-label="Close">',
      '          <svg class="icon icon-close" aria-hidden="true" focusable="false"><use href="#icon-close"></use></svg>',
      '        </button>',
      '      </div>',
      '    </div>',
      '  </details>',
      '</details-modal>'
    ].join('\n');
  }

  function renderHeader() {
    var mount = document.getElementById('site-header-mount');
    if (!mount) return;

    var activeKey = getActiveKey();

    var mobileNavHtml = NAV_ITEMS.map(function (item) {
      var activeClass = item.key === activeKey ? ' menu-drawer__menu-item--active' : '';
      var aria = item.key === activeKey ? ' aria-current="page"' : '';
      return '<li><a href="' + item.href + '" class="menu-drawer__menu-item list-menu__item link link--text focus-inset' + activeClass + '"' + aria + '>' + item.label + '</a></li>';
    }).join('');

    var desktopNavHtml = NAV_ITEMS.map(function (item) {
      var spanClass = item.key === activeKey ? ' class="header__active-menu-item"' : '';
      var aria = item.key === activeKey ? ' aria-current="page"' : '';
      return '<li><a href="' + item.href + '" class="header__menu-item list-menu__item link link--text focus-inset"' + aria + '><span' + spanClass + '>' + item.label + '</span></a></li>';
    }).join('');

    var html = [
      '<a class="skip-to-content-link button visually-hidden" href="#MainContent">Skip to content</a>',
      '<div id="shopify-section-announcement-bar" class="shopify-section">',
      '  <div class="announcement-bar color-accent-1 gradient" role="region" aria-label="Announcement">',
      '    <div class="page-width announcement-bar__inner">',
      '      <p class="announcement-bar__message center h5">',
      '        <span class="announcement-bar__tagline-accent">CLOTHING THAT SPEAKS YOU</span>',
      '        &nbsp;·&nbsp; Free shipping on orders above Rs. 9,999/- in India &nbsp;·&nbsp; Electronic City, Bangalore',
      '      </p>',
      '    </div>',
      '  </div>',
      '</div>',
      '<div id="shopify-section-header" class="shopify-section section-header">',
      '  <svg xmlns="http://www.w3.org/2000/svg" class="hidden" aria-hidden="true">',
      '    <symbol id="icon-search" viewBox="0 0 18 19" fill="none">',
      '      <path fill-rule="evenodd" clip-rule="evenodd" d="M11.03 11.68A5.784 5.784 0 112.85 3.5a5.784 5.784 0 018.18 8.18zm.26 1.12a6.78 6.78 0 11.72-.7l5.4 5.4a.5.5 0 11-.71.7l-5.41-5.4z" fill="currentColor"></path>',
      '    </symbol>',
      '    <symbol id="icon-close" class="icon icon-close" fill="none" viewBox="0 0 18 17">',
      '      <path d="M.865 15.978a.5.5 0 00.707.707l7.433-7.431 7.579 7.282a.501.501 0 00.846-.37.5.5 0 00-.153-.351L9.712 8.546l7.417-7.416a.5.5 0 10-.707-.708L8.991 7.853 1.413.573a.5.5 0 10-.693.72l7.563 7.268-7.418 7.417z" fill="currentColor"></path>',
      '    </symbol>',
      '  </svg>',
      '  <sticky-header class="header-wrapper color-background-1 gradient header-wrapper--border-bottom">',
      '    <header class="header header--top-center header--mobile-center page-width header--has-menu">',
      '      <header-drawer data-breakpoint="tablet">',
      '        <details id="Details-menu-drawer-container" class="menu-drawer-container">',
      '          <summary class="header__icon header__icon--menu header__icon--summary link focus-inset" aria-label="Menu" role="button" aria-expanded="false" aria-controls="menu-drawer">',
      '            <span>',
      '              <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" class="icon icon-hamburger" fill="none" viewBox="0 0 18 16"><path d="M1 .5a.5.5 0 100 1h15.71a.5.5 0 000-1H1zM.5 8a.5.5 0 01.5-.5h15.71a.5.5 0 010 1H1A.5.5 0 01.5 8zm0 7a.5.5 0 01.5-.5h15.71a.5.5 0 010 1H1a.5.5 0 01-.5-.5z" fill="currentColor"></path></svg>',
      '              <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" class="icon icon-close" fill="none" viewBox="0 0 18 17"><path d="M.865 15.978a.5.5 0 00.707.707l7.433-7.431 7.579 7.282a.501.501 0 00.846-.37.5.5 0 00-.153-.351L9.712 8.546l7.417-7.416a.5.5 0 10-.707-.708L8.991 7.853 1.413.573a.5.5 0 10-.693.72l7.563 7.268-7.418 7.417z" fill="currentColor"></path></svg>',
      '            </span>',
      '          </summary>',
      '          <div id="menu-drawer" class="gradient menu-drawer motion-reduce" tabindex="-1">',
      '            <div class="menu-drawer__inner-container">',
      '              <div class="menu-drawer__navigation-container">',
      '                <nav class="menu-drawer__navigation" aria-label="Mobile navigation">',
      '                  <ul class="menu-drawer__menu has-submenu list-menu" role="list">' + mobileNavHtml + '</ul>',
      '                </nav>',
      '                <div class="menu-drawer__utility-links">',
      '                  <a href="account.html" class="menu-drawer__account link focus-inset h5">',
      '                    <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" class="icon icon-account" fill="none" viewBox="0 0 18 19"><path fill-rule="evenodd" clip-rule="evenodd" d="M6 4.5a3 3 0 116 0 3 3 0 01-6 0zm3-4a4 4 0 100 8 4 4 0 000-8zm5.58 12.15c1.12.82 1.83 2.24 1.91 4.85H1.51c.08-2.6.79-4.03 1.9-4.85C4.66 11.75 6.5 11.5 9 11.5s4.35.26 5.58 1.15zM9 10.5c-2.5 0-4.65.24-6.17 1.35C1.27 12.98.5 14.93.5 18v.5h17V18c0-3.07-.77-5.02-2.33-6.15-1.52-1.1-3.67-1.35-6.17-1.35z" fill="currentColor"></path></svg>',
      '                    Orders &amp; Account',
      '                  </a>',
      '                  <div style="margin-top:1.2rem;">',
      '                    <button type="button" class="theme-switcher" data-theme-toggle aria-label="Switch visual theme"><span class="theme-switcher__dot" aria-hidden="true"></span><span data-theme-label>Studio Lavender</span></button>',
      '                  </div>',
      '                </div>',
      '              </div>',
      '            </div>',
      '          </div>',
      '        </details>',
      '      </header-drawer>',
      '      <div class="header__left-utility">',
      '        <button type="button" class="theme-switcher" data-theme-toggle aria-label="Switch visual theme" title="Toggle Pushpa Poster / Reference Classic Theme">',
      '          <span class="theme-switcher__dot" aria-hidden="true"></span>',
      '          <span data-theme-label>Studio Lavender</span>',
      '        </button>',
      '      </div>',
      '      <h1 class="header__heading">',
      '        <a href="index.html" class="header__heading-link link link--text focus-inset" aria-label="PUSHPA — The Design Studio Home">',
      '          <img src="assets/images/pushpa-emblem-compact.svg" alt="PUSHPA — The Design Studio" width="88" height="88" class="header__heading-logo-svg">',
      '        </a>',
      '      </h1>',
      '      <nav class="header__inline-menu" aria-label="Main navigation">',
      '        <ul class="list-menu list-menu--inline" role="list">' + desktopNavHtml + '</ul>',
      '      </nav>',
      '      <div class="header__icons">',
      buildSearchModalHtml('Search-In-Modal'),
      '        <a href="account.html" class="header__icon header__icon--account link focus-inset small-hide" aria-label="My Account & Orders">',
      '          <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" class="icon icon-account" fill="none" viewBox="0 0 18 19"><path fill-rule="evenodd" clip-rule="evenodd" d="M6 4.5a3 3 0 116 0 3 3 0 01-6 0zm3-4a4 4 0 100 8 4 4 0 000-8zm5.58 12.15c1.12.82 1.83 2.24 1.91 4.85H1.51c.08-2.6.79-4.03 1.9-4.85C4.66 11.75 6.5 11.5 9 11.5s4.35.26 5.58 1.15zM9 10.5c-2.5 0-4.65.24-6.17 1.35C1.27 12.98.5 14.93.5 18v.5h17V18c0-3.07-.77-5.02-2.33-6.15-1.52-1.1-3.67-1.35-6.17-1.35z" fill="currentColor"></path></svg>',
      '          <span class="account-signed-dot hidden" id="header-account-dot" aria-hidden="true"></span>',
      '          <span class="visually-hidden">My Account &amp; Orders</span>',
      '        </a>',
      '        <a href="cart.html" class="header__icon header__icon--cart link focus-inset" id="cart-icon-bubble" aria-label="Shopping Bag">',
      '          <svg class="icon icon-cart-empty" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none"><path d="m15.75 11.8h-3.16l-.77 11.6a5 5 0 0 0 4.99 5.34h7.38a5 5 0 0 0 4.99-5.33l-.78-11.61zm0 1h-2.22l-.71 10.67a4 4 0 0 0 3.99 4.27h7.38a4 4 0 0 0 4-4.27l-.72-10.67h-2.22v.63a4.75 4.75 0 1 1 -9.5 0zm8.5 0h-7.5v.63a3.75 3.75 0 1 0 7.5 0z" fill="currentColor" fill-rule="evenodd"></path></svg>',
      '          <span class="cart-count-bubble hidden"></span>',
      '          <span class="visually-hidden">Cart</span>',
      '        </a>',
      '      </div>',
      '    </header>',
      '  </sticky-header>',
      '  <cart-notification>',
      '    <div class="cart-notification-wrapper page-width">',
      '      <div id="cart-notification" class="cart-notification focus-inset color-background-1 gradient" aria-modal="true" aria-label="Item added to your cart" role="dialog" tabindex="-1">',
      '        <div class="cart-notification__header">',
      '          <h2 class="cart-notification__heading caption-large text-body">',
      '            <svg class="icon icon-checkmark color-foreground-text" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 9" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M11.35.643a.5.5 0 01.006.707l-6.77 6.886a.5.5 0 01-.719-.006L.638 4.845a.5.5 0 11.724-.69l2.872 3.011 6.41-6.517a.5.5 0 01.707-.006h-.001z" fill="currentColor"></path></svg>',
      '            Item added to your bag',
      '          </h2>',
      '          <button type="button" class="cart-notification__close modal__close-button link link--text focus-inset" aria-label="Close">',
      '            <svg class="icon icon-close" aria-hidden="true" focusable="false"><use href="#icon-close"></use></svg>',
      '          </button>',
      '        </div>',
      '        <div id="cart-notification-product" class="cart-notification-product"></div>',
      '        <div class="cart-notification__links">',
      '          <a href="cart.html" id="cart-notification-button" class="button button--secondary button--full-width">View my bag</a>',
      '          <a href="cart.html#checkout" class="button button--primary button--full-width">Check out</a>',
      '          <button type="button" class="link button-label" data-continue-shopping>Continue shopping</button>',
      '        </div>',
      '      </div>',
      '    </div>',
      '  </cart-notification>',
      '</div>'
    ].join('\n');

    mount.outerHTML = html;
  }

  renderHeader();
})();
