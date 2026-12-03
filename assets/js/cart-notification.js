/* ==========================================================================
   PUSHPA — The Design Studio | Cart Notification Drawer
   ========================================================================== */

class CartNotification extends HTMLElement {
  constructor() {
    super();
    this.notification = document.getElementById('cart-notification');
    this.header = document.querySelector('sticky-header');
    this.onBodyClick = this.handleBodyClick.bind(this);
    if (!this.notification) return;

    this.notification.addEventListener('keyup', (evt) => evt.code === 'Escape' && this.close());
    this.querySelectorAll('button[type="button"]').forEach((closeButton) =>
      closeButton.addEventListener('click', this.close.bind(this))
    );
  }

  open() {
    if (!this.notification) return;
    this.notification.classList.add('animate', 'active');
    this.notification.addEventListener(
      'transitionend',
      () => {
        this.notification.focus();
        trapFocus(this.notification);
      },
      { once: true }
    );
    document.body.addEventListener('click', this.onBodyClick);
  }

  close() {
    if (!this.notification) return;
    this.notification.classList.remove('active');
    document.body.removeEventListener('click', this.onBodyClick);
    removeTrapFocus(this.activeElement);
  }

  renderAdded(cartPayload) {
    const productMount = document.getElementById('cart-notification-product');
    const viewBagBtn = document.getElementById('cart-notification-button');
    const item = cartPayload.addedItem || (cartPayload.items && cartPayload.items[cartPayload.items.length - 1]);

    if (productMount && item) {
      const prod = window.PUSHPA_CATALOG.findProduct(item.handle);
      const imgUrl = window.PUSHPA_CATALOG.getProductImageUrl(prod, 'primary');
      productMount.innerHTML = [
        '<div class="cart-notification-product__image global-media-settings">',
        '  <img src="' + imgUrl + '" alt="' + prod.title + '" width="70" height="105" style="width:70px;height:auto;">',
        '</div>',
        '<div>',
        '  <h3 class="cart-notification-product__name h4">' + prod.title + '</h3>',
        '  <dl>',
        '    <div class="product-option"><dt>Size: </dt><dd>' + item.size + '</dd></div>',
        '    <div class="product-option"><dt>Qty: </dt><dd>' + item.quantity + ' · ' + window.PUSHPA_CATALOG.formatINR(item.price) + '</dd></div>',
        '  </dl>',
        '</div>'
      ].join('');
    }

    if (viewBagBtn) {
      viewBagBtn.textContent = 'View my bag (' + (cartPayload.totalQuantity || 0) + ')';
    }
    if (this.header && typeof this.header.reveal === 'function') {
      this.header.reveal();
    }
    this.open();
  }

  handleBodyClick(evt) {
    const target = evt.target;
    if (target !== this.notification && !target.closest('cart-notification')) {
      const disclosure = target.closest('details-disclosure, header-menu');
      this.activeElement = disclosure ? disclosure.querySelector('summary') : null;
      this.close();
    }
  }

  setActiveElement(element) {
    this.activeElement = element;
  }
}

if (!customElements.get('cart-notification')) {
  customElements.define('cart-notification', CartNotification);
}
