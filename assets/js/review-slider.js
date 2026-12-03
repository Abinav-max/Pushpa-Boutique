/* ==========================================================================
   PUSHPA — The Design Studio | Vanilla JS 5-Second Review Carousel
   Replaces the reference jQuery snippet with identical 5000ms cycling & opacity.
   ========================================================================== */

(function () {
  'use strict';

  function initReviewSlider() {
    var container = document.querySelector('.review-slider');
    if (!container || !window.PUSHPA_CATALOG) return;

    var reviews = window.PUSHPA_CATALOG.reviews || [];
    if (!reviews.length) return;

    container.innerHTML = reviews
      .map(function (rev, idx) {
        var activeClass = idx === 0 ? ' active' : '';
        return (
          '<div class="review' + activeClass + '">' +
          '<p>' + rev.quote + '</p>' +
          '<p><strong>- ' + rev.author + '</strong></p>' +
          '</div>'
        );
      })
      .join('');

    var items = container.querySelectorAll('.review');
    var current = 0;

    function showReview(index) {
      items.forEach(function (el, i) {
        if (i === index) el.classList.add('active');
        else el.classList.remove('active');
      });
    }

    setInterval(function () {
      current = (current + 1) % items.length;
      showReview(current);
    }, 5000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReviewSlider);
  } else {
    initReviewSlider();
  }
})();
