import { HttpError, json, readJson, today } from './http.mjs';
import { initialize, readPublic, readWorkspace, writeWorkspace } from './workspace.mjs';
import { submit } from './submissions.mjs';
import { handlePayment } from './payments.mjs';

const cookieName = '__Host-seva_session';
const sessionSeconds = 12 * 3600;
const encoder = new TextEncoder();
const hex = bytes => Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2,'0')).join('');
const hash = async value => hex(await crypto.subtle.digest('SHA-256', encoder.encode(value)));

function isSiteOwner(request, env) {
  const email = request.headers.get('oai-authenticated-user-email');
  return Boolean(env.SITES_ADMIN_EMAIL && email && request.headers.get('oai-authenticated-user-id')?.trim()
    && email.trim().toLowerCase() === env.SITES_ADMIN_EMAIL.trim().toLowerCase());
}

function sessionKey(token, request) {
  const identity = token.startsWith('s_') ? request.headers.get('oai-authenticated-user-id') : '';
  return hash(identity + ':' + token);
}

async function sessionHash(request, env) {
  const cookie = request.headers.get('Cookie') || '';
  const token = cookie.match(/(?:^|;\s*)__Host-seva_session=((?:s_)?[a-f0-9]{64})(?:;|$)/)?.[1];
  if (!token || (token.startsWith('s_') && !isSiteOwner(request, env))) return null;
  const tokenHash = await sessionKey(token, request);
  const active = await env.DB.prepare('SELECT 1 FROM admin_sessions WHERE token_hash=? AND expires>?').bind(tokenHash, Date.now()).first();
  return active ? tokenHash : null;
}

async function limit(request, db, group, count, seconds) {
  const now = Math.floor(Date.now() / 1000);
  const client = await hash(group + ':' + (request.headers.get('CF-Connecting-IP') || 'unknown'));
  const [ , result] = await db.batch([
    db.prepare('DELETE FROM rate_limits WHERE expires<=?').bind(now),
    db.prepare(`INSERT INTO rate_limits(client,hits,expires) VALUES (?,1,?)
      ON CONFLICT(client) DO UPDATE SET hits=hits+1 RETURNING hits`).bind(client, now + seconds)
  ]);
  if (result.results[0].hits > count) throw new HttpError(429, 'Too many requests. Please try again later.');
}

async function session(request, env) {
  const siteOwner = isSiteOwner(request, env);
  if (request.method === 'GET') return json({ authenticated: Boolean(await sessionHash(request, env)), siteOwner });
  const cookie = token => cookieName + '=' + token + '; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=' + (token ? sessionSeconds : 0);
  if (request.method === 'DELETE') {
    const key = await sessionHash(request, env);
    if (key) await env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash=?').bind(key).run();
    return json({ authenticated: false, siteOwner }, 200, { 'Set-Cookie': cookie('') });
  }
  if (request.method !== 'POST') throw new HttpError(405, 'Unsupported request method');
  const input = await readJson(request, 2048);
  if (input.siteSignIn === true) {
    if (!siteOwner) throw new HttpError(403, 'Sign in with the site owner account');
  } else {
    await limit(request, env.DB, 'login', 8, 900);
    if (typeof env.ADMIN_PASSWORD !== 'string' || env.ADMIN_PASSWORD.length < 16) throw new HttpError(503, 'Password sign-in is unavailable');
    if (typeof input.password !== 'string') throw new HttpError(401, 'Password not recognized');
    // Web Crypto verifies a fixed-length MAC without a variable-time string comparison.
    const key = await crypto.subtle.importKey('raw', encoder.encode(env.ADMIN_PASSWORD), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign','verify']);
    const expected = await crypto.subtle.sign('HMAC', key, encoder.encode(env.ADMIN_PASSWORD));
    if (!await crypto.subtle.verify('HMAC', key, expected, encoder.encode(input.password))) throw new HttpError(401, 'Password not recognized');
  }
  const token = (input.siteSignIn === true ? 's_' : '') + hex(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.batch([
    env.DB.prepare('DELETE FROM admin_sessions WHERE expires<=?').bind(Date.now()),
    env.DB.prepare('INSERT INTO admin_sessions(token_hash,expires) VALUES (?,?)').bind(await sessionKey(token, request), Date.now() + sessionSeconds * 1000)
  ]);
  return json({ authenticated: true, siteOwner }, 200, { 'Set-Cookie': cookie(token) });
}

async function verify(request, db, id) {
  await limit(request, db, 'verify', 60, 3600);
  const row = await db.prepare("SELECT body FROM records WHERE collection IN ('members','volunteers','staff') AND id=? LIMIT 1").bind(id).first();
  const record = row && JSON.parse(row.body);
  if (!record || !['Active','Expiring'].includes(record.status) || (record.validity && record.validity < today())) return json({ verified: false }, 404);
  const result = { verified: true, id: record.id, status: record.status, validity: record.validity || '' };
  if (record.publicProfile === true) Object.assign(result, { name: record.name, role: record.role || 'Volunteer' });
  return json(result);
}

async function publicResponse(url, env) {
  const cache = globalThis.caches?.default;
  const key = new Request(new URL('/api/public', url));
  const cached = await cache?.match(key);
  if (cached) return cached;
  await initialize(env.DB);
  const response = json(await readPublic(env.DB), 200, { 'Cache-Control': 'public, max-age=30' });
  if (cache) await cache.put(key, response.clone());
  return response;
}

export async function handleApi(request, env) {
  try {
    const url = new URL(request.url);
    const path = url.pathname;
    const origin = request.headers.get('Origin');
    if (!['GET','HEAD'].includes(request.method) && path !== '/api/payments/webhook' && origin && origin !== url.origin) throw new HttpError(403, 'Request origin rejected');
    if (path === '/api/payments/status' && request.method === 'GET') return await handlePayment(request, env);
    if (!env.DB) throw new HttpError(503, 'The database is unavailable');
    if (path === '/api/health' && request.method === 'GET') {
      await env.DB.prepare('SELECT revision FROM workspace LIMIT 1').all();
      return json({ status: 'ok' });
    }
    if (path === '/api/session') return await session(request, env);
    if (path === '/api/public' && request.method === 'GET') return await publicResponse(url, env);
    if (path === '/api/workspace') {
      if (!await sessionHash(request, env)) throw new HttpError(401, 'Sign in to access the workspace');
      await initialize(env.DB);
      if (request.method === 'GET') return json(await readWorkspace(env.DB));
      if (request.method === 'PUT') return json(await writeWorkspace(env.DB, await readJson(request, 21 * 1024 * 1024)));
      throw new HttpError(405, 'Unsupported request method');
    }
    if (path === '/api/public-submissions' && request.method === 'POST') {
      await limit(request, env.DB, 'submissions', 20, 3600);
      await initialize(env.DB);
      return json(await submit(env.DB, await readJson(request, 32768)), 201);
    }
    if (path.startsWith('/api/public/verify/') && request.method === 'GET') {
      let id;
      try { id = decodeURIComponent(path.slice('/api/public/verify/'.length)); } catch { throw new HttpError(400, 'Invalid record ID'); }
      if (!id || id.length > 180) throw new HttpError(400, 'Invalid record ID');
      await initialize(env.DB);
      return await verify(request, env.DB, id);
    }
    if (path.startsWith('/api/payments/')) {
      if (path === '/api/payments/orders') await limit(request, env.DB, 'orders', 20, 3600);
      await initialize(env.DB);
      return await handlePayment(request, env);
    }
    throw new HttpError(404, 'API route not found');
  } catch (error) {
    if (error instanceof HttpError) return json({ error: error.message }, error.status);
    console.error('Foundation API error', error.name);
    return json({ error: 'The server could not complete this request' }, 500);
  }
}
