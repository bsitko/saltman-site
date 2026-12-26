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

## How to change the website (no programmer needed)

Everything here is done on github.com in a web browser. Nothing in this
repository can touch ordering, payments, texts or the admin.

1. Sign in to GitHub and open **https://github.com/bsitko/saltman-site**.
2. **To change a page:** click the file (for example `service-area.html`), then
   the pencil icon (Edit). Change the text, or select all and paste the new
   version from Grok.
   **To add a page or pictures:** click **Add file** > **Create new file**
   (or **Upload files** for pictures).
3. Click **Commit changes...**. Pick **Create a new branch for this commit and
   start a pull request**, then **Propose changes**, then **Create pull request**.
4. Wait a minute or two. A comment from **vercel** appears on the pull request
   with a **Preview** link. That is the whole site with your change, on a private
   address. Check it on a phone and a computer. The live site has not changed.
5. More changes? On the pull request, click **Files changed**, then the three dots
   on a file > **Edit file**, and commit to the same branch. The Preview updates.
6. Happy with it? Click **Merge pull request** > **Confirm merge**. It is live on
   saltmandelivery.com in about two minutes.
7. Something wrong after merging? Open the merged pull request and click
   **Revert**, then merge that. The old version goes back up.

Small fixes (a typo) can be committed straight to `main` in step 3. That skips
the preview and goes live right away.

## Instructions to paste into Grok (or any AI) before asking for changes

> You are editing the website for The Saltman in the GitHub repository
> bsitko/saltman-site. It is plain HTML and CSS with no build step. Keep the
> existing look, header, footer and `assets/css/site.css` classes. Return the
> complete file, not a fragment. Never type prices, delivery fees or the bag
> minimum by hand: keep the `data-saltman` markers. Keep `assets/js/prices.js`,
> `vercel.json`, the Terms & Conditions and Privacy Policy footer links, and the
> `<link rel="canonical">` and `og:` tags. Order buttons go to
> https://order.saltmandelivery.com/ . Links between pages have no leading slash
> (`href='faq'`). A new page needs its own canonical and og: tags, a line in
> `sitemap.xml`, and the same header and footer as the other pages. Pictures go in
> `assets/img/` and should be under 300 KB. If you change `assets/css/site.css`,
> change the `?v=` number after `site.css` on every page to today's date.

## ZIP codes and towns

The service area page lists the ZIP codes the order system accepts (Settings >
Zip codes in the order system). When Chad adds or removes a ZIP code
there, update the list on `service-area.html` to match. Use the town name the
Post Office uses for that ZIP.

## Undoing a change

On GitHub, open the commit that broke things and click **Revert**, or ask for
help. The previous version goes back up in a couple of minutes.
