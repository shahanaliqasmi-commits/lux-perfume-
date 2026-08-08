# Supplied MongoDB data

This folder contains JSON arrays for all application collections:

| File | Collection | Purpose |
|---|---|---|
| `users.json` | `users` | Administrator and customer accounts with salted scrypt password hashes |
| `fragrancefamilies.json` | `fragrancefamilies` | Six perfume families |
| `products.json` | `products` | Sixteen detailed perfume and gift-set records |
| `carts.json` | `carts` | Persistent customer baskets |
| `orders.json` | `orders` | Historical and active orders |
| `reviews.json` | `reviews` | Approved and pending reviews |
| `contactmessages.json` | `contactmessages` | Customer enquiry workflow records |
| `newslettersubscribers.json` | `newslettersubscribers` | Unique mailing-list records |
| `promotions.json` | `promotions` | Date-limited checkout rules |

Use `npm run seed` inside `server` to import them in dependency-safe order. ObjectIds are deliberately stable so all references remain valid after import.
