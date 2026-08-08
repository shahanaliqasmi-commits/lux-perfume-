# Complete Runtime Testing Checklist

Use a fresh extraction and tick every item before submission.

## A. Clean installation

- [ ] ZIP extracts without errors.
- [ ] No `node_modules` folders are required from another computer.
- [ ] `npm install` completes in `server`.
- [ ] `npm install` completes in `client`.
- [ ] Server `.env` is created from `.env.example`.
- [ ] Client `.env` is created from `.env.example`.
- [ ] `npm run seed` imports all nine data files.
- [ ] `npm test` passes.
- [ ] `node scripts/validate-project.js` passes.
- [ ] `npm run build` in `client` completes without errors.

## B. Public catalogue reads

- [ ] Home displays four featured database products.
- [ ] Home displays fragrance-family records.
- [ ] Shop displays sixteen seeded products across pages.
- [ ] Text search finds names, brands and notes.
- [ ] Family filter changes results.
- [ ] Intensity filter changes results.
- [ ] Maximum-price filter changes results.
- [ ] In-stock filter works.
- [ ] Every sort option works.
- [ ] Pagination works and keeps filters.
- [ ] Product detail route loads by slug.
- [ ] Related products belong to the same family.
- [ ] Collections, offers and reviews load from APIs.

## C. Session and authentication

- [ ] Guest can add an item to basket.
- [ ] Guest basket remains after page refresh.
- [ ] Invalid login is rejected.
- [ ] Customer demo login succeeds.
- [ ] Guest basket merges into customer cart after login.
- [ ] Logout destroys authenticated access.
- [ ] Protected account route redirects to login.
- [ ] New registration validates password rules.
- [ ] Duplicate email registration is rejected.
- [ ] New account starts a session.
- [ ] Customer cannot open `/admin`.
- [ ] Administrator demo login can open `/admin`.

## D. Basket operations

- [ ] Add item creates a line.
- [ ] Adding same product increases quantity instead of duplicating line.
- [ ] Increase quantity works up to stock/20 limit.
- [ ] Decrease quantity works.
- [ ] Remove line works.
- [ ] Clear basket works.
- [ ] Subtotal is correct.
- [ ] Delivery is £4.99 below £75.
- [ ] Delivery is free at or above £75.
- [ ] Quantity above stock is rejected with a useful message.

## E. Checkout and database updates

Record product stock before the test.

- [ ] Checkout requires login.
- [ ] Required address fields are enforced.
- [ ] Invalid promotion is rejected.
- [ ] `WELCOME10` is accepted above its minimum subtotal.
- [ ] Server recalculates subtotal, discount, delivery and total.
- [ ] Order is created with a unique order number.
- [ ] Purchased product stock decreases by exact quantities.
- [ ] Cart is cleared.
- [ ] Order appears in customer order history.
- [ ] Customer cannot read another user's order by changing URL ID.
- [ ] Eligible order cancellation changes status to cancelled.
- [ ] Cancellation restores exact stock quantities.
- [ ] Repeating cancellation does not restore stock twice.
- [ ] Out-of-stock checkout conflict returns 409 and creates no duplicate order.

## F. Reviews and engagement writes

- [ ] Logged-in customer can submit one review per product.
- [ ] New review is pending and not immediately public.
- [ ] Administrator sees the pending review.
- [ ] Approval makes review public.
- [ ] Rejection removes review from public list.
- [ ] Verified purchase badge is set only for eligible order history.
- [ ] Contact form creates a new message.
- [ ] Administrator changes message to in-progress and resolved.
- [ ] Newsletter form creates one unique subscriber.
- [ ] Repeated subscription does not create duplicate email records.

## G. Administrator CRUD and analytics

- [ ] Dashboard totals match database records.
- [ ] Revenue excludes cancelled orders.
- [ ] Best-seller list changes after new orders.
- [ ] Low-stock products are listed.
- [ ] New product can be created.
- [ ] Created product appears in shop when active.
- [ ] Product can be updated.
- [ ] Stock adjustment increases stock.
- [ ] Stock adjustment decreases stock.
- [ ] Adjustment that would create negative stock is rejected.
- [ ] Archive removes product from public shop but preserves historical orders.
- [ ] Order status updates through processing, packed, dispatched and delivered.
- [ ] Admin cancellation restores stock.
- [ ] Cancelled order cannot be reopened.

## H. Responsive and usability checks

Test all customer and admin pages at:

- [ ] 320px width
- [ ] 375px width
- [ ] 620px width
- [ ] 768px width
- [ ] 1024px width
- [ ] 1440px width

At every size confirm:

- [ ] No page has unintended horizontal scrolling.
- [ ] Navigation opens, closes and remains keyboard accessible.
- [ ] Header, logo and footer are visible and aligned.
- [ ] Images retain correct proportions.
- [ ] Forms fit the viewport.
- [ ] Buttons remain readable and touch friendly.
- [ ] Shop cards and filters reflow correctly.
- [ ] Cart and checkout remain usable.
- [ ] Admin tables scroll inside their container.
- [ ] No text overlaps or clips.

## I. Error and security checks

- [ ] Browser console has no errors.
- [ ] Server terminal has no unhandled errors.
- [ ] Invalid MongoDB ObjectId returns 400, not server crash.
- [ ] Unknown API route returns JSON 404.
- [ ] Customer request to admin API returns 403.
- [ ] Password hash never appears in `/auth/me`.
- [ ] Real `.env` is absent from ZIP.
- [ ] MongoDB URI and session secret are absent from source.
- [ ] Production cookie/CORS settings are correct for deployed domains.

## J. Deployment and final submission

- [ ] MongoDB Atlas network/user access is configured.
- [ ] API deployment health endpoint works.
- [ ] Client deployment loads in private browsing mode.
- [ ] Login works on deployed client.
- [ ] Cross-site session cookie is retained.
- [ ] Refreshing a React route does not return 404.
- [ ] Images load after deployment.
- [ ] Database writes persist after server restart.
- [ ] README deployment URLs are updated.
- [ ] Final ZIP opens on another computer.
- [ ] Moodle upload completes and uploaded file can be downloaded/opened.
