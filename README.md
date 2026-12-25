# The Saltman website (saltmandelivery.com)

This repository is the public website only: a few plain HTML pages plus their
pictures, fonts and styles. Every change merged into `main` goes live on
saltmandelivery.com within a couple of minutes.

Ordering, payments, customers, texts and the admin are a separate system at
**order.saltmandelivery.com**. Nothing in this repository can change it.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The home page |
| `products.html`, `service-area.html`, `about.html`, `faq.html`, `contact.html` | The other pages (open as /products, /faq and so on) |
| `assets/css/site.css` | Colors, fonts, spacing |
| `assets/img/` | Pictures (logo, Chad, the cartoon, sticker, truck); product photos in `assets/img/products/` |
| `assets/fonts/` | The fonts, kept here so the site doesn't load them from Google |
| `assets/js/prices.js` | Fills in live prices from the order system. Leave it alone |
| `404.html` | The "page not found" page, with links to the main pages. Order-system addresses are sent on by `vercel.json` |
| `salt-tips.html` and the four article pages (`what-salt-for-water-softener.html` and so on) | The Salt Tips articles |
| `sitemap.xml`, `robots.txt` | Tell Google which pages exist. Add every new page to `sitemap.xml` |
| `vercel.json` | Settings for hosting on Vercel: clean addresses (/faq) and redirects of order-system paths. Leave it alone |

## Rules (for people and for AI tools like Grok)

1. **Never type prices, delivery fees or the bag minimum into the page by hand.**
   They come from the order system so they always match checkout. Put them in
   these markers and `prices.js` fills them in:
   - Delivery fee range: `<span data-saltman="fee-range">$10–$30</span>`
   - Minimum bags: `<span data-saltman="min-bags">10</span>`
   - A product card: `<article class="prod" data-product="The Saltman Solar Salt">`
     with `<span class="price" data-saltman="price">…</span>` and
     `<span class="tier" data-saltman="volume-price">…</span>` inside it.
     The name must match the product name in the order system's
     Admin > Products exactly.
   The numbers written inside the markers are just a fallback.
   On the Products page (`<main data-saltman-schema="products">`), `prices.js` also
   adds the product and price details Google reads, from the same live list.
2. **Keep the Terms & Conditions and Privacy Policy links in the footer.**
   The phone carriers check for them because we send texts.
3. **Order buttons go to `https://order.saltmandelivery.com/`.** The zip code
   box sends to `https://order.saltmandelivery.com/order?zip=12345`.
4. **Keep `assets/js/prices.js` as it is.**
8. **Every page keeps its `<link rel="canonical">` and `og:` tags in the head.**
   A new page gets its own (copy them from an article page and change the address,
   title and description) and a line in `sitemap.xml`.
5. Links between pages are written without a leading slash (`href='faq'`,
   `href='./'` for home) so they work on the GitHub preview address too.
6. Add new pictures to `assets/img/`, under about 300 KB each (resize big
   photos first).
7. It's plain HTML and CSS. No build step, frameworks or plugins.

## Price list

`https://order.saltmandelivery.com/api/public/prices` returns the live list as
JSON: `minBags`, `deliveryFeeCents` (`low`, `high`), `deliveryFeeTiers`, and
`products` (`name`, `description`, `imageUrl`, `priceCents`, `volumePrices`,
`softenerSalt`).

## Undoing a change

On GitHub, open the commit that broke things and click **Revert**, or ask for
help. The previous version goes back up in a couple of minutes.
