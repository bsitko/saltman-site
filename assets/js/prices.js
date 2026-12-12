/*
 * Live prices from the order system.
 *
 * Fills in anything marked with data-saltman="..." using the order system's
 * price list, so the website always matches checkout. The numbers written in
 * the HTML are only a fallback in case the price list can't be reached.
 *
 *   <span data-saltman="fee-range">$10–$30</span>    delivery fee range
 *   <span data-saltman="min-bags">10</span>          minimum bags per order
 *   <article data-product="Exact Product Name">     a product card; inside it:
 *     <span data-saltman="price">… <small>per bag</small></span>  "$10.78 per bag" (keeps the unit)
 *     <span data-saltman="volume-price">…</span>    "$9.95 at 20+ bags" (hidden if none)
 *
 * Product names must match the order system exactly (Admin > Products).
 */
(function () {
  var FEED = "https://order.saltmandelivery.com/api/public/prices";

  function money(cents) {
    var s = "$" + (cents / 100).toFixed(2);
    return s.replace(/\.00$/, "");
  }
  function dollars(cents) {
    return "$" + (cents / 100).toFixed(2);
  }
  function each(root, sel, fn) {
    Array.prototype.forEach.call(root.querySelectorAll(sel), fn);
  }

  fetch(FEED)
    .then(function (r) {
      if (!r.ok) throw new Error("price list " + r.status);
      return r.json();
    })
    .then(function (data) {
      var fee = data.deliveryFeeCents;
      if (fee) {
        var range = fee.low === fee.high ? money(fee.low) : money(fee.low) + "–" + money(fee.high);
        each(document, '[data-saltman="fee-range"]', function (el) { el.textContent = range; });
      }
      each(document, '[data-saltman="min-bags"]', function (el) { el.textContent = String(data.minBags); });

      var byName = {};
      data.products.forEach(function (p) { byName[p.name.trim().toLowerCase()] = p; });
      each(document, "[data-product]", function (card) {
        var p = byName[card.getAttribute("data-product").trim().toLowerCase()];
        if (!p) return;
        each(card, '[data-saltman="price"]', function (el) {
          // Keep the unit written in the page ("per bag", "each").
          var unit = el.querySelector("small");
          el.textContent = dollars(p.priceCents) + " ";
          var small = document.createElement("small");
          small.textContent = unit ? unit.textContent : "per bag";
          el.appendChild(small);
        });
        var best = p.volumePrices[p.volumePrices.length - 1];
        each(card, '[data-saltman="volume-price"]', function (el) {
          if (best) {
            el.textContent = dollars(best.priceCents) + " at " + best.minBags + "+ bags";
            el.hidden = false;
          } else {
            el.hidden = true;
          }
        });
      });
    })
    .catch(function (err) {
      if (window.console) console.warn("Saltman prices not updated:", err);
    });
})();
