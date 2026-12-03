/* ==========================================================================
   PUSHPA — The Design Studio | Multi-Page Hydration & Component Rendering
   ========================================================================== */

(function () {
  'use strict';

  var catalog = window.PUSHPA_CATALOG;
  var store = window.PUSHPA_STORE;
  if (!catalog) return;

  function renderProductCardHtml(prod, index, idPrefix) {
    var primaryUrl = catalog.getProductImageUrl(prod, 'primary');
    var secondaryUrl = catalog.getProductImageUrl(prod, 'secondary');
    var productHref = 'product.html?handle=' + encodeURIComponent(prod.handle);
    var badgeHtml = '';
    if (!prod.available) {
      badgeHtml = '<div class="card__badge bottom left"><span class="badge badge--bottom-left color-inverse">Sold out</span></div>';
    } else if (prod.badge) {
      badgeHtml = '<div class="card__badge bottom left"><span class="badge badge--bottom-left color-accent-1">' + prod.badge + '</span></div>';
    }

    var priceHtml = prod.compareAtPrice
      ? '<div class="price price--on-sale"><div class="price__container"><div class="price__sale"><span class="visually-hidden">Regular price</span><span><s class="price-item price-item--regular">' + catalog.formatINR(prod.compareAtPrice) + '</s></span><span class="visually-hidden">Sale price</span><span class="price-item price-item--sale price-item--last">' + catalog.formatINR(prod.price) + '</span></div></div></div>'
      : '<div class="price' + (!prod.available ? ' price--sold-out' : '') + '"><div class="price__container"><div class="price__regular"><span class="visually-hidden">Regular price</span><span class="price-item price-item--regular">' + catalog.formatINR(prod.price) + '</span></div></div></div>';

    var heartSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s-7-4.6-9.5-9.2C.9 8.8 2.6 5 6.4 4.4c2.1-.3 4.2.7 5.6 2.5 1.4-1.8 3.5-2.8 5.6-2.5 3.8.6 5.5 4.4 3.9 7.4C19 16.4 12 21 12 21z"/></svg>';

    return [
      '<li id="Slide-' + idPrefix + '-' + (index + 1) + '" class="grid__item slider__slide">',
      '  <div class="card-wrapper product-card-wrapper underline-links-hover">',
      '    <div class="card card--standard card--media" style="--ratio-percent: 150%;">',
      '      <div class="card__inner color-background-1 gradient ratio" style="--ratio-percent: 150%;">',
      '        <button type="button" class="card__wishlist-btn" data-wishlist-handle="' + prod.handle + '" aria-label="Save ' + prod.title + ' to Wishlist" aria-pressed="false">' + heartSvg + '</button>',
      '        <div class="card__media">',
      '          <div class="media media--transparent media--hover-effect">',
      '            <img src="' + primaryUrl + '" alt="' + prod.title + '" class="motion-reduce" loading="lazy" width="720" height="1080">',
      '            <img src="' + secondaryUrl + '" alt="" class="motion-reduce" loading="lazy" width="720" height="1080">',
      '          </div>',
      '        </div>',
      '        <div class="card__content"><div class="card__information"><h3 class="card__heading"><a href="' + productHref + '" class="full-unstyled-link">' + prod.title + '</a></h3></div>' + badgeHtml + '</div>',
      '      </div>',
      '      <div class="card__content">',
      '        <div class="card__information">',
      '          <h3 class="card__heading h5"><a href="' + productHref + '" class="full-unstyled-link">' + prod.title + '</a></h3>',
      '          <div class="card-information"><span class="caption-large light"></span>' + priceHtml + '</div>',
      '        </div>',
      badgeHtml,
      '      </div>',
      '    </div>',
      '  </div>',
      '</li>'
    ].join('');
  }

  function hydrateHomePage() {
    // 1. Hero Slideshow
    var heroTrack = document.getElementById('Slider-pushpa-slideshow');
    if (heroTrack) {
      heroTrack.innerHTML = catalog.heroSlides
        .map(function (slide, idx) {
          var url = catalog.getHeroImageUrl(slide);
          return [
            '<div class="slideshow__slide grid__item grid--1-col slider__slide" id="Slide-pushpa-slideshow-' + (idx + 1) + '" role="group" aria-roledescription="Slide" aria-label="' + (idx + 1) + ' of ' + catalog.heroSlides.length + '" aria-hidden="' + (idx === 0 ? 'false' : 'true') + '">',
            '  <div class="slideshow__media banner__media media">',
            '    <img src="' + url + '" alt="' + slide.title + '" width="1920" height="690">',
            '  </div>',
            '  <a href="' + slide.href + '" class="slideshow__slide-link-overlay" aria-label="' + slide.title + '"></a>',
            '  <div class="slideshow__text-wrapper banner__content banner__content--middle-center page-width banner--desktop-transparent">',
            '    <div class="slideshow__text banner__box content-container content-container--full-width-mobile color-background-1 gradient slideshow__text--center"></div>',
            '  </div>',
            '</div>'
          ].join('');
        })
        .join('');

      var slideshowEl = heroTrack.closest('slideshow-component');
      if (slideshowEl && typeof slideshowEl.resetPages === 'function') {
        slideshowEl.resetPages();
        slideshowEl.sliderControlLinksArray = Array.from(slideshowEl.querySelectorAll('.slider-counter__link'));
      }
    }

    // 2. Bestsellers (3-col)
    var bestsellersList = document.getElementById('Slider-pushpa-bestsellers');
    if (bestsellersList) {
      var bestsellers = catalog.filterProducts('best-seller').slice(0, 3);
      bestsellersList.innerHTML = bestsellers
        .map(function (p, i) { return renderProductCardHtml(p, i, 'pushpa-bestsellers'); })
        .join('');
      var bsSlider = bestsellersList.closest('slider-component');
      if (bsSlider && typeof bsSlider.resetPages === 'function') bsSlider.resetPages();
    }

    // 3. Brand Philosophy 1:1 Media
    var philImg = document.getElementById('pushpa-philosophy-placeholder');
    if (philImg) {
      philImg.src = catalog.createPlaceholderSvg({
        width: 800,
        height: 800,
        title: 'Timeless Silhouettes',
        subtitle: 'Philosophy Lookbook · 1:1',
        ratioLabel: 'LOOKBOOK 1:1 (1500x1500)',
        bgA: '#D8C8EC',
        bgB: '#FAF8FC',
        variant: 'square'
      });
    }

    // 4. Trending Now (4-col)
    var trendingList = document.getElementById('Slider-pushpa-trending');
    if (trendingList) {
      var trending = catalog.filterProducts('trending').slice(0, 4);
      trendingList.innerHTML = trending
        .map(function (p, i) { return renderProductCardHtml(p, i, 'pushpa-trending'); })
        .join('');
      var trSlider = trendingList.closest('slider-component');
      if (trSlider && typeof trSlider.resetPages === 'function') trSlider.resetPages();
    }

    // 5. Our Collections (6 items, 2-col desktop)
    var collectionList = document.getElementById('Slider-pushpa-collections');
    if (collectionList) {
      collectionList.innerHTML = catalog.collections
        .map(function (col, idx) {
          var imgUrl = catalog.getCollectionImageUrl(col);
          var href = 'collection.html?category=' + encodeURIComponent(col.slug);
          return [
            '<li id="Slide-pushpa-collections-' + (idx + 1) + '" class="collection-list__item grid__item">',
            '  <div class="card-wrapper animate-arrow collection-card-wrapper">',
            '    <div class="card card--standard card--media" style="--ratio-percent: 125%;">',
            '      <div class="card__inner color-background-1 gradient ratio" style="--ratio-percent: 125%;">',
            '        <div class="card__media"><div class="media media--transparent media--hover-effect">',
            '          <img src="' + imgUrl + '" alt="' + col.title + '" height="938" width="750" loading="lazy" class="motion-reduce">',
            '        </div></div>',
            '        <div class="card__content"><div class="card__information"><h3 class="card__heading"><a href="' + href + '" class="full-unstyled-link">' + col.title + '<span class="icon-wrap"><svg viewBox="0 0 14 10" fill="none" aria-hidden="true" class="icon icon-arrow"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.537.808a.5.5 0 01.817-.162l4 4a.5.5 0 010 .708l-4 4a.5.5 0 11-.708-.708L11.793 5.5H1a.5.5 0 010-1h10.793L8.646 1.354a.5.5 0 01-.109-.546z" fill="currentColor"></path></svg></span></a></h3></div></div>',
            '      </div>',
            '      <div class="card__content"><div class="card__information"><h3 class="card__heading"><a href="' + href + '" class="full-unstyled-link">' + col.title + '<span class="icon-wrap"><svg viewBox="0 0 14 10" fill="none" aria-hidden="true" class="icon icon-arrow"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.537.808a.5.5 0 01.817-.162l4 4a.5.5 0 010 .708l-4 4a.5.5 0 11-.708-.708L11.793 5.5H1a.5.5 0 010-1h10.793L8.646 1.354a.5.5 0 01-.109-.546z" fill="currentColor"></path></svg></span></a></h3></div></div>',
            '    </div>',
            '  </div>',
            '</li>'
          ].join('');
        })
        .join('');
    }

    // 6. Boutique Interior 3:2 Media
    var interiorImg = document.getElementById('pushpa-interior-placeholder');
    if (interiorImg) {
      interiorImg.src = catalog.createPlaceholderSvg({
        width: 900,
        height: 600,
        title: 'Bangalore Design Studio',
        subtitle: 'Electronic City Phase 1 Interior · 3:2',
        ratioLabel: 'INTERIOR 3:2 (1500x1000)',
        bgA: '#EAE1F6',
        bgB: '#FAF8FC',
        variant: 'interior'
      });
    }

    // 7. Trust & Service Icons Bar (4-col)
    var trustList = document.getElementById('Slider-pushpa-trust');
    if (trustList) {
      trustList.innerHTML = catalog.trustBadges
        .map(function (badge, idx) {
          return [
            '<li id="Slide-pushpa-trust-' + (idx + 1) + '" class="multicolumn-list__item grid__item center">',
            '  <div class="multicolumn-card content-container">',
            '    <div class="multicolumn-card__image-wrapper multicolumn-card__image-wrapper--third-width multicolumn-card-spacing">',
            '      <div class="media media--transparent media--adapt" style="padding-bottom: 100%;">' + badge.iconSvg + '</div>',
            '    </div>',
            '    <div class="multicolumn-card__info"><div class="rte"><p>' + badge.label + '</p></div></div>',
            '  </div>',
            '</li>'
          ].join('');
        })
        .join('');
    }
  }

  function hydrateCollectionPage() {
    var grid = document.getElementById('collection-product-grid');
    if (!grid) return;

    var params = new URLSearchParams(window.location.search || '');
    var pathMatch = (window.location.pathname || '').match(/\/collections\/([^/?#]+)/i);
    var activeCat = params.get('category') || (pathMatch ? decodeURIComponent(pathMatch[1]) : 'shop-all');
    var sortSelect = document.getElementById('collection-sort');
    var availCheck = document.getElementById('collection-in-stock');
    var minInput = document.getElementById('facet-price-min');
    var maxInput = document.getElementById('facet-price-max');
    var maxPriceNote = document.getElementById('facet-price-max-note');
    var sizeOptionsEl = document.getElementById('facet-size-options');
    var colorOptionsEl = document.getElementById('facet-color-options');
    var sizeSelectedEl = document.getElementById('facet-size-selected');
    var colorSelectedEl = document.getElementById('facet-color-selected');
    var activeFacetsEl = document.getElementById('collection-active-facets');
    var titleEl = document.getElementById('collection-title');
    var countEl = document.getElementById('collection-count');

    var catMetaMap = {
      'shop-all': { title: 'All Collections' },
      'best-seller': { title: 'Bestsellers' },
      'trending': { title: 'Trending Now' },
      'ethnic-suits': { title: 'Ethnic Suits' },
      'long-kurtis': { title: 'Long Kurtas' },
      'short-kurtis': { title: 'Short Kurtis' },
      'kaftans': { title: 'Kaftans' },
      'dresses': { title: 'Dresses' }
    };

    var selectedSizes = [];
    var selectedColors = [];
    var baseItems = catalog.filterProducts(activeCat, '', 'featured', false);

    // Populate highest price note & dynamic Size / Color checkboxes
    if (maxPriceNote && baseItems.length) {
      var topPrice = Math.max.apply(null, baseItems.map(function (p) { return p.price; }));
      maxPriceNote.textContent = 'The highest price is ' + catalog.formatINR(topPrice);
    }

    var sizeCounts = {};
    var colorCounts = {};
    baseItems.forEach(function (p) {
      (p.sizes || []).forEach(function (s) { sizeCounts[s] = (sizeCounts[s] || 0) + 1; });
      if (p.color) colorCounts[p.color] = (colorCounts[p.color] || 0) + 1;
    });

    if (sizeOptionsEl) {
      sizeOptionsEl.innerHTML = Object.keys(sizeCounts).map(function (sz) {
        return '<label class="facet-check-row"><input type="checkbox" name="facet-size" value="' + escapeHtml(sz) + '"><span>' + escapeHtml(sz) + ' (' + sizeCounts[sz] + ')</span></label>';
      }).join('');
    }
    if (colorOptionsEl) {
      colorOptionsEl.innerHTML = Object.keys(colorCounts).map(function (clr) {
        return '<label class="facet-check-row"><input type="checkbox" name="facet-color" value="' + escapeHtml(clr) + '"><span>' + escapeHtml(clr) + ' (' + colorCounts[clr] + ')</span></label>';
      }).join('');
    }

    // Close other facet disclosures when opening one, or on outside click / Escape
    var disclosures = Array.from(document.querySelectorAll('.facet-disclosure'));
    disclosures.forEach(function (det) {
      det.addEventListener('toggle', function () {
        if (det.open) {
          disclosures.forEach(function (other) {
            if (other !== det && other.open) other.removeAttribute('open');
          });
        }
      });
    });
    document.addEventListener('click', function (evt) {
      disclosures.forEach(function (det) {
        if (det.open && !det.contains(evt.target)) det.removeAttribute('open');
      });
    });
    document.addEventListener('keydown', function (evt) {
      if (evt.key === 'Escape') {
        disclosures.forEach(function (det) { det.removeAttribute('open'); });
      }
    });

    function renderActiveChips(minVal, maxVal, onlyAvail) {
      if (!activeFacetsEl) return;
      var chips = [];
      if (minVal !== null || maxVal !== null) {
        var priceTxt = 'Price: ' + (minVal !== null ? catalog.formatINR(minVal) : 'Rs. 0') + ' – ' + (maxVal !== null ? catalog.formatINR(maxVal) : 'Any');
        chips.push('<button type="button" class="active-facet-chip" data-clear-facet="price">' + priceTxt + ' ×</button>');
      }
      if (onlyAvail) {
        chips.push('<button type="button" class="active-facet-chip" data-clear-facet="stock">In stock only ×</button>');
      }
      selectedSizes.forEach(function (sz) {
        chips.push('<button type="button" class="active-facet-chip" data-clear-size="' + escapeHtml(sz) + '">Size: ' + escapeHtml(sz) + ' ×</button>');
      });
      selectedColors.forEach(function (clr) {
        chips.push('<button type="button" class="active-facet-chip" data-clear-color="' + escapeHtml(clr) + '">Color: ' + escapeHtml(clr) + ' ×</button>');
      });
      if (!chips.length) {
        activeFacetsEl.innerHTML = '';
        activeFacetsEl.classList.add('hidden');
      } else {
        chips.push('<button type="button" class="facet-reset-link" data-clear-facet="all">Clear all</button>');
        activeFacetsEl.innerHTML = chips.join('');
        activeFacetsEl.classList.remove('hidden');
      }
    }

    function renderGrid() {
      var meta = catMetaMap[activeCat] || catMetaMap['shop-all'];
      if (titleEl) titleEl.textContent = meta.title;
      document.title = meta.title + ' — PUSHPA — The Design Studio';

      var sortVal = sortSelect ? sortSelect.value : 'featured';
      var onlyAvail = availCheck ? availCheck.checked : false;
      var minVal = minInput && minInput.value !== '' ? Number(minInput.value) : null;
      var maxVal = maxInput && maxInput.value !== '' ? Number(maxInput.value) : null;

      if (sizeSelectedEl) sizeSelectedEl.textContent = selectedSizes.length + ' selected';
      if (colorSelectedEl) colorSelectedEl.textContent = selectedColors.length + ' selected';

      var items = catalog.filterProducts(activeCat, '', sortVal, onlyAvail, {
        minPrice: minVal,
        maxPrice: maxVal,
        sizes: selectedSizes,
        colors: selectedColors
      });

      if (countEl) countEl.textContent = items.length + (items.length === 1 ? ' product' : ' products');
      grid.innerHTML = items.length
        ? items.map(function (p, i) { return renderProductCardHtml(p, i, 'collection-grid'); }).join('')
        : '<li class="grid__item" style="max-width:100%;width:100%;text-align:center;padding:4rem 0;"><p>No matching products for the selected filters.</p></li>';

      renderActiveChips(minVal, maxVal, onlyAvail);
      if (store && typeof store.syncWishlistButtons === 'function') store.syncWishlistButtons();
    }

    if (sortSelect) sortSelect.addEventListener('change', renderGrid);
    if (availCheck) availCheck.addEventListener('change', renderGrid);
    if (minInput) minInput.addEventListener('input', renderGrid);
    if (maxInput) maxInput.addEventListener('input', renderGrid);

    if (sizeOptionsEl) {
      sizeOptionsEl.addEventListener('change', function () {
        selectedSizes = Array.from(sizeOptionsEl.querySelectorAll('input:checked')).map(function (i) { return i.value; });
        renderGrid();
      });
    }
    if (colorOptionsEl) {
      colorOptionsEl.addEventListener('change', function () {
        selectedColors = Array.from(colorOptionsEl.querySelectorAll('input:checked')).map(function (i) { return i.value; });
        renderGrid();
      });
    }

    document.addEventListener('click', function (evt) {
      var resetBtn = evt.target.closest('[data-facet-reset]');
      if (resetBtn) {
        var kind = resetBtn.getAttribute('data-facet-reset');
        if (kind === 'price') {
          if (minInput) minInput.value = '';
          if (maxInput) maxInput.value = '';
          if (availCheck) availCheck.checked = false;
        } else if (kind === 'size' && sizeOptionsEl) {
          sizeOptionsEl.querySelectorAll('input').forEach(function (i) { i.checked = false; });
          selectedSizes = [];
        } else if (kind === 'color' && colorOptionsEl) {
          colorOptionsEl.querySelectorAll('input').forEach(function (i) { i.checked = false; });
          selectedColors = [];
        }
        renderGrid();
        return;
      }

      var clrBtn = evt.target.closest('[data-clear-facet], [data-clear-size], [data-clear-color]');
      if (!clrBtn) return;
      var cf = clrBtn.getAttribute('data-clear-facet');
      var cs = clrBtn.getAttribute('data-clear-size');
      var cc = clrBtn.getAttribute('data-clear-color');
      if (cf === 'price') {
        if (minInput) minInput.value = '';
        if (maxInput) maxInput.value = '';
      } else if (cf === 'stock' && availCheck) {
        availCheck.checked = false;
      } else if (cf === 'all') {
        if (minInput) minInput.value = '';
        if (maxInput) maxInput.value = '';
        if (availCheck) availCheck.checked = false;
        if (sizeOptionsEl) sizeOptionsEl.querySelectorAll('input').forEach(function (i) { i.checked = false; });
        if (colorOptionsEl) colorOptionsEl.querySelectorAll('input').forEach(function (i) { i.checked = false; });
        selectedSizes = [];
        selectedColors = [];
      } else if (cs && sizeOptionsEl) {
        selectedSizes = selectedSizes.filter(function (x) { return x !== cs; });
        sizeOptionsEl.querySelectorAll('input').forEach(function (i) { if (i.value === cs) i.checked = false; });
      } else if (cc && colorOptionsEl) {
        selectedColors = selectedColors.filter(function (x) { return x !== cc; });
        colorOptionsEl.querySelectorAll('input').forEach(function (i) { if (i.value === cc) i.checked = false; });
      }
      renderGrid();
    });

    renderGrid();
  }

  function hydrateProductPage() {
    var root = document.getElementById('product-detail-root');
    if (!root) return;

    var params = new URLSearchParams(window.location.search || '');
    var pathMatch = (window.location.pathname || '').match(/\/products\/([^/?#]+)/i);
    var handle = params.get('handle') || (pathMatch ? decodeURIComponent(pathMatch[1]) : catalog.products[0].handle);
    var prod = catalog.findProduct(handle);
    document.title = prod.title + ' — PUSHPA — The Design Studio';

    var breadcrumbTitle = document.getElementById('product-breadcrumb-title');
    if (breadcrumbTitle) breadcrumbTitle.textContent = prod.title;

    var primaryUrl = catalog.getProductImageUrl(prod, 'primary');
    var secondaryUrl = catalog.getProductImageUrl(prod, 'secondary');

    var mainImg = document.getElementById('product-main-image');
    var thumb1 = document.getElementById('product-thumb-1');
    var thumb2 = document.getElementById('product-thumb-2');
    if (mainImg) { mainImg.src = primaryUrl; mainImg.alt = prod.title; }
    if (thumb1) thumb1.querySelector('img').src = primaryUrl;
    if (thumb2) thumb2.querySelector('img').src = secondaryUrl;

    [thumb1, thumb2].forEach(function (btn, idx) {
      if (!btn) return;
      btn.addEventListener('click', function () {
        if (mainImg) mainImg.src = idx === 0 ? primaryUrl : secondaryUrl;
        if (thumb1) thumb1.classList.toggle('is-active', idx === 0);
        if (thumb2) thumb2.classList.toggle('is-active', idx === 1);
      });
    });

    var titleEl = document.getElementById('product-title');
    var priceEl = document.getElementById('product-price');
    var descEl = document.getElementById('product-description');
    var colorEl = document.getElementById('product-color');
    var fabricEl = document.getElementById('product-fabric');
    var careEl = document.getElementById('product-care');
    var sizeMount = document.getElementById('product-size-options');
    var addBtn = document.getElementById('product-add-to-cart');
    var wishlistBtn = document.getElementById('product-wishlist-btn');
    var statusMsg = document.getElementById('product-form-status');
    var qtyInput = document.getElementById('product-quantity-input');

    if (wishlistBtn) {
      wishlistBtn.setAttribute('data-wishlist-handle', prod.handle);
      if (store && typeof store.syncWishlistButtons === 'function') store.syncWishlistButtons();
    }

    if (titleEl) titleEl.textContent = prod.title;
    if (priceEl) priceEl.textContent = catalog.formatINR(prod.price);
    if (descEl) descEl.textContent = prod.description;
    if (colorEl) colorEl.textContent = prod.color;
    if (fabricEl) fabricEl.textContent = prod.fabric;
    if (careEl) careEl.textContent = prod.care;

    if (sizeMount) {
      sizeMount.innerHTML = (prod.sizes || ['S', 'M', 'L'])
        .map(function (sz, idx) {
          var id = 'size-' + idx;
          return '<input type="radio" id="' + id + '" name="size" value="' + sz + '"' + (idx === 0 ? ' checked' : '') + '><label for="' + id + '">' + sz + '</label>';
        })
        .join('');
    }

    if (addBtn) {
      if (!prod.available) {
        addBtn.disabled = true;
        addBtn.textContent = 'Sold out — Request Bespoke Order';
      } else {
        addBtn.addEventListener('click', async function () {
          var selectedSizeEl = document.querySelector('input[name="size"]:checked');
          var selectedSize = selectedSizeEl ? selectedSizeEl.value : (prod.sizes[0] || 'M');
          var qty = qtyInput ? Number(qtyInput.value) || 1 : 1;
          addBtn.disabled = true;
          try {
            var payload = await store.addToCart(prod.handle, selectedSize, qty);
            var notif = document.querySelector('cart-notification');
            if (notif && typeof notif.renderAdded === 'function') {
              notif.renderAdded(payload);
            }
            if (statusMsg) {
              statusMsg.textContent = 'Added ' + prod.title + ' (' + selectedSize + ') to your bag.';
              statusMsg.classList.remove('hidden', 'is-error');
            }
          } catch (err) {
            if (statusMsg) {
              statusMsg.textContent = err.message || 'Unable to add item.';
              statusMsg.classList.remove('hidden');
              statusMsg.classList.add('is-error');
            }
          } finally {
            addBtn.disabled = false;
          }
        });
      }
    }

    // Related recommendations (4 items)
    var recMount = document.getElementById('product-recommendations-grid');
    if (recMount) {
      var related = catalog.products.filter(function (p) { return p.handle !== prod.handle; }).slice(0, 4);
      recMount.innerHTML = related.map(function (p, i) { return renderProductCardHtml(p, i, 'product-rec'); }).join('');
    }
  }

  async function hydrateCartPage() {
    var root = document.getElementById('cart-page-root');
    if (!root || !store) return;

    var tbody = document.getElementById('cart-items-body');
    var emptyState = document.getElementById('cart-empty-state');
    var filledState = document.getElementById('cart-filled-state');
    var subtotalEl = document.getElementById('cart-subtotal');
    var shippingEl = document.getElementById('cart-shipping');
    var totalEl = document.getElementById('cart-total');
    var noteInput = document.getElementById('cart-note');
    var checkoutForm = document.getElementById('checkout-form');
    var orderConfirmation = document.getElementById('order-confirmation');

    async function render() {
      var cart = await store.getCart();
      if (!cart.items.length) {
        if (emptyState) emptyState.classList.remove('hidden');
        if (filledState) filledState.classList.add('hidden');
        return;
      }
      if (emptyState) emptyState.classList.add('hidden');
      if (filledState) filledState.classList.remove('hidden');

      if (tbody) {
        tbody.innerHTML = cart.items
          .map(function (item) {
            var prod = catalog.findProduct(item.handle);
            var imgUrl = catalog.getProductImageUrl(prod, 'primary');
            return [
              '<tr class="cart-item" data-key="' + item.key + '">',
              '  <td class="cart-item__media"><div class="cart-item__image-container global-media-settings"><img src="' + imgUrl + '" alt="' + item.title + '" class="cart-item__image" width="100" height="150"></div></td>',
              '  <td class="cart-item__details">',
              '    <a href="product.html?handle=' + encodeURIComponent(item.handle) + '" class="cart-item__name h4">' + item.title + '</a>',
              '    <div class="product-option">' + catalog.formatINR(item.price) + '</div>',
              '    <div class="product-option">Size: ' + item.size + ' · ' + item.color + '</div>',
              '  </td>',
              '  <td class="cart-item__quantity">',
              '    <div class="cart-item__quantity-wrapper">',
              '      <div class="quantity">',
              '        <button class="quantity__button" type="button" data-qty-delta="-1" aria-label="Decrease quantity">−</button>',
              '        <input class="quantity__input" type="number" min="1" max="20" value="' + item.quantity + '" aria-label="Quantity">',
              '        <button class="quantity__button" type="button" data-qty-delta="1" aria-label="Increase quantity">+</button>',
              '      </div>',
              '      <button type="button" class="link" data-remove-key="' + item.key + '" style="margin-left:1.2rem;">Remove</button>',
              '    </div>',
              '  </td>',
              '  <td class="cart-item__totals right"><span class="price">' + catalog.formatINR(item.lineTotal) + '</span></td>',
              '</tr>'
            ].join('');
          })
          .join('');
      }

      if (subtotalEl) subtotalEl.textContent = catalog.formatINR(cart.subtotal);
      if (shippingEl) {
        shippingEl.textContent = cart.shippingFee === 0
          ? 'FREE (Complimentary above Rs. 9,999/-)'
          : catalog.formatINR(cart.shippingFee) + ' (Add ' + catalog.formatINR(cart.freeShippingRemaining) + ' for Free Shipping)';
      }
      if (totalEl) totalEl.textContent = catalog.formatINR(cart.total);
      if (noteInput && cart.note && !noteInput.value) noteInput.value = cart.note;
    }

    // Auto-fill checkout fields from signed-in Atelier Profile
    if (typeof store.getAccount === 'function') {
      store.getAccount().then(function (acc) {
        if (!acc || !acc.authenticated || !acc.user) return;
        var u = acc.user;
        var defAddr = (u.addresses || []).find(function (a) { return a.isDefault; }) || (u.addresses && u.addresses[0]);
        var nEl = document.getElementById('chk-name');
        var eEl = document.getElementById('chk-email');
        var pEl = document.getElementById('chk-phone');
        var aEl = document.getElementById('chk-address');
        if (nEl && !nEl.value) nEl.value = (defAddr && defAddr.fullName) || u.name || '';
        if (eEl && !eEl.value) eEl.value = u.email || '';
        if (pEl && !pEl.value) pEl.value = (defAddr && defAddr.phone) || u.phone || '';
        if (aEl && !aEl.value && defAddr) {
          aEl.value = defAddr.street + ', ' + defAddr.city + ', ' + defAddr.state + ' - ' + defAddr.pincode;
        }
        if (noteInput && !noteInput.value && u.measurements && (u.measurements.tailoringNote || u.measurements.bust)) {
          var m = u.measurements;
          var parts = [];
          if (m.bust) parts.push('Bust: ' + m.bust);
          if (m.waist) parts.push('Waist: ' + m.waist);
          if (m.kurtaLength) parts.push('Length: ' + m.kurtaLength);
          if (m.tailoringNote) parts.push(m.tailoringNote);
          noteInput.value = parts.join(' | ');
        }
      });
    }

    if (tbody) {
      tbody.addEventListener('click', async function (evt) {
        var row = evt.target.closest('tr[data-key]');
        if (!row) return;
        var key = row.getAttribute('data-key');

        if (evt.target.hasAttribute('data-remove-key')) {
          await store.changeQuantity(key, 0);
          render();
          return;
        }
        var deltaBtn = evt.target.closest('[data-qty-delta]');
        if (deltaBtn) {
          var input = row.querySelector('.quantity__input');
          var next = Math.max(0, (Number(input.value) || 1) + Number(deltaBtn.getAttribute('data-qty-delta')));
          await store.changeQuantity(key, next);
          render();
        }
      });
    }

    if (noteInput) {
      noteInput.addEventListener('change', function () {
        store.saveNote(noteInput.value);
      });
    }

    if (checkoutForm) {
      checkoutForm.addEventListener('submit', async function (evt) {
        evt.preventDefault();
        var formData = new FormData(checkoutForm);
        try {
          var order = await store.placeOrder({
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            address: formData.get('address'),
            paymentMethod: formData.get('paymentMethod')
          });
          if (orderConfirmation) {
            orderConfirmation.innerHTML = [
              '<h3 class="h3" style="margin-top:0;">Order Confirmed: ' + order.orderNumber + '</h3>',
              '<p>Thank you, <strong>' + order.customer.name + '</strong>. Your order of <strong>' + catalog.formatINR(order.total) + '</strong> is now registered with <strong>PUSHPA — The Design Studio</strong> (' + order.status + ').</p>',
              '<p><a href="account.html?order=' + encodeURIComponent(order.orderNumber) + '" class="underlined-link">View Order Receipt</a></p>'
            ].join('');
            orderConfirmation.classList.remove('hidden');
          }
          checkoutForm.reset();
          render();
        } catch (err) {
          if (orderConfirmation) {
            orderConfirmation.textContent = err.message || 'Unable to place order.';
            orderConfirmation.classList.remove('hidden');
            orderConfirmation.classList.add('is-error');
          }
        }
      });
    }

    render();
  }

  function hydrateSearchPage() {
    var grid = document.getElementById('search-results-grid');
    if (!grid) return;
    var input = document.getElementById('search-page-input');
    var form = document.getElementById('search-page-form');
    var countEl = document.getElementById('search-results-count');
    var params = new URLSearchParams(window.location.search || '');
    var q = params.get('q') || '';
    if (input) input.value = q;

    function runSearch(term) {
      var list = catalog.filterProducts(null, term);
      if (countEl) {
        countEl.textContent = term
          ? list.length + ' result(s) for "' + term + '"'
          : 'Showing all ' + list.length + ' studio pieces';
      }
      grid.innerHTML = list.length
        ? list.map(function (p, i) { return renderProductCardHtml(p, i, 'search-grid'); }).join('')
        : '<li class="grid__item" style="width:100%;max-width:100%;text-align:center;padding:3rem 0;"><p>No garments matched "' + term + '". Try searching "Kurta", "Chanderi", "Kaftan", or "Suit".</p></li>';
    }

    if (form) {
      form.addEventListener('submit', function (evt) {
        evt.preventDefault();
        runSearch(input ? input.value : '');
      });
    }
    runSearch(q);
  }

  function hydrateContactPage() {
    var form = document.getElementById('studio-contact-form');
    if (!form || !store) return;
    var feedback = document.getElementById('contact-form-feedback');

    if (typeof store.getAccount === 'function') {
      store.getAccount().then(function (acc) {
        if (!acc || !acc.authenticated || !acc.user) return;
        var n = document.getElementById('contact-name');
        var e = document.getElementById('contact-email');
        var p = document.getElementById('contact-phone');
        if (n && !n.value) n.value = acc.user.name || '';
        if (e && !e.value) e.value = acc.user.email || '';
        if (p && !p.value) p.value = acc.user.phone || '';
      });
    }

    form.addEventListener('submit', async function (evt) {
      evt.preventDefault();
      var fd = new FormData(form);
      try {
        var res = await store.submitContact({
          name: fd.get('name'),
          email: fd.get('email'),
          phone: fd.get('phone'),
          visitDate: fd.get('visitDate'),
          interest: fd.get('interest'),
          message: fd.get('message')
        });
        if (feedback) {
          feedback.textContent = res.message + ' (Ref: ' + res.inquiryId + ')';
          feedback.classList.remove('hidden', 'is-error');
        }
        form.reset();
      } catch (err) {
        if (feedback) {
          feedback.textContent = err.message || 'Could not submit inquiry.';
          feedback.classList.remove('hidden');
          feedback.classList.add('is-error');
        }
      }
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderOrderCardsHtml(orders) {
    if (!orders || !orders.length) {
      return '<div class="form-feedback">No orders found yet. Orders you place from your Shopping Bag will appear here with live atelier tracking.</div>';
    }
    var steps = ['Order Placed', 'Atelier Tailoring', 'Quality & Dispatch', 'Delivered'];
    return orders.map(function (o) {
      var stage = Math.max(1, Math.min(4, Number(o.timelineStage) || 1));
      var stepperHtml = '<div class="account-order-stepper">' + steps.map(function (label, idx) {
        var done = (idx + 1) <= stage ? ' is-done' : '';
        return '<div class="account-step' + done + '"><div class="account-step-dot"></div><div>' + label + '</div></div>';
      }).join('') + '</div>';

      var itemsHtml = (o.items || []).map(function (it) {
        return '<li style="display:flex;justify-content:space-between;padding:0.4rem 0;"><span>' + escapeHtml(it.title) + ' (' + escapeHtml(it.size) + ' × ' + it.quantity + ')</span><strong>' + catalog.formatINR(it.lineTotal) + '</strong></li>';
      }).join('');

      return [
        '<div class="account-order-card">',
        '  <div class="account-order-head">',
        '    <div><strong style="font-size:1.5rem;">Order ' + escapeHtml(o.orderNumber) + '</strong><div class="caption">' + new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + escapeHtml(o.paymentMethod || '') + '</div></div>',
        '    <span class="account-tag-badge">' + escapeHtml(o.status) + '</span>',
        '  </div>',
        stepperHtml,
        '  <ul class="list-unstyled" style="margin:0 0 1.2rem;">' + itemsHtml + '</ul>',
        '  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:1rem;padding-top:1rem;border-top:1px solid rgba(var(--color-foreground),0.1);">',
        '    <span>Deliver to: <strong>' + escapeHtml(o.customer && o.customer.name) + '</strong> — ' + escapeHtml(o.customer && o.customer.address) + '</span>',
        '    <div style="display:flex;align-items:center;gap:1.2rem;"><strong>Total: ' + catalog.formatINR(o.total) + '</strong><button type="button" class="filter-pill" data-reorder-order="' + escapeHtml(o.orderNumber) + '">Reorder Items</button></div>',
        '  </div>',
        '</div>'
      ].join('');
    }).join('');
  }

  async function hydrateAccountPage() {
    var root = document.getElementById('account-app-root');
    if (!root || !store) return;

    var params = new URLSearchParams(window.location.search || '');
    var presetOrder = params.get('order') || '';
    var initialTab = presetOrder ? 'track' : (params.get('tab') || 'profile');
    var activeAuthMode = presetOrder ? 'guest-track' : 'login';
    var activeDashTab = initialTab;
    var state = await store.getAccount();

    function showAuthFeedback(msg, isError) {
      var box = document.getElementById('account-feedback-box');
      if (!box) return;
      box.textContent = msg;
      box.classList.remove('hidden', 'is-error');
      if (isError) box.classList.add('is-error');
    }

    function renderAuthScreen() {
      var loginHidden = activeAuthMode === 'login' ? '' : ' hidden';
      var regHidden = activeAuthMode === 'register' ? '' : ' hidden';
      var trackHidden = activeAuthMode === 'guest-track' ? '' : ' hidden';

      root.innerHTML = [
        '<div class="account-auth-grid">',
        '  <div class="account-perks-card">',
        '    <div>',
        '      <p class="studio-map-eyebrow" style="color:#B88B58;">ATELIER MEMBERSHIP</p>',
        '      <h2 class="h2" style="color:#FAF8FC;margin:0;">Your Personal Studio Wardrobe</h2>',
        '      <p style="opacity:0.88;margin-top:1rem;">Sign in or create your PUSHPA account for seamless tailoring, saved addresses, and instant bag sync across devices.</p>',
        '      <ul class="account-perks-list">',
        '        <li><span class="account-perks-dot"></span><span>Save custom bust, waist, kurta &amp; sleeve measurements for effortless checkout.</span></li>',
        '        <li><span class="account-perks-dot"></span><span>Store Home, Work &amp; Electronic City Studio Pickup addresses.</span></li>',
        '        <li><span class="account-perks-dot"></span><span>Track every garment from Atelier Tailoring to Delivery &amp; curating your Wishlist.</span></li>',
        '      </ul>',
        '    </div>',
        '    <p class="caption" style="color:#D8C8EC;margin:0;">#263, 3rd Cross Rd, Electronic City Phase 1, Bangalore - 560100</p>',
        '  </div>',
        '  <div class="account-auth-card">',
        '    <div class="account-auth-tabs" role="tablist">',
        '      <button type="button" class="filter-pill' + (activeAuthMode === 'login' ? ' is-active' : '') + '" data-auth-mode="login">Sign In</button>',
        '      <button type="button" class="filter-pill' + (activeAuthMode === 'register' ? ' is-active' : '') + '" data-auth-mode="register">Create Account</button>',
        '      <button type="button" class="filter-pill' + (activeAuthMode === 'guest-track' ? ' is-active' : '') + '" data-auth-mode="guest-track">Track Guest Order</button>',
        '    </div>',
        '    <form id="auth-login-form" class="studio-form-grid' + loginHidden + '">',
        '      <div class="field"><input class="field__input" type="text" id="login-id" name="identifier" placeholder="Email or Mobile" required><label class="field__label" for="login-id">Email Address or Mobile Number</label></div>',
        '      <div class="field"><input class="field__input" type="password" id="login-pw" name="password" placeholder="Password" required><label class="field__label" for="login-pw">Password</label></div>',
        '      <button type="submit" class="button button--primary button--full-width">Sign In to Atelier</button>',
        '    </form>',
        '    <form id="auth-register-form" class="studio-form-grid' + regHidden + '">',
        '      <div class="field"><input class="field__input" type="text" id="reg-name" name="name" placeholder="Full Name" required><label class="field__label" for="reg-name">Full Name</label></div>',
        '      <div class="field"><input class="field__input" type="email" id="reg-email" name="email" placeholder="Email Address" required><label class="field__label" for="reg-email">Email Address</label></div>',
        '      <div class="field"><input class="field__input" type="tel" id="reg-phone" name="phone" placeholder="Mobile Number"><label class="field__label" for="reg-phone">Mobile Number (Optional)</label></div>',
        '      <div class="field"><input class="field__input" type="password" id="reg-pw" name="password" placeholder="Create Password (min 6 chars)" minlength="6" required><label class="field__label" for="reg-pw">Password (min 6 characters)</label></div>',
        '      <button type="submit" class="button button--primary button--full-width">Create Account</button>',
        '    </form>',
        '    <form id="guest-track-form" class="studio-form-grid' + trackHidden + '">',
        '      <div class="field"><input class="field__input" type="text" id="lookup-order" name="orderNumber" value="' + escapeHtml(presetOrder) + '" placeholder="Order Number"><label class="field__label" for="lookup-order">Order Number (e.g., PDS-2026-1001)</label></div>',
        '      <div class="field"><input class="field__input" type="email" id="lookup-email" name="email" placeholder="Email Address"><label class="field__label" for="lookup-email">Checkout Email Address</label></div>',
        '      <button type="submit" class="button button--primary button--full-width">Find Order</button>',
        '    </form>',
        '    <div id="account-feedback-box" class="form-feedback hidden" role="status"></div>',
        '    <div id="guest-track-results" style="margin-top:2rem;"></div>',
        '  </div>',
        '</div>'
      ].join('');

      root.querySelectorAll('[data-auth-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeAuthMode = btn.getAttribute('data-auth-mode');
          renderAuthScreen();
        });
      });

      var loginForm = document.getElementById('auth-login-form');
      if (loginForm) {
        loginForm.addEventListener('submit', async function (evt) {
          evt.preventDefault();
          var fd = new FormData(loginForm);
          try {
            state = await store.login(fd.get('identifier'), fd.get('password'));
            activeDashTab = 'profile';
            render();
          } catch (err) {
            showAuthFeedback(err.message || 'Sign in failed.', true);
          }
        });
      }

      var regForm = document.getElementById('auth-register-form');
      if (regForm) {
        regForm.addEventListener('submit', async function (evt) {
          evt.preventDefault();
          var fd = new FormData(regForm);
          try {
            state = await store.register({
              name: fd.get('name'),
              email: fd.get('email'),
              phone: fd.get('phone'),
              password: fd.get('password')
            });
            activeDashTab = 'profile';
            render();
          } catch (err) {
            showAuthFeedback(err.message || 'Registration failed.', true);
          }
        });
      }

      var trackForm = document.getElementById('guest-track-form');
      if (trackForm) {
        var runGuestLookup = async function (ordNum, ordEmail) {
          var mount = document.getElementById('guest-track-results');
          try {
            var orders = await store.lookupOrders(ordNum, ordEmail);
            if (mount) mount.innerHTML = renderOrderCardsHtml(orders);
          } catch (err) {
            showAuthFeedback(err.message || 'Enter an order number or email.', true);
          }
        };
        if (presetOrder) runGuestLookup(presetOrder, '');
        trackForm.addEventListener('submit', function (evt) {
          evt.preventDefault();
          var fd = new FormData(trackForm);
          runGuestLookup(fd.get('orderNumber'), fd.get('email'));
        });
      }
    }

    function renderDashboard() {
      var u = state.user;
      var orders = state.orders || [];
      var wishProds = state.wishlistProducts || [];
      var addrs = u.addresses || [];
      var m = u.measurements || {};
      var initials = (u.name || 'P').split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();

      var panelHtml = '';
      if (activeDashTab === 'profile') {
        panelHtml = [
          '<div class="account-panel__head"><div><h2 class="h2" style="margin:0;">Personal Information</h2><p class="caption" style="margin:0.4rem 0 0;">Member since ' + new Date(u.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) + '</p></div></div>',
          '<form id="profile-update-form" class="studio-form-grid">',
          '  <div class="account-form-2col">',
          '    <div class="field"><input class="field__input" type="text" id="prof-name" name="name" value="' + escapeHtml(u.name) + '" placeholder="Full Name" required><label class="field__label" for="prof-name">Full Name</label></div>',
          '    <div class="field"><input class="field__input" type="tel" id="prof-phone" name="phone" value="' + escapeHtml(u.phone) + '" placeholder="Mobile Number"><label class="field__label" for="prof-phone">Mobile Number</label></div>',
          '  </div>',
          '  <div class="account-form-2col">',
          '    <div class="field"><input class="field__input" type="email" id="prof-email" value="' + escapeHtml(u.email) + '" placeholder="Email Address" disabled><label class="field__label" for="prof-email">Email Address (Primary ID)</label></div>',
          '    <div class="select"><select class="select__select" name="fitPreference" aria-label="Preferred Silhouette Fit">' +
            ['Custom Studio Fit', 'Relaxed Daily Ethnic Fit', 'Structured Festive Tailoring', 'Bridal Trousseau Couture'].map(function (opt) {
              return '<option value="' + opt + '"' + (u.fitPreference === opt ? ' selected' : '') + '>' + opt + '</option>';
            }).join('') +
            '</select><svg aria-hidden="true" focusable="false" class="icon icon-caret" viewBox="0 0 10 6"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.354.646a.5.5 0 00-.708 0L5 4.293 1.354.646a.5.5 0 00-.708.708l4 4a.5.5 0 00.708 0l4-4a.5.5 0 000-.708z" fill="currentColor"></path></svg></div>',
          '  </div>',
          '  <div><button type="submit" class="button button--primary">Save Profile Changes</button></div>',
          '</form>'
        ].join('');
      } else if (activeDashTab === 'addresses') {
        var cards = addrs.length ? addrs.map(function (a) {
          return [
            '<div class="account-address-card' + (a.isDefault ? ' is-default' : '') + '">',
            '  <div>',
            '    <div style="display:flex;justify-content:space-between;align-items:center;gap:0.8rem;margin-bottom:0.8rem;">',
            '      <span class="account-tag-badge">' + escapeHtml(a.label || 'Home') + '</span>',
            (a.isDefault ? '<span class="caption"><strong>Default Delivery</strong></span>' : ''),
            '    </div>',
            '    <p style="margin:0 0 0.4rem;"><strong>' + escapeHtml(a.fullName) + '</strong> · ' + escapeHtml(a.phone) + '</p>',
            '    <p style="margin:0;opacity:0.86;">' + escapeHtml(a.street) + ', ' + escapeHtml(a.city) + ', ' + escapeHtml(a.state) + ' - ' + escapeHtml(a.pincode) + '</p>',
            '  </div>',
            '  <div style="display:flex;flex-wrap:wrap;gap:0.8rem;">',
            (!a.isDefault ? '<button type="button" class="filter-pill" data-default-addr="' + escapeHtml(a.id) + '">Set Default</button>' : ''),
            '    <button type="button" class="filter-pill" data-delete-addr="' + escapeHtml(a.id) + '">Remove</button>',
            '  </div>',
            '</div>'
          ].join('');
        }).join('') : '<p style="margin-bottom:2rem;">No saved delivery addresses yet. Add your Home, Work, or Electronic City Studio pickup address below.</p>';

        panelHtml = [
          '<div class="account-panel__head"><h2 class="h2" style="margin:0;">Manage Saved Addresses</h2><button type="button" class="button button--primary" id="toggle-new-addr-btn">+ Add New Address</button></div>',
          '<form id="new-address-form" class="studio-form-grid hidden" style="margin-bottom:2.8rem;padding:2rem;border:1px solid rgba(184,139,88,0.45);border-radius:10px;">',
          '  <h3 class="h3" style="margin:0;">Add Delivery Address</h3>',
          '  <div class="account-form-2col">',
          '    <div class="select"><select class="select__select" name="label" aria-label="Address Type"><option value="Home">Home</option><option value="Work">Work</option><option value="Studio Pickup">Electronic City Studio Pickup</option></select><svg aria-hidden="true" focusable="false" class="icon icon-caret" viewBox="0 0 10 6"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.354.646a.5.5 0 00-.708 0L5 4.293 1.354.646a.5.5 0 00-.708.708l4 4a.5.5 0 00.708 0l4-4a.5.5 0 000-.708z" fill="currentColor"></path></svg></div>',
          '    <div class="field"><input class="field__input" type="text" id="addr-name" name="fullName" value="' + escapeHtml(u.name) + '" placeholder="Recipient Name" required><label class="field__label" for="addr-name">Recipient Full Name</label></div>',
          '  </div>',
          '  <div class="account-form-2col">',
          '    <div class="field"><input class="field__input" type="tel" id="addr-phone" name="phone" value="' + escapeHtml(u.phone) + '" placeholder="Phone" required><label class="field__label" for="addr-phone">Mobile Number</label></div>',
          '    <div class="field"><input class="field__input" type="text" id="addr-pin" name="pincode" placeholder="Pincode" required><label class="field__label" for="addr-pin">Pincode (e.g., 560100)</label></div>',
          '  </div>',
          '  <div class="field"><input class="field__input" type="text" id="addr-street" name="street" placeholder="House / Flat, Street" required><label class="field__label" for="addr-street">House No., Building, Street / Layout</label></div>',
          '  <div class="account-form-2col">',
          '    <div class="field"><input class="field__input" type="text" id="addr-city" name="city" value="Bangalore" placeholder="City" required><label class="field__label" for="addr-city">City</label></div>',
          '    <div class="field"><input class="field__input" type="text" id="addr-state" name="state" value="Karnataka" placeholder="State" required><label class="field__label" for="addr-state">State</label></div>',
          '  </div>',
          '  <label style="display:inline-flex;align-items:center;gap:0.8rem;cursor:pointer;"><input type="checkbox" name="isDefault" checked><span>Make this my default checkout address</span></label>',
          '  <div><button type="submit" class="button button--primary">Save Address</button></div>',
          '</form>',
          '<div class="account-address-grid">' + cards + '</div>'
        ].join('');
      } else if (activeDashTab === 'orders') {
        panelHtml = [
          '<div class="account-panel__head"><h2 class="h2" style="margin:0;">My Orders &amp; Atelier Tracking</h2><a href="collection.html?category=shop-all" class="button button--secondary">Continue Shopping</a></div>',
          renderOrderCardsHtml(orders)
        ].join('');
      } else if (activeDashTab === 'wishlist') {
        var wishHtml = wishProds.length ? '<div class="wishlist-grid">' + wishProds.map(function (p) {
          var img = catalog.getProductImageUrl(p, 'primary');
          var sz = (p.sizes && p.sizes[0]) || 'M';
          return [
            '<div class="wishlist-card">',
            '  <a href="product.html?handle=' + encodeURIComponent(p.handle) + '"><div class="ratio" style="--ratio-percent: 125%;"><img src="' + img + '" alt="' + escapeHtml(p.title) + '" style="object-fit:cover;width:100%;height:100%;"></div></a>',
            '  <div class="wishlist-card__body">',
            '    <a href="product.html?handle=' + encodeURIComponent(p.handle) + '" style="text-decoration:none;color:inherit;"><strong>' + escapeHtml(p.title) + '</strong></a>',
            '    <span>' + catalog.formatINR(p.price) + '</span>',
            '    <div style="display:flex;gap:0.8rem;margin-top:auto;">',
            (p.available ? '<button type="button" class="button button--primary" style="flex:1;min-height:3.8rem;padding:0 1.2rem;font-size:1.25rem;" data-move-bag="' + escapeHtml(p.handle) + '" data-move-size="' + escapeHtml(sz) + '">Move to Bag</button>' : '<span class="caption">Sold out</span>'),
            '      <button type="button" class="filter-pill" data-wishlist-handle="' + escapeHtml(p.handle) + '">Remove</button>',
            '    </div>',
            '  </div>',
            '</div>'
          ].join('');
        }).join('') + '</div>' : '<div class="form-feedback">Your wishlist is empty. Click the ♡ heart icon on any garment to curate favorites here.</div>';

        panelHtml = [
          '<div class="account-panel__head"><h2 class="h2" style="margin:0;">My Wishlist (' + wishProds.length + ')</h2><a href="collection.html?category=shop-all" class="button button--secondary">Explore Studio Pieces</a></div>',
          wishHtml
        ].join('');
      } else if (activeDashTab === 'measurements') {
        panelHtml = [
          '<div class="account-panel__head"><div><h2 class="h2" style="margin:0;">Bespoke Tailoring Measurements</h2><p class="caption" style="margin:0.4rem 0 0;">Automatically attached to checkout notes for custom-fitted orders.</p></div></div>',
          '<form id="measurements-update-form" class="studio-form-grid">',
          '  <div class="account-form-2col">',
          '    <div class="field"><input class="field__input" type="text" id="m-bust" name="bust" value="' + escapeHtml(m.bust || '') + '" placeholder="36 in"><label class="field__label" for="m-bust">Bust / Chest (in inches)</label></div>',
          '    <div class="field"><input class="field__input" type="text" id="m-waist" name="waist" value="' + escapeHtml(m.waist || '') + '" placeholder="30 in"><label class="field__label" for="m-waist">Waist (in inches)</label></div>',
          '    <div class="field"><input class="field__input" type="text" id="m-hip" name="hip" value="' + escapeHtml(m.hip || '') + '" placeholder="39 in"><label class="field__label" for="m-hip">Hip (in inches)</label></div>',
          '    <div class="field"><input class="field__input" type="text" id="m-len" name="kurtaLength" value="' + escapeHtml(m.kurtaLength || '') + '" placeholder="44 in"><label class="field__label" for="m-len">Kurta / Dress Length (in)</label></div>',
          '  </div>',
          '  <div class="field"><input class="field__input" type="text" id="m-sleeve" name="sleeveLength" value="' + escapeHtml(m.sleeveLength || '') + '" placeholder="17 in (3/4th)"><label class="field__label" for="m-sleeve">Sleeve Length &amp; Preference</label></div>',
          '  <div class="field"><textarea class="field__input text-area" id="m-note" name="tailoringNote" placeholder="Notes">' + escapeHtml(m.tailoringNote || '') + '</textarea><label class="field__label" for="m-note">Tailoring &amp; Lining Preferences</label></div>',
          '  <div><button type="submit" class="button button--primary">Save Measurements</button></div>',
          '</form>'
        ].join('');
      } else {
        panelHtml = [
          '<div class="account-panel__head"><h2 class="h2" style="margin:0;">Track Any Order</h2></div>',
          '<form id="dash-track-form" class="studio-form-grid" style="margin-bottom:2rem;">',
          '  <div class="account-form-2col">',
          '    <div class="field"><input class="field__input" type="text" id="lookup-order" name="orderNumber" value="' + escapeHtml(presetOrder) + '" placeholder="Order Number"><label class="field__label" for="lookup-order">Order Number (e.g., PDS-2026-1001)</label></div>',
          '    <div class="field"><input class="field__input" type="email" id="lookup-email" name="email" placeholder="Email Address"><label class="field__label" for="lookup-email">Email Address</label></div>',
          '  </div>',
          '  <div><button type="submit" class="button button--primary">Find Order</button></div>',
          '</form>',
          '<div id="dash-track-results"></div>'
        ].join('');
      }

      root.innerHTML = [
        '<div class="account-dashboard">',
        '  <aside class="account-sidebar" aria-label="Account Navigation">',
        '    <div class="account-greeting-card">',
        '      <div class="account-avatar" aria-hidden="true">' + initials + '</div>',
        '      <div style="min-width:0;">',
        '        <div class="caption" style="color:#D8C8EC;">Hello,</div>',
        '        <strong style="font-size:1.6rem;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(u.name) + '</strong>',
        '        <span class="caption" style="color:#D8C8EC;opacity:0.85;">' + escapeHtml(u.email) + '</span>',
        '      </div>',
        '    </div>',
        '    <nav class="account-nav">',
        '      <button type="button" class="account-nav__btn' + (activeDashTab === 'profile' ? ' is-active' : '') + '" data-dash-tab="profile"><span>My Profile</span></button>',
        '      <button type="button" class="account-nav__btn' + (activeDashTab === 'addresses' ? ' is-active' : '') + '" data-dash-tab="addresses"><span>Saved Addresses</span><span class="account-nav__count">' + addrs.length + '</span></button>',
        '      <button type="button" class="account-nav__btn' + (activeDashTab === 'orders' ? ' is-active' : '') + '" data-dash-tab="orders"><span>My Orders &amp; Tracking</span><span class="account-nav__count">' + orders.length + '</span></button>',
        '      <button type="button" class="account-nav__btn' + (activeDashTab === 'wishlist' ? ' is-active' : '') + '" data-dash-tab="wishlist"><span>My Wishlist</span><span class="account-nav__count">' + wishProds.length + '</span></button>',
        '      <button type="button" class="account-nav__btn' + (activeDashTab === 'measurements' ? ' is-active' : '') + '" data-dash-tab="measurements"><span>Bespoke Measurements</span></button>',
        '      <button type="button" class="account-nav__btn' + (activeDashTab === 'track' ? ' is-active' : '') + '" data-dash-tab="track"><span>Track Any Order</span></button>',
        '      <button type="button" class="account-nav__btn" id="account-logout-btn" style="color:#a04469;font-weight:700;"><span>Sign Out</span></button>',
        '    </nav>',
        '  </aside>',
        '  <div class="account-panel">',
        '    <div id="account-feedback-box" class="form-feedback hidden" style="margin-top:0;margin-bottom:2rem;" role="status"></div>',
        panelHtml,
        '  </div>',
        '</div>'
      ].join('');

      root.querySelectorAll('[data-dash-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeDashTab = btn.getAttribute('data-dash-tab');
          renderDashboard();
        });
      });

      var logoutBtn = document.getElementById('account-logout-btn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', async function () {
          state = await store.logout();
          activeAuthMode = 'login';
          render();
        });
      }

      var profForm = document.getElementById('profile-update-form');
      if (profForm) {
        profForm.addEventListener('submit', async function (evt) {
          evt.preventDefault();
          var fd = new FormData(profForm);
          state = await store.updateProfile({
            name: fd.get('name'),
            phone: fd.get('phone'),
            fitPreference: fd.get('fitPreference')
          });
          renderDashboard();
          showAuthFeedback('Profile details updated.', false);
        });
      }

      var measForm = document.getElementById('measurements-update-form');
      if (measForm) {
        measForm.addEventListener('submit', async function (evt) {
          evt.preventDefault();
          var fd = new FormData(measForm);
          state = await store.updateProfile({
            measurements: {
              bust: fd.get('bust'),
              waist: fd.get('waist'),
              hip: fd.get('hip'),
              kurtaLength: fd.get('kurtaLength'),
              sleeveLength: fd.get('sleeveLength'),
              tailoringNote: fd.get('tailoringNote')
            }
          });
          renderDashboard();
          showAuthFeedback('Bespoke studio measurements saved and linked to checkout.', false);
        });
      }

      var toggleAddrBtn = document.getElementById('toggle-new-addr-btn');
      var newAddrForm = document.getElementById('new-address-form');
      if (toggleAddrBtn && newAddrForm) {
        toggleAddrBtn.addEventListener('click', function () {
          newAddrForm.classList.toggle('hidden');
        });
        newAddrForm.addEventListener('submit', async function (evt) {
          evt.preventDefault();
          var fd = new FormData(newAddrForm);
          try {
            state = await store.addAddress({
              label: fd.get('label'),
              fullName: fd.get('fullName'),
              phone: fd.get('phone'),
              street: fd.get('street'),
              city: fd.get('city'),
              state: fd.get('state'),
              pincode: fd.get('pincode'),
              isDefault: Boolean(fd.get('isDefault'))
            });
            renderDashboard();
            showAuthFeedback('Address saved to your studio profile.', false);
          } catch (err) {
            showAuthFeedback(err.message || 'Could not save address.', true);
          }
        });
      }

      root.querySelectorAll('[data-default-addr]').forEach(function (b) {
        b.addEventListener('click', async function () {
          state = await store.updateAddress(b.getAttribute('data-default-addr'), { isDefault: true });
          renderDashboard();
          showAuthFeedback('Default delivery address updated.', false);
        });
      });

      root.querySelectorAll('[data-delete-addr]').forEach(function (b) {
        b.addEventListener('click', async function () {
          state = await store.deleteAddress(b.getAttribute('data-delete-addr'));
          renderDashboard();
          showAuthFeedback('Address removed.', false);
        });
      });

      root.querySelectorAll('[data-move-bag]').forEach(function (b) {
        b.addEventListener('click', async function () {
          var payload = await store.addToCart(b.getAttribute('data-move-bag'), b.getAttribute('data-move-size'), 1);
          var notif = document.querySelector('cart-notification');
          if (notif && typeof notif.renderAdded === 'function') notif.renderAdded(payload);
          showAuthFeedback('Added item to your Shopping Bag.', false);
        });
      });

      var dashTrackForm = document.getElementById('dash-track-form');
      if (dashTrackForm) {
        var runDashLookup = async function (ordNum, ordEmail) {
          var mount = document.getElementById('dash-track-results');
          try {
            var resOrders = await store.lookupOrders(ordNum, ordEmail);
            if (mount) mount.innerHTML = renderOrderCardsHtml(resOrders);
          } catch (err) {
            showAuthFeedback(err.message || 'Enter order number or email.', true);
          }
        };
        if (presetOrder) runDashLookup(presetOrder, '');
        dashTrackForm.addEventListener('submit', function (evt) {
          evt.preventDefault();
          var fd = new FormData(dashTrackForm);
          runDashLookup(fd.get('orderNumber'), fd.get('email'));
        });
      }
    }

    function render() {
      if (state && state.authenticated && state.user) renderDashboard();
      else renderAuthScreen();
    }

    root.addEventListener('click', async function (evt) {
      var reorderBtn = evt.target.closest('[data-reorder-order]');
      if (reorderBtn) {
        var ordNo = reorderBtn.getAttribute('data-reorder-order');
        var found = (state.orders || []).find(function (o) { return o.orderNumber === ordNo; });
        if (found && found.items) {
          for (var i = 0; i < found.items.length; i++) {
            await store.addToCart(found.items[i].handle, found.items[i].size, found.items[i].quantity);
          }
          window.location.href = 'cart.html';
        }
      }
    });

    window.__pushpaRefreshAccount = async function () {
      state = await store.getAccount();
      render();
    };

    render();
  }

  document.addEventListener('click', async function (evt) {
    var wishBtn = evt.target.closest('[data-wishlist-handle]');
    if (!wishBtn || !store) return;
    evt.preventDefault();
    evt.stopPropagation();
    var handle = wishBtn.getAttribute('data-wishlist-handle');
    if (!handle) return;
    await store.toggleWishlist(handle);
    if (document.getElementById('account-app-root') && typeof window.__pushpaRefreshAccount === 'function') {
      window.__pushpaRefreshAccount();
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    hydrateHomePage();
    hydrateCollectionPage();
    hydrateProductPage();
    hydrateCartPage();
    hydrateSearchPage();
    hydrateContactPage();
    hydrateAccountPage();
    if (store && typeof store.syncWishlistButtons === 'function') {
      setTimeout(function () { store.syncWishlistButtons(); }, 50);
    }
  });
})();
