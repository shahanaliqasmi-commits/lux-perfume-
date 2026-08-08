# Database Design, Relationships, Justification and Assumptions

## 1. Design objective

The database supports a perfume retail application in which catalogue data is read into React pages and customer actions create lasting changes. The design separates independent business concepts, uses references where records have their own lifecycle, embeds immutable snapshots where historical accuracy is required, and applies constraints to prevent invalid data.

## 2. Collections

### `users`

Stores customer and administrator accounts.

Important fields: `_id`, `firstName`, `lastName`, `email`, `passwordHash`, `role`, `active`, `phone`, timestamps.

Constraints and indexes:

- Unique indexed lowercase email.
- Role enumeration: `customer` or `admin`.
- Password hash is excluded from normal queries.
- Active flag allows account disabling without destroying related orders.

### `fragrancefamilies`

Stores reusable category records such as Floral, Fresh, Woody, Oriental, Musk and Gift Sets.

Relationships:

- One fragrance family has many products.
- Each product references one primary family.

This is a separate collection instead of repeating family descriptions and images in every product.

### `products`

Stores the perfume catalogue and inventory.

Important fields include SKU, slug, family reference, brand, concentration, size, gender profile, price, optional comparison price, stock, stock threshold, image, notes, intensity, occasions, seasons, descriptions, rating summary and active/featured flags.

Constraints and optimisation:

- Unique indexed SKU and slug.
- Price and stock cannot be negative.
- Family is a required `ObjectId` reference.
- Compound indexes support active-family-price filters.
- A text index supports product, brand, description and note searches.
- Archiving is preferred to deletion so order history is never broken.

### `carts`

Stores one persistent active cart per authenticated customer.

Relationships:

- One user has zero or one database cart.
- One cart contains many product references.

A unique index on `user` enforces the one-active-cart assumption. Guest cart lines are held in the Express session and merged into this collection after authentication.

### `orders`

Stores completed checkout records.

Relationships:

- One user has many orders.
- One order contains many product references.

Order lines also embed SKU, name, image, unit price, quantity and line total. This deliberate duplication preserves the commercial snapshot even if a product is renamed, repriced or archived later.

`stockRestored` prevents inventory from being added back more than once when an order is cancelled.

### `reviews`

Stores customer ratings and comments.

Relationships:

- One user may review many products.
- One product may receive many reviews.
- The pair `(user, product)` is unique, limiting each customer to one review per product.

Reviews use pending/approved/rejected moderation. The server checks order history to set `verifiedPurchase`.

### `contactmessages`

Stores validated enquiries with a new/in-progress/resolved workflow. A database record provides evidence that website form submission changes server-side data.

### `newslettersubscribers`

Stores unique lower-case email addresses, active status and acquisition source. Repeated subscription reactivates the same record rather than creating duplicates.

### `promotions`

Stores date-limited promotion rules. The server checks code, active status, start date, end date and minimum subtotal. Product-specific eligible IDs are available for gift promotions.

### `sessions`

Created and managed automatically by `connect-mongo`. Sessions hold authentication identifiers, roles and guest basket data. They expire after seven days.

## 3. Relationship summary

```text
User 1 ───── 0..1 Cart
User 1 ───── 0..* Order
User 1 ───── 0..* Review
FragranceFamily 1 ───── 0..* Product
Product 1 ───── 0..* CartItem
Product 1 ───── 0..* OrderItem
Product 1 ───── 0..* Review
Promotion 0..* ───── 0..* Product (eligible product IDs)
```

## 4. Checkout integrity

Checkout performs these server-side steps:

1. Require an authenticated session.
2. Load the user's cart from MongoDB.
3. Re-read all active product records.
4. Confirm every requested quantity is still available.
5. Recalculate line totals from current database prices.
6. Validate the promotion against dates and basket subtotal.
7. Calculate discount, delivery and final total.
8. Atomically decrement each product using a `stock >= quantity` condition.
9. Create the order snapshot.
10. Clear the cart.

On MongoDB Atlas or a replica set, these operations run inside a transaction. On a standalone local MongoDB instance, the code uses conditional atomic updates and compensating stock restoration if order creation fails.

## 5. Cancellation integrity

Customer cancellation is allowed only for processing or packed orders. Administrator cancellation is also supported. Each order stores `stockRestored`; therefore a repeated cancellation request cannot increase stock twice.

## 6. Query and analytics optimisation

- Text search index on catalogue fields.
- Indexes on product family, active status, price and stock.
- Unique email, SKU, slug, cart-user and review-user-product indexes.
- Pagination prevents the shop from reading every product at once.
- Lean read queries avoid unnecessary Mongoose document overhead.
- Field projections are used for low-stock and user session queries.
- Aggregation pipelines calculate revenue, average order, best sellers, status counts and family inventory.
- Historical order values are precomputed to avoid recalculating old totals from changed product prices.

## 7. Assumptions

1. One product has one primary fragrance family.
2. One authenticated customer has one active cart.
3. A customer may place any number of orders.
4. A cart line is limited to 20 units and cannot exceed live stock.
5. Product stock cannot be negative.
6. Checkout requires a logged-in active user.
7. Real payment processing is outside the coursework scope; card input is not collected.
8. Standard delivery is £4.99 and becomes free at £75 unless a valid free-delivery promotion applies.
9. Orders preserve product details as an immutable purchase snapshot.
10. Archived products remain available to historical order references.
11. Reviews require authentication and are not public until approved.
12. A verified review means the customer has a dispatched or delivered order containing the product.
13. Cancelled order stock is restored once only.
14. Demo usernames and passwords are for lecturer testing and contain no personal credentials.
