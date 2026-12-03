/* ==========================================================================
   PUSHPA — The Design Studio | Shared Footer Component
   Renders the 4-column responsive Footer with circular SVG Emblem,
   Shop links, Information links, Customer Support + Bangalore Studio Address.
   ========================================================================== */

(function () {
  'use strict';

  function renderFooter() {
    var mount = document.getElementById('site-footer-mount');
    if (!mount) return;

    var html = [
      '<div id="shopify-section-footer" class="shopify-section">',
      '  <footer class="footer color-background-2 gradient section-footer-padding">',
      '    <div class="footer__content-top page-width">',
      '      <div class="footer__blocks-wrapper grid grid--1-col grid--2-col grid--4-col-tablet">',
      '        <div class="footer-block grid__item">',
      '          <a href="index.html" aria-label="PUSHPA — The Design Studio Home" style="text-decoration:none;">',
      '            <div class="footer-block__details-content footer-block-image center">',
      '              <img src="assets/images/pushpa-emblem-full.svg" alt="PUSHPA — The Design Studio | Clothing That Speaks You" width="200" height="200" class="footer-emblem-svg">',
      '              <p class="footer-tagline-sub">CLOTHING THAT SPEAKS YOU</p>',
      '            </div>',
      '          </a>',
      '        </div>',
      '        <div class="footer-block grid__item footer-block--menu">',
      '          <h2 class="footer-block__heading">Shop</h2>',
      '          <ul class="footer-block__details-content list-unstyled">',
      '            <li><a href="collection.html?category=dresses" class="link link--text list-menu__item list-menu__item--link">Dresses</a></li>',
      '            <li><a href="collection.html?category=ethnic-suits" class="link link--text list-menu__item list-menu__item--link">Ethnic Suits</a></li>',
      '            <li><a href="collection.html?category=kaftans" class="link link--text list-menu__item list-menu__item--link">Kaftans</a></li>',
      '            <li><a href="collection.html?category=long-kurtis" class="link link--text list-menu__item list-menu__item--link">Long Kurtas</a></li>',
      '            <li><a href="collection.html?category=short-kurtis" class="link link--text list-menu__item list-menu__item--link">Short Kurtis</a></li>',
      '            <li><a href="collection.html?category=shop-all" class="link link--text list-menu__item list-menu__item--link">Shop All</a></li>',
      '          </ul>',
      '        </div>',
      '        <div class="footer-block grid__item footer-block--menu">',
      '          <h2 class="footer-block__heading">Information</h2>',
      '          <ul class="footer-block__details-content list-unstyled">',
      '            <li><a href="about.html" class="link link--text list-menu__item list-menu__item--link">About</a></li>',
      '            <li><a href="policies.html#privacy" class="link link--text list-menu__item list-menu__item--link">Privacy Policy</a></li>',
      '            <li><a href="policies.html#shipping" class="link link--text list-menu__item list-menu__item--link">Shipping Policy</a></li>',
      '            <li><a href="policies.html#refund" class="link link--text list-menu__item list-menu__item--link">Refund Policy</a></li>',
      '            <li><a href="policies.html#terms" class="link link--text list-menu__item list-menu__item--link">Terms of Service</a></li>',
      '            <li><a href="account.html" class="link link--text list-menu__item list-menu__item--link">Order Lookup</a></li>',
      '          </ul>',
      '        </div>',
      '        <div class="footer-block grid__item footer-block--menu">',
      '          <h2 class="footer-block__heading">Customer Support</h2>',
      '          <ul class="footer-block__details-content list-unstyled">',
      '            <li><a href="contact.html" class="link link--text list-menu__item list-menu__item--link">#263, 3rd Cross Road, Celebrity Paradise Layout, Doddathoguru, Electronic City Phase 1, Bangalore - 560100</a></li>',
      '            <li><a href="tel:+918041235601" class="link link--text list-menu__item list-menu__item--link">Mob: +91 80 4123 5601</a></li>',
      '            <li><a href="mailto:studio@pushpadesignstudio.com" class="link link--text list-menu__item list-menu__item--link">Email: studio@pushpadesignstudio.com</a></li>',
      '            <li><a href="contact.html#appointments" class="link link--text list-menu__item list-menu__item--link">Instagram: @pushpathedesignstudio</a></li>',
      '          </ul>',
      '        </div>',
      '      </div>',
      '    </div>',
      '    <div class="footer__content-bottom">',
      '      <div class="footer__content-bottom-wrapper page-width">',
      '        <div class="footer__column footer__localization isolate"></div>',
      '        <div class="footer__column footer__column--info">',
      '          <div class="footer__copyright caption">',
      '            <small class="copyright__content">© 2026, <a href="index.html">PUSHPA — The Design Studio</a> · Clothing That Speaks You</small>',
      '          </div>',
      '        </div>',
      '      </div>',
      '    </div>',
      '  </footer>',
      '</div>',
      '<ul hidden>',
      '  <li id="a11y-refresh-page-message">Choosing a selection results in a full page refresh.</li>',
      '  <li id="a11y-new-window-message">Opens in a new window.</li>',
      '</ul>'
    ].join('\n');

    mount.outerHTML = html;
  }

  renderFooter();
})();
