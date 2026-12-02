import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import { handlePayment, paidDonationsSql } from '../backend/payments.mjs';
import { openDatabase } from './d1.mjs';

const donor = {name: 'Asha', email: 'asha@example.org', amount: '123.45', projectId: 'education'};
const payment = {id: 'pay_abc', order_id: 'order_abc', amount: 12345, currency: 'INR', status: 'captured'};
const hmac = (key, value) => createHmac('sha256', key).update(value).digest('hex');

function request(env, route, data, headers = {}) {
  const init = data === undefined ? {} : {
    method: 'POST', body: typeof data === 'string' ? data : JSON.stringify(data),
    headers: {'Content-Type': 'application/json', ...headers}
  };
  return handlePayment(new Request('https://ngo.example/api/payments/' + route, init), env);
}

function setup(mode = 'test') {
  const {DB, sqlite} = openDatabase();
  sqlite.exec("INSERT INTO workspace VALUES (1,1,CURRENT_TIMESTAMP)");
  sqlite.prepare('INSERT INTO records VALUES (?,?,?,?)').run('projects', 'education', 0, JSON.stringify({name:'Education', status:'Active'}));
  const env = {DB, RAZORPAY_KEY_ID:'rzp_' + mode + '_abc', RAZORPAY_KEY_SECRET:'test-api-secret', RAZORPAY_WEBHOOK_SECRET:'test-hook-secret', RAZORPAY_LIVE_ENABLED:'true'};
  return {env, sqlite};
}

function signedCallback(env) {
  return {razorpay_order_id: payment.order_id, razorpay_payment_id: payment.id,
    razorpay_signature: hmac(env.RAZORPAY_KEY_SECRET, payment.order_id + '|' + payment.id)};
}

function deliver(env, item = payment) {
  const raw = JSON.stringify({event:'payment.captured', payload:{payment:{entity:item}}}, null, 2);
  return request(env, 'webhook', raw, {'X-Razorpay-Signature':hmac(env.RAZORPAY_WEBHOOK_SECRET, raw)});
}

function gateway(t, lookup = payment) {
  // All provider calls in this suite run against fixtures, including live-mode gates.
  return t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.endsWith('/orders')) {
      const payload = JSON.parse(options.body);
      assert.equal(payload.amount, 12345);
      assert.equal(payload.currency, 'INR');
      return Response.json({id:payment.order_id, ...payload});
    }
    assert.equal(url, 'https://api.razorpay.com/v1/payments/' + payment.id);
    return Response.json(lookup);
  });
}

test('incomplete settings and live keys in review prevent checkout', async () => {
  const {env, sqlite} = setup('live');
  delete env.RAZORPAY_LIVE_ENABLED;
  assert.equal((await (await request(env,'status')).json()).mode, 'unavailable');
  await assert.rejects(request(env,'orders',donor), {status:503});
  env.RAZORPAY_KEY_ID = 'rzp_test_abc';
  delete env.RAZORPAY_WEBHOOK_SECRET;
  await assert.rejects(request(env,'orders',donor), {status:503});
  sqlite.close();
});

test('order input is validated before contacting Razorpay, paise and programme come from the server', async t => {
  const {env, sqlite} = setup();
  const calls = gateway(t);
  for (const amount of ['-1', '.10', '0.99', '1.001', '1e3', 200, 'NaN']) {
    await assert.rejects(request(env,'orders',{...donor, amount}), {status:400});
  }
  await assert.rejects(request(env,'orders',{...donor, projectId:'unknown'}), {status:400});
  assert.equal(calls.mock.callCount(), 0);
  const order = await request(env,'orders',{...donor, project:'Fake', status:'Completed', mode:'live'});
  assert.equal(order.status, 201);
  assert.deepEqual(await order.json(), {orderId:payment.order_id, amount:12345, currency:'INR', keyId:env.RAZORPAY_KEY_ID, mode:'test'});
  const row = sqlite.prepare('SELECT * FROM payment_orders').get();
  assert.equal(row.project_name, 'Education');
  assert.equal(row.mode, 'test');
  assert.equal(row.payment_id, null);
  sqlite.close();
});

test('only matching captured payments enter the live workspace, once across both delivery paths', async t => {
  const {env, sqlite} = setup('live');
  const authorized = {...payment, status:'authorized'};
  const calls = gateway(t, authorized);
  await request(env,'orders',donor);
  const callback = signedCallback(env);
  await assert.rejects(request(env,'verify',{...callback, razorpay_signature:'a'.repeat(64)}), {status:400});
  assert.equal(calls.mock.callCount(), 1);
  assert.equal((await request(env,'verify',callback)).status, 202);
  await assert.rejects(deliver(env, {...payment,currency:'USD'}), {status:400});
  await assert.rejects(deliver(env, {...payment,amount:12344}), {status:400});
  assert.equal(sqlite.prepare(paidDonationsSql).all().length, 0);
  const raw = JSON.stringify({event:'payment.captured', payload:{payment:{entity:payment}}});
  await assert.rejects(request(env,'webhook',raw+' ',{'X-Razorpay-Signature':hmac(env.RAZORPAY_WEBHOOK_SECRET,raw)}), {status:400});
  await deliver(env);
  await deliver(env);
  await assert.rejects(deliver(env,{...payment,id:'pay_other'}), {status:409});
  assert.equal((await (await request(env,'verify',callback)).json()).status, 'captured');
  const [entry] = sqlite.prepare(paidDonationsSql).all();
  assert.equal(JSON.parse(entry.body).amount, 123.45);
  assert.equal(JSON.parse(entry.body).paymentId, payment.id);
  assert.equal(sqlite.prepare('SELECT revision FROM workspace').get().revision, 2);
  sqlite.close();
});

test('checkout confirmation works without a webhook and excludes test payments from donations', async t => {
  const {env, sqlite} = setup();
  gateway(t);
  await request(env,'orders',donor);
  assert.deepEqual(await (await request(env,'verify',signedCallback(env))).json(), {status:'captured',mode:'test'});
  await deliver(env);
  assert.equal(sqlite.prepare(paidDonationsSql).all().length, 0);
  assert.equal(sqlite.prepare('SELECT revision FROM workspace').get().revision, 1);
  assert.equal(sqlite.prepare('SELECT payment_id FROM payment_orders').get().payment_id, payment.id);
  sqlite.close();
});
