# Seva Setu Foundation

The NGO website and staff workspace run on a Cloudflare Worker backed by one managed Cloudflare D1 database. The local build is verified. The private ChatGPT Sites project has been created, and deployment is pending. GitHub holds the source code.

## Reviewing the site

For a review today, follow **Running locally** below and open `/#dashboard` to sign in with your local administrator password. After the private Sites deployment, the owner can choose **Continue as site owner** on the dashboard. The Sites gateway authenticates the owner and the Worker issues a 12-hour session. Uploaded files, staff salaries and private contact details stay in the staff workspace. A staff profile appears in the public directory only when an administrator opts in. Staff records are separate from login accounts.

The new database starts with the repository's illustrative records. The workspace stores people, projects, donations, expenses, documents, events, applications, messages and website settings. The existing backup and restore controls are available under Admin & security. A restore replaces editable workspace records. The payment ledger is managed separately and survives workspace restores. Back up an existing workspace before importing a replacement.

## Donations

Donors choose a one-time INR contribution to a programme or the general fund. The Worker creates the Razorpay order in paise. It checks the Checkout signature and fetches the payment from Razorpay before acknowledging capture. Signed webhooks can also confirm a payment if the donor closes the browser. The order ID and payment ID prevent duplicate credits. Test payments are excluded from donation totals. Captured online contributions carry the Razorpay reference on their acknowledgement.

The private review site keeps live payments off. With no Test Mode keys, the Donate button explains that checkout is unavailable. To connect the NGO's own Test Mode account, enable automatic capture and set these server-side values under the site's environment settings.

| Setting | Value |
| --- | --- |
| RAZORPAY_KEY_ID | Razorpay Test Mode key ID |
| RAZORPAY_KEY_SECRET | Secret matching that key |
| RAZORPAY_WEBHOOK_SECRET | Signing secret chosen when configuring the webhook |

A private site requires visitor sign-in. The signed browser confirmation can work in Test Mode there, but Razorpay's webhook servers need a publicly reachable HTTPS endpoint. For a public launch, register `/api/payments/webhook` on the site's public origin for the `payment.captured` event. Confirm a test payment through both delivery paths before switching to the NGO's live credentials. Live checkout also requires the explicit server setting `RAZORPAY_LIVE_ENABLED=true`. Keep private keys in hosting secrets or a local ignored file.

[Razorpay Checkout integration](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/) · [Razorpay webhook verification](https://razorpay.com/docs/webhooks/validate-test/)

## Running locally

Use Node.js 22.16 or newer. Copy `.env.example` to `.dev.vars`, set a unique local administrator password of at least 16 characters, then run the following commands.

```sh
npm ci
npm start
```

Open the address printed by Wrangler. It applies migrations to a local D1 database and serves the website and API together. Your local database is separate from the hosted database. The private Sites deployment uses the owner's authenticated email, configured in `SITES_ADMIN_EMAIL`. Set that value only behind the Sites gateway that supplies verified identity headers.

```sh
npm test
npm run build
```

## Hosting and traffic

- `web/` contains the original interface and static assets. The build copies these to `dist/client/`.
- `backend/worker.mjs` serves the homepage and API. The build bundles it into `dist/server/index.js`.
- `backend/workspace.mjs` stores each workspace record separately. Staff edits use a revision check and a database transaction. Public forms insert directly so concurrent visitors cannot overwrite staff records.
- `backend/payments.mjs` and `web/donations.js` implement the donation flow. `drizzle/` contains ordered schema migrations applied during Sites deployment.
- `launch/hosting.json` identifies the private Sites project and its D1 binding. The build copies it to `dist/.openai/hosting.json`. When preparing a release in the separate Sites checkout, also copy the manifest to `.openai/hosting.json` at that checkout’s root before packaging. Sites provisions the Worker and database.
- The public data response can be cached at the edge for 30 seconds. Private screens and checkout responses use no-store. The staff screen still loads a full workspace snapshot for editing and exports. Measure with representative record counts before setting a production traffic target.

[Cloudflare static assets](https://developers.cloudflare.com/workers/static-assets/binding/) · [D1 capacity and limits](https://developers.cloudflare.com/d1/platform/limits/)

## Assets

The public design uses the supplied excellentcomputerclasses.in reference. Bundled photographs are from Unsplash. Font Awesome, Swiper, QRCode.js and jsPDF are included with their upstream notices.
