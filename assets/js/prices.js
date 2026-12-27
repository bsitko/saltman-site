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
 *     <table data-saltman="tiers"><tbody>…</tbody></table>  every bag-count price (hidden if none)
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

  // Product and price details for Google (schema.org), built from the same
  // live price list so they never go out of date. Only on pages whose <main>
  // has data-saltman-schema="products" (the Products page, every product as a
  // list) or "product" (a product's own page, only the products shown on it).
  // Brands we can read off the product names; others are left out.
  var BRANDS = [
    ["diamond crystal", "Diamond Crystal"],
    ["pro products", "Pro Products"],
    ["the saltman", "The Saltman"]
  ];
  function brandOf(name) {
    var n = name.toLowerCase();
    for (var i = 0; i < BRANDS.length; i++) {
      if (n.indexOf(BRANDS[i][0]) === 0) return { "@type": "Brand", name: BRANDS[i][1] };
    }
    return undefined;
  }

  function cardFor(name) {
    return document.querySelector('[data-product="' + name.replace(/"/g, '\\"') + '"]');
  }

  function addProductSchema(data, single) {
    // Delivery is charged once per order (by bag count plus the zip code's
    // fee), so the most honest per-product figure is "up to" the highest fee.
    var fee = data.deliveryFeeCents;
    var shipping = {
      "@type": "OfferShippingDetails",
      shippingRate: { "@type": "MonetaryAmount", maxValue: fee ? (fee.high / 100).toFixed(2) : "0.00", currency: "USD" },
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "US", addressRegion: "MD" }
    };
    var canon = document.querySelector("link[rel=canonical]");
    var page = canon ? canon.href : location.origin + location.pathname;
    var metaDesc = document.querySelector('meta[name="description"]');
    var shown = data.products.filter(function (p) { return !single || cardFor(p.name); });
    var products = shown.map(function (p) {
      var card = cardFor(p.name);
      var desc = single ? metaDesc : card && card.querySelector(".desc");
      var link = !single && card && card.querySelector("a[href]");
      var descText = desc && (desc.content || desc.textContent || "").trim();
      var product = {
        "@type": "Product",
        name: p.name,
        brand: brandOf(p.name),
        image: p.imageUrl || undefined,
        description: descText || p.description || undefined,
        offers: {
          "@type": "Offer",
          price: (p.priceCents / 100).toFixed(2),
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: link ? link.href : page,
          shippingDetails: shipping,
          seller: { "@id": "https://saltmandelivery.com/#business" }
        }
      };
      return product;
    });
    if (!products.length) return;
    var script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(single ? {
      "@context": "https://schema.org",
      "@graph": products
    } : {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Salt and supplies delivered by The Saltman",
      itemListElement: products.map(function (product, i) {
        return { "@type": "ListItem", position: i + 1, item: product };
      })
    });
    document.head.appendChild(script);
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
        each(card, '[data-saltman="tiers"]', function (table) {
          var body = table.tBodies[0] || table.appendChild(document.createElement("tbody"));
          var steps = [{ minBags: 1, priceCents: p.priceCents }].concat(p.volumePrices);
          body.textContent = "";
          steps.forEach(function (s, i) {
            var next = steps[i + 1];
            var tr = body.insertRow();
            var th = document.createElement("th");
            th.textContent = next ? s.minBags + "\u2013" + (next.minBags - 1) + " bags" : s.minBags + "+ bags";
            tr.appendChild(th);
            tr.insertCell().textContent = dollars(s.priceCents);
          });
          table.hidden = p.volumePrices.length === 0;
        });
      });

      if (document.querySelector("[data-saltman-schema=products]")) addProductSchema(data, false);
      else if (document.querySelector("[data-saltman-schema=product]")) addProductSchema(data, true);
    })
    .catch(function (err) {
      if (window.console) console.warn("Saltman prices not updated:", err);
    });
})();
