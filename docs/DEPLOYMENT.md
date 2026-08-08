# Deployment Guide

The project includes `render.yaml` for an API web service and a React static site. Equivalent Node/static hosts may be used.

## 1. Create MongoDB Atlas database

1. Create a free/shared Atlas cluster.
2. Create a dedicated database user.
3. Add the deployment platform's required network access.
4. Obtain the connection string and set the database name to `luxe_perfume_d2`.
5. Keep this value private.

Run the seed against Atlas by placing the Atlas URI in `server/.env` locally and running:

```bash
cd server
npm run seed
```

## 2. Deploy the API

Required environment variables:

```env
NODE_ENV=production
MONGODB_URI=<private Atlas URI>
SESSION_SECRET=<long random value>
CLIENT_ORIGIN=https://<deployed-client-domain>
TRUST_PROXY=1
```

Build command:

```bash
npm install
```

Start command:

```bash
npm start
```

Check:

```text
https://<api-domain>/api/health
```

## 3. Deploy the React client

Required environment variable:

```env
VITE_API_URL=https://<api-domain>/api
```

Build command:

```bash
npm install && npm run build
```

Publish directory:

```text
dist
```

Configure a rewrite from every path to `/index.html` so React Router pages survive refresh.

## 4. Cross-domain session configuration

The production server uses:

- `secure: true`
- `sameSite: "none"`
- credentialed CORS restricted to `CLIENT_ORIGIN`
- `TRUST_PROXY=1`

The client uses `credentials: "include"` on every API request.

If login works locally but not after deployment, check:

1. Client and API use HTTPS.
2. `CLIENT_ORIGIN` exactly matches the deployed client URL with no trailing slash.
3. `VITE_API_URL` exactly matches the API `/api` URL.
4. Proxy trust is enabled.
5. Browser is accepting third-party/cross-site cookies for the chosen domains.

A same-site custom domain for client and API is even more reliable where available.

## 5. Production verification

- Open the client in a private browser window.
- Login with the seeded customer account.
- Add a product and refresh.
- Checkout a small test order.
- Login as administrator and verify the order and reduced stock.
- Confirm a new contact message persists.
- Refresh a nested route such as `/admin/products`.
- Check browser console and platform logs.

## 6. README update

Before submission, replace `ADD_AFTER_DEPLOYMENT` in the root README with the real client and API URLs. Do not place database credentials in the README.
