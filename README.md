# Luxe Perfume — Deliverable 2 Server-Side Web Application

Luxe Perfume is a complete MERN-style web application developed by incrementally improving the Deliverable 1 perfume-shop concept. The client is rebuilt in React and communicates with a Node.js/Express API. MongoDB stores customers, sessions, fragrance families, products, carts, orders, reviews, enquiries, newsletter subscribers and promotions.

The project is designed to demonstrate the Deliverable 2 requirements: rational database design and relationships, flawless data population, working server-side create/read/update/delete operations, login/logout and cart session management, inventory updates caused by customer purchases, responsive design, deployment readiness, a database JSON export and clear installation instructions.

## Core functionality

### Customer experience

- Database-driven shop with search, fragrance-family filtering, intensity and price filters, stock filtering, sorting and pagination.
- Product detail pages with concentration, size, gender profile, notes, live price, current stock and related products.
- Server-side fragrance recommendation engine using family, intensity, occasion, season, budget and customer rating.
- Guest basket stored in the Express session.
- Persistent MongoDB basket for authenticated customers.
- Guest-basket merge after login or registration.
- Account registration with validated input and salted `scrypt` password hashes.
- Login, logout and current-session restoration.
- Protected checkout and account routes.
- Server-validated promotion codes and delivery calculation.
- Stock-aware checkout that creates an order, reduces product quantities and clears the basket.
- MongoDB transactions on replica-set deployments, with a compensated atomic-update fallback for standalone local MongoDB.
- Customer order history and order details.
- Eligible order cancellation with automatic stock restoration.
- Moderated customer reviews with verified-purchase detection.
- Contact enquiries and newsletter subscriptions saved to MongoDB.
- Responsive customer pages, mobile navigation, accessible labels, focus states, empty states, loading states and error states.

### Administrator experience

- Protected role-based administrator area.
- Aggregated revenue, average order, customer, product, order, review, message and subscriber metrics.
- Best-selling product analytics.
- Orders grouped by status.
- Inventory quantity and value grouped by fragrance family.
- Low-stock action list.
- Product create, read, update and archive operations.
- Manual stock adjustments protected against negative inventory.
- Order-status management and stock restoration on cancellation.
- Review approval, rejection and deletion.
- Contact-message workflow management.
- Newsletter subscriber listing.

## Technology stack

- **Client:** React 18, React Router, Vite, responsive CSS
- **Server:** Node.js 20+, Express
- **Database:** MongoDB with Mongoose
- **Session management:** `express-session` with `connect-mongo`
- **Security and operations:** Helmet, CORS, rate limiting, compression, environment variables, password hashing
- **Testing:** Node's built-in test runner and a custom source/data validation script

## Project structure

```text
Luxe_Perfume_D2/
├── README.md
├── client/
│   ├── public/images/          # Original D1 visual assets
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── pages/admin/
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/            # Domain-specific model/service/controller/routes
│   │   ├── seed/
│   │   └── shared/
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── database/                   # Importable JSON database data
├── docs/                       # Design, API, evidence, deployment and testing documents
├── scripts/validate-project.js
├── render.yaml
└── Procfile
```

## Prerequisites

- Node.js 20 or later
- npm 10 or later
- MongoDB Atlas, or a local MongoDB server
- A modern browser

## Local installation

### 1. Extract the submission

Extract the ZIP into a normal writable folder. Do not run the application from inside the ZIP archive.

### 2. Install server packages

```bash
cd server
npm install
```

### 3. Configure the server

Copy `server/.env.example` to `server/.env` and edit the values:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/luxe_perfume_d2
SESSION_SECRET=replace-with-a-long-random-secret
CLIENT_ORIGIN=http://localhost:5173
TRUST_PROXY=0
```

For MongoDB Atlas, replace `MONGODB_URI` with the Atlas connection string. Never commit or submit the real `.env` file.

### 4. Import the supplied database data

From the `server` folder:

```bash
npm run seed
```

The seed script clears only the Luxe Perfume collections and imports every JSON file in the root `database` folder in dependency-safe order.

### 5. Install and configure the React client

```bash
cd ../client
npm install
```

Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 6. Start both applications

Open two terminals.

Terminal 1:

```bash
cd server
npm run dev
```

Terminal 2:

```bash
cd client
npm run dev
```

Open `http://localhost:5173`.

## Demonstration accounts

These accounts are created by `npm run seed`.

| Role | Email | Password |
|---|---|---|
| Administrator | `admin@luxeperfume.test` | `Admin@123` |
| Customer | `customer@luxeperfume.test` | `Customer@123` |

Additional seeded customer records also use `Customer@123` for controlled testing.

## Recommended marking demonstration

1. Open the shop and show that products, families, prices, ratings and stock are loaded from the API.
2. Search, filter, sort and paginate the catalogue.
3. Add products as a guest and show the server session basket.
4. Login and show that the guest basket merges into the database cart.
5. Apply `WELCOME10`, complete checkout and record the order number.
6. In the admin product list, show that purchased product stock decreased.
7. Cancel an eligible order and show that stock is restored.
8. Create and update a product as administrator.
9. Submit a customer review, then approve it in the admin area.
10. Submit a contact enquiry and change its admin workflow status.
11. Display the analytics dashboard and explain its aggregation queries.
12. Resize every page at mobile, tablet and desktop widths.

## Promotion codes

- `WELCOME10` — 10% discount, maximum £20, minimum basket £40
- `LUXEGIFT` — £12 off eligible gift-set baskets over £100
- `FREESHIP` — free standard delivery on baskets over £50

The server always validates dates, active status and minimum subtotal. The UI does not decide whether a code is valid.

## Database import without the seed script

Each file is a JSON array and may also be imported with `mongoimport`:

```bash
mongoimport --uri="mongodb://127.0.0.1:27017/luxe_perfume_d2" \
  --collection=products \
  --file=../database/products.json \
  --jsonArray
```

Import collections in this order: users, fragrancefamilies, products, carts, orders, reviews, contactmessages, newslettersubscribers, promotions.

## Tests and validation

Run pure unit tests:

```bash
cd server
npm test
```

Run the complete source/data validator from the project root:

```bash
node scripts/validate-project.js
```

After installing dependencies, also run:

```bash
cd client
npm run build
```

The manual runtime checklist is in `docs/TESTING_CHECKLIST.md`.

## Deployment

`render.yaml` defines separate API and static-client services. Full instructions are provided in `docs/DEPLOYMENT.md`.

Before submission, add the final deployed values here:

- Live client URL: `ADD_AFTER_DEPLOYMENT`
- Live API health URL: `ADD_AFTER_DEPLOYMENT/api/health`

The included placeholders are intentional because no private hosting account or MongoDB credential is stored in the submission.

## Database design justification and assumptions

Detailed justification, relationships, constraints, indexes, transaction logic and assumptions are documented in `docs/DATABASE_DESIGN.md`. A visual ERD is included as `docs/database-erd.svg`.

Main assumptions include:

- One customer has one active cart but may have many orders and reviews.
- A product belongs to one primary fragrance family.
- Order items copy product name, SKU, image and unit price so historical orders remain correct after catalogue edits.
- A cart line cannot exceed available stock or 20 units.
- Product stock cannot become negative.
- Checkout requires an authenticated active customer session.
- Payment is a coursework demonstration and no real card data is collected.
- Archived products remain referenced by historical orders.
- Cancelled order inventory is restored only once using `stockRestored`.

## Submission contents

The final submission should remain a **single ZIP file** containing:

- Complete client source
- Complete server source
- Database JSON files
- README
- Design and testing documentation
- Deployment configuration
- Original local images and image credits

Do not add `node_modules`, real `.env` files, database passwords, session secrets or personal credentials.

## Important final checks

- Test a clean extraction rather than relying on existing local dependencies.
- Verify every command in this README.
- Confirm both demo accounts work.
- Confirm browser console and server terminal have no errors.
- Confirm checkout reduces stock and cancellation restores stock.
- Confirm every page works at 320px, 375px, 768px, 1024px and desktop widths.
- Confirm the deployed client can send credentialed API requests.
- Update the deployment URLs before submission.
- Upload before the Moodle deadline and confirm the uploaded ZIP opens successfully.
