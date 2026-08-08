# API Documentation

Base URL locally: `http://localhost:5000/api`

All responses are JSON. Browser requests use `credentials: include` so the session cookie is sent to the API.

## Health

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Confirms the API is running |

## Authentication

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Creates a customer, starts a session and merges guest basket |
| POST | `/auth/login` | Public | Verifies password, starts a session and merges guest basket |
| POST | `/auth/logout` | Session | Destroys the session and clears cookie |
| GET | `/auth/me` | Public | Returns current safe user or `null` |

Example registration body:

```json
{
  "firstName": "Alex",
  "lastName": "Morgan",
  "email": "alex@example.test",
  "phone": "+44 7700 900444",
  "password": "Example1"
}
```

## Catalogue

| Method | Route | Purpose |
|---|---|---|
| GET | `/catalog/families` | Lists active fragrance families |
| GET | `/catalog/products` | Search, filter, sort and paginate products |
| GET | `/catalog/products/:slugOrId` | Product detail and related products |

Supported product query parameters: `q`, `family`, `featured`, `inStock`, `gender`, `intensity`, `minPrice`, `maxPrice`, `sort`, `page`, `limit`.

## Cart

| Method | Route | Purpose |
|---|---|---|
| GET | `/cart` | Returns guest-session or authenticated database cart |
| GET | `/cart?promotionCode=CODE` | Recalculates basket using a valid promotion |
| POST | `/cart/items` | Adds a product and quantity |
| PATCH | `/cart/items/:productId` | Sets line quantity |
| DELETE | `/cart/items/:productId` | Removes a line |
| DELETE | `/cart` | Clears the basket |

Example add body:

```json
{ "productId": "66f00000000000000000000e", "quantity": 2 }
```

## Orders

All order routes require authentication.

| Method | Route | Purpose |
|---|---|---|
| POST | `/orders/checkout` | Validates basket and stock, creates order and reduces inventory |
| GET | `/orders` | Lists current user's orders |
| GET | `/orders/:id` | Reads one order owned by current user |
| POST | `/orders/:id/cancel` | Cancels eligible order and restores stock |

## Engagement

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/engagement/reviews` | Public | Lists approved reviews |
| POST | `/engagement/reviews` | Authenticated | Creates pending review |
| POST | `/engagement/contact` | Public | Saves contact enquiry |
| POST | `/engagement/newsletter` | Public | Creates/reactivates subscriber |
| GET | `/engagement/promotions` | Public | Lists currently active promotions |

## Recommendations

| Method | Route | Purpose |
|---|---|---|
| POST | `/recommendations` | Scores in-stock products against submitted preferences |

Example body:

```json
{
  "family": "woody",
  "intensity": "Bold",
  "occasion": "evening",
  "season": "winter",
  "budget": 90
}
```

## Administrator

All routes below require an authenticated administrator session.

| Method | Route | Purpose |
|---|---|---|
| GET | `/admin/dashboard` | Aggregated analytics and low-stock data |
| GET | `/admin/products` | Lists all active and archived products |
| GET | `/admin/products/:id` | Reads one product |
| POST | `/admin/products` | Creates product |
| PUT | `/admin/products/:id` | Updates complete product record |
| DELETE | `/admin/products/:id` | Archives product |
| PATCH | `/admin/products/:id/stock` | Adjusts stock by positive or negative whole number |
| GET | `/admin/orders` | Lists orders, optionally by status |
| PATCH | `/admin/orders/:id/status` | Changes fulfilment status; cancellation restores stock |
| GET | `/admin/reviews` | Lists reviews, optionally by moderation status |
| PATCH | `/admin/reviews/:id` | Approves, rejects or returns review to pending |
| DELETE | `/admin/reviews/:id` | Deletes review |
| GET | `/admin/messages` | Lists contact messages |
| PATCH | `/admin/messages/:id` | Changes support workflow status |
| GET | `/admin/subscribers` | Lists newsletter subscribers |

## HTTP status conventions

- `200` successful read or update
- `201` successful creation
- `400` invalid or missing input
- `401` authentication required or invalid credentials
- `403` administrator role required
- `404` record or route not found
- `409` duplicate data, stock conflict or invalid state transition
- `500` unexpected server failure
