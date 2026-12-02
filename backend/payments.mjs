import { HttpError, json, readBytes, readJson } from './http.mjs';

// The workspace reads captured donations directly from the payment ledger.
export const paidDonationsSql = `
  SELECT json_object(
    'id', 'RZP-' || order_id, 'name', name, 'email', email,
    'projectId', project_id, 'project', project_name, 'amount', amount_paise / 100.0,
    'method', 'Razorpay', 'paymentId', payment_id, 'date', date(captured_at, '+330 minutes'),
    'status', 'Completed', 'demo', json('false')
  ) AS body FROM payment_orders WHERE mode = 'live' AND payment_id IS NOT NULL
  ORDER BY captured_at DESC, order_id`;

function checkoutMode(env) {
  if (!env.RAZORPAY_KEY_SECRET || !env.RAZORPAY_WEBHOOK_SECRET) return 'unavailable';
  if (env.RAZORPAY_KEY_ID?.startsWith('rzp_test_')) return 'test';
  if (env.RAZORPAY_KEY_ID?.startsWith('rzp_live_') && env.RAZORPAY_LIVE_ENABLED === 'true') return 'live';
  return 'unavailable';
}

async function razorpay(env, path, data) {
  const response = await fetch('https://api.razorpay.com/v1/' + path, {
    method: data ? 'POST' : 'GET',
    headers: {
      Authorization: 'Basic ' + btoa(env.RAZORPAY_KEY_ID + ':' + env.RAZORPAY_KEY_SECRET),
      'Content-Type': 'application/json'
    },
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new HttpError(502, 'Razorpay could not complete this request. Please try again later.');
  return response.json();
}

async function validSignature(secret, bytes, signature) {
  if (!secret || typeof signature !== 'string' || !/^[0-9a-f]{64}$/i.test(signature)) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), {name: 'HMAC', hash: 'SHA-256'}, false, ['verify']);
  const digest = Uint8Array.from(signature.match(/../g), pair => parseInt(pair, 16));
  return crypto.subtle.verify('HMAC', key, digest, bytes);
}

async function createOrder(request, env) {
  const mode = checkoutMode(env);
  if (mode === 'unavailable') throw new HttpError(503, 'Online donations are currently unavailable.');
  const input = await readJson(request, 4096);
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  if (!name || name.length > 120 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'Enter your name and a valid email address.');
  }
  if (typeof input.amount !== 'string' || !/^\d{1,10}(\.\d{1,2})?$/.test(input.amount)) {
    throw new HttpError(400, 'Enter an amount in rupees with up to two decimal places.');
  }
  const [rupees, paise = ''] = input.amount.split('.');
  const amount = Number(rupees) * 100 + Number(paise.padEnd(2, '0'));
  if (amount < 100) throw new HttpError(400, 'The minimum donation is ₹1.');

  let projectName = 'General fund';
  const projectId = input.projectId || null;
  if (projectId !== null) {
    if (typeof projectId !== 'string' || projectId.length > 160) throw new HttpError(400, 'Choose an available programme.');
    const project = await env.DB.prepare(`
      SELECT json_extract(body,'$.name') AS name FROM records
      WHERE collection='projects' AND id=? AND json_extract(body,'$.status') != 'On hold'`).bind(projectId).first();
    if (!project?.name) throw new HttpError(400, 'Choose an available programme.');
    projectName = project.name;
  }
  const order = await razorpay(env, 'orders', {amount, currency: 'INR', receipt: crypto.randomUUID()});
  if (!/^order_[a-z0-9]+$/i.test(order.id) || order.amount !== amount || order.currency !== 'INR') {
    throw new HttpError(502, 'Razorpay returned an unexpected order. Please try again.');
  }
  await env.DB.prepare(`
    INSERT INTO payment_orders (order_id, amount_paise, name, email, project_id, project_name, mode)
    VALUES (?, ?, ?, ?, ?, ?, ?)`).bind(order.id, amount, name, email, projectId, projectName, mode).run();
  return json({orderId: order.id, amount, currency: 'INR', keyId: env.RAZORPAY_KEY_ID, mode}, 201);
}

async function recordCapture(db, order, payment) {
  if (payment.order_id !== order.order_id || !/^pay_[a-z0-9]+$/i.test(payment.id) ||
      payment.amount !== order.amount_paise || payment.currency !== 'INR') {
    throw new HttpError(400, 'The payment details do not match the donation order.');
  }
  if (payment.status !== 'captured') return 'pending';

  // Checkout verification and webhook retries can arrive in either order.
  const result = await db.prepare(`
    UPDATE payment_orders SET payment_id=?, captured_at=COALESCE(captured_at, strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    WHERE order_id=? AND (payment_id IS NULL OR payment_id=?)`).bind(payment.id, order.order_id, payment.id).run();
  if (result.meta.changes !== 1) throw new HttpError(409, 'This order already has a different payment.');
  return 'captured';
}

function findOrder(db, orderId) {
  return db.prepare('SELECT order_id, amount_paise, payment_id, mode FROM payment_orders WHERE order_id=?').bind(orderId).first();
}

async function verifyCheckout(request, env) {
  const input = await readJson(request, 4096);
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = input;
  if (typeof orderId !== 'string' || typeof paymentId !== 'string' ||
      !/^order_[a-z0-9]+$/i.test(orderId) || !/^pay_[a-z0-9]+$/i.test(paymentId)) {
    throw new HttpError(400, 'Invalid payment reference.');
  }
  const order = await findOrder(env.DB, orderId);
  if (!order) throw new HttpError(400, 'Invalid payment reference.');
  const message = new TextEncoder().encode(order.order_id + '|' + paymentId);
  if (!await validSignature(env.RAZORPAY_KEY_SECRET, message, signature)) throw new HttpError(400, 'Invalid payment signature.');
  if (order.payment_id === paymentId) return json({status: 'captured', mode: order.mode});

  const payment = await razorpay(env, 'payments/' + paymentId);
  if (payment.id !== paymentId) throw new HttpError(502, 'Razorpay returned an unexpected payment reference.');
  const status = await recordCapture(env.DB, order, payment);
  return json({status, mode: order.mode}, status === 'captured' ? 200 : 202);
}

async function webhook(request, env) {
  const bytes = await readBytes(request, 65536);
  if (!await validSignature(env.RAZORPAY_WEBHOOK_SECRET, bytes, request.headers.get('X-Razorpay-Signature'))) {
    throw new HttpError(400, 'Invalid webhook signature.');
  }
  let event;
  try { event = JSON.parse(new TextDecoder().decode(bytes)); }
  catch { throw new HttpError(400, 'Invalid webhook payload.'); }
  if (event?.event === 'payment.captured') {
    const payment = event.payload?.payment?.entity;
    if (!payment || payment.status !== 'captured') throw new HttpError(400, 'Missing captured payment.');
    // One merchant account can receive payments for other websites.
    const order = typeof payment.order_id === 'string' ? await findOrder(env.DB, payment.order_id) : null;
    if (order) await recordCapture(env.DB, order, payment);
  }
  return json({received: true});
}

export async function handlePayment(request, env) {
  const path = new URL(request.url).pathname;
  if (path === '/api/payments/status' && request.method === 'GET') return json({mode: checkoutMode(env)});
  if (request.method !== 'POST') throw new HttpError(405, 'Method not allowed.');
  if (path === '/api/payments/webhook') return webhook(request, env);
  if (path === '/api/payments/orders') return createOrder(request, env);
  if (path === '/api/payments/verify') return verifyCheckout(request, env);
  throw new HttpError(404, 'Payment endpoint not found.');
}
