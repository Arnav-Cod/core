import { handleApi } from './api.mjs';
import homepage from '../web/index.html';

const contentPolicy = [
  "default-src 'self'",
  "script-src 'self' https://checkout.razorpay.com https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "frame-src 'self' blob: https://*.razorpay.com",
  "connect-src 'self' https://*.razorpay.com https://*.google-analytics.com https://analytics.google.com",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self' https://*.razorpay.com"
].join('; ');

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/api/')) return handleApi(request, env, ctx);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    if (pathname === '/' || pathname === '/index.html') {
      return new Response(request.method === 'HEAD' ? null : homepage, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Security-Policy': contentPolicy,
          'Cache-Control': 'no-cache',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'X-Content-Type-Options': 'nosniff'
        }
      });
    }
    return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 });
  }
};
