# Mudit Surgicals

Online shop for Mudit Surgicals, Kota. It lists 194 Tynor orthopaedic products with their MRP and Tynor's size chart. Customers pick what they need, fill in their address and send the order on WhatsApp. They pay by cash or UPI when it arrives.

**Live shop:** https://gloww.in

Vercel publishes the shop from this repo's `main` branch. Every push to `main` is live on gloww.in within a minute or two.

A copy also runs at https://claude.ai/artifact/6oQ7hoNpRnMTV8Nut7z9df. It doesn't follow `main`: it changes only when it is republished from Claude.

It is plain HTML, CSS and JavaScript. There is no build step, server or database. To run it, open `index.html` in a browser.

## Files

| File | What it holds |
| --- | --- |
| `settings.js` | Phone, WhatsApp number, same-day cut-off, delivery charge, areas, shop address, licence, GSTIN |
| `products.js` | Every product, price and size, the shelves, and the size chart |
| `app.js` | Browsing, search, the order list and the WhatsApp message |
| `styles.css` | How it looks |
| `img/` | Product photos, named after the product id |
| `qr/` | The QR code that opens the shop |
| `tools/check.mjs` | Finds missing photos, prices and sizes before you upload |

## How an order arrives

The order button opens WhatsApp with this typed out, and the customer presses Send:

```
*New order MS-3112-289*

1. *Knee cap with patellar ring* (D-07)
Size L, 1 x ₹854 = ₹854

*Total ₹854*, to pay at the door
Delivery today, Thu 31 Dec

*Deliver to*
Ramesh Gupta
+91 98290 12345
H-12, near Jawahar Park, Talwandi, Kota
```

The page can't see whether the customer pressed Send, so it asks them. Nothing is stored on a server. The unsent order list stays in the customer's own browser.

## Change something

- **Price, name or size:** edit that product's line in `products.js`.
- **Phone, WhatsApp number or cut-off time:** edit `settings.js`.
- **Licence, GSTIN and shop address:** fill them in `settings.js` and they appear in the footer.
- **New product:** add a line to `products.js` and a photo at `img/<id>.webp` (5:6 portrait, about 520 px wide).

Then run the check, and push to `main` to put the change live:

```
node tools/check.mjs
```

## Hosting

The shop is on Vercel, connected to this GitHub repo, with gloww.in as its domain. There is no build command: Vercel serves the files as they are. To change the domain or see past deploys, open the project in Vercel.

Don't use GitHub Pages. [Its rules](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) don't allow online shops.

## QR code

`qr/shop-qr.png` and `qr/shop-qr.svg` open https://gloww.in. The earlier code, from before 31 Dec 2026, opens the claude.ai copy instead, so replace any printed copies of it when you can.

A printed code can't be changed, so make a new one if the address ever changes:

```
npx qrcode -e Q -w 1200 -o qr/shop-qr.png "https://gloww.in"
npx qrcode -e Q -t svg -o qr/shop-qr.svg "https://gloww.in"
```

Add `#knee` to the address to open a shelf, or `#d07` to open one product. The names are the `id` values in `products.js`.

## Names and photos

Tynor's name and product photos belong to Tynor Orthotics Pvt. Ltd. and are shown here to sell its products. They are not free to reuse.
