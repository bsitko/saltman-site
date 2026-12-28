/* 2026 price offer: shows elements marked data-promo-until until that moment, then removes them.
   They start hidden, so visitors without JavaScript or after the deadline never see them. */
(function () {
  var now = Date.now();
  document.querySelectorAll('[data-promo-until]').forEach(function (el) {
    var end = Date.parse(el.getAttribute('data-promo-until'));
    if (now < end) el.hidden = false;
    else el.parentNode.removeChild(el);
  });
})();
