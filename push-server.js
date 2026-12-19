/* MineShop Web Push сервер: VAPID + подписки + цикл напоминаний о корзине. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import webpush from 'web-push';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VAPID_FILE = path.join(__dirname, 'vapid.json');
const DATA_FILE = path.join(__dirname, 'server-data.json');
const PORT = Number(process.env.PUSH_PORT || 3001);

const INITIAL_DELAY_MS = 5_000;
const REPEAT_MS = 10_000;

let vapid;
try {
  vapid = JSON.parse(fs.readFileSync(VAPID_FILE, 'utf8'));
} catch {
  vapid = webpush.generateVAPIDKeys();
  fs.writeFileSync(VAPID_FILE, JSON.stringify(vapid, null, 2));
}
webpush.setVapidDetails('mailto:shop@mineshop.ru', vapid.publicKey, vapid.privateKey);

let db = { subs: {} };
try { db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch { /* пусто */ }
const timers = new Map();
const save = () => fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));

function plural(n) {
  const a = n % 10, b = n % 100;
  if (a === 1 && b !== 11) return 'товар';
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return 'товара';
  return 'товаров';
}

function clearTimer(endpoint) {
  const t = timers.get(endpoint);
  if (t) clearTimeout(t);
  timers.delete(endpoint);
}

function schedule(endpoint) {
  clearTimer(endpoint);
  const rec = db.subs[endpoint];
  if (!rec || !rec.cart?.hasItems || rec.inCartFlow || rec.appVisible) return;
  const due = Math.max((rec.armedAt || Date.now()) + INITIAL_DELAY_MS, rec.snoozedUntil || 0);
  timers.set(endpoint, setTimeout(() => fire(endpoint), Math.max(due - Date.now(), 0)));
}

async function fire(endpoint) {
  const rec = db.subs[endpoint];
  if (!rec || !rec.cart?.hasItems || rec.inCartFlow || rec.appVisible) return;
  if (Date.now() < (rec.snoozedUntil || 0)) { schedule(endpoint); return; }

  const { count, total } = rec.cart;
  const payload = JSON.stringify({
    title: 'Не забудьте сделать заказ',
    body: `${count} ${plural(count)} на ${total.toLocaleString('ru-RU')} ₽ ждут оформления в корзине.`,
    url: '/cart',
    tag: 'mineshop-cart-reminder',
  });

  try {
    await webpush.sendNotification(rec.subscription, payload, { TTL: 120 });
    rec.snoozedUntil = Date.now() + REPEAT_MS;
    save();
    schedule(endpoint); // цикл повторов
  } catch (err) {
    if (err.statusCode === 404 || err.statusCode === 410) {
      delete db.subs[endpoint];
      clearTimer(endpoint);
      save();
    } else {
      rec.snoozedUntil = Date.now() + REPEAT_MS;
      save();
      schedule(endpoint);
    }
  }
}

function send(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(raw || '{}')); } catch { reject(new Error('bad json')); } });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (req.method === 'OPTIONS') return send(res, 204, {});
  try {
    if (req.method === 'GET' && url.pathname === '/api/push/health') {
      return send(res, 200, { ok: true, subscriptions: Object.keys(db.subs).length });
    }
    if (req.method === 'GET' && url.pathname === '/api/push/key') {
      return send(res, 200, { publicKey: vapid.publicKey });
    }
    if (req.method === 'POST' && url.pathname === '/api/push/sync') {
      const body = await readBody(req);
      const { subscription, cart, inCartFlow, appVisible, snoozedUntil } = body;
      if (!subscription?.endpoint) return send(res, 400, { error: 'no subscription' });
      const endpoint = subscription.endpoint;
      const prev = db.subs[endpoint];
      // pushsubscriptionchange may only provide a refreshed subscription. In
      // that case preserve the last cart snapshot instead of inventing one.
      const nextCart = cart || prev?.cart || { hasItems: false, count: 0, total: 0 };
      const hasItems = Boolean(nextCart.hasItems);
      const was = Boolean(prev?.cart?.hasItems);
      db.subs[endpoint] = {
        subscription,
        cart: nextCart,
        inCartFlow: inCartFlow === undefined ? Boolean(prev?.inCartFlow) : Boolean(inCartFlow),
        appVisible: appVisible === undefined ? Boolean(prev?.appVisible) : Boolean(appVisible),
        armedAt: hasItems ? (!was ? Date.now() : (prev?.armedAt || Date.now())) : 0,
        snoozedUntil: hasItems
          ? Math.max(prev?.snoozedUntil || 0, Number(snoozedUntil) || 0)
          : 0,
      };
      save();
      schedule(endpoint);
      return send(res, 200, { ok: true });
    }
    if (req.method === 'POST' && url.pathname === '/api/push/snooze') {
      const { endpoint, duration } = await readBody(req);
      const rec = db.subs[endpoint];
      if (rec) {
        rec.snoozedUntil = Math.max(rec.snoozedUntil || 0, Date.now() + (Number(duration) || 0));
        save();
        schedule(endpoint);
      }
      return send(res, 200, { ok: true });
    }
    if (req.method === 'POST' && url.pathname === '/api/push/unsubscribe') {
      const { endpoint } = await readBody(req);
      delete db.subs[endpoint];
      clearTimer(endpoint);
      save();
      return send(res, 200, { ok: true });
    }
    send(res, 404, { error: 'not found' });
  } catch {
    send(res, 400, { error: 'bad request' });
  }
});

server.listen(PORT, () => {
  // Re-arm persisted subscriptions after a backend restart.
  for (const endpoint of Object.keys(db.subs)) schedule(endpoint);
  console.log(`MineShop push server: http://localhost:${PORT}`);
});