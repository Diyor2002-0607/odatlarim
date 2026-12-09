// Telegram webhook (POST /api/bot): bot buyruqlariga javob beradi.
// /start — salom va ilovani ochish tugmasi; /bugun — bugungi odatlar; /qaydlar — faol vazifalar; /yordam.
// Soxta so'rovlardan himoya: webhook o'rnatilganda secret_token sifatida bot tokenidan olingan xesh beriladi.
import { tg, token, webhookSecret, siteUrl, safe, store, dataKey, local, appButton } from '../lib/tg.mjs';

const MN = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const DN = ['dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba', 'yakshanba'];
const num = v => String(Math.round((Number(v) || 0) * 100) / 100).replace('.', ',');
const cut = t => (t.length > 4000 ? t.slice(0, 3990) + '\n…' : t);

const HELP = 'Buyruqlar:\n/bugun — bugungi odatlar holati\n/qaydlar — bajarilmagan vazifalar\n/yordam — shu yordam\n\n' +
  'Odatga yoki qaydga eslatma vaqtini qoʻysangiz, vaqti kelganda shu chatga xabar keladi. Pomidor taymeri tugaganda ham xabar keladi.';

async function loadData(chat) {
  try { return await store().get(dataKey(chat), { type: 'json' }); } catch { return null; }
}

export function today(d) {
  const st = d.state || {}, L = local(Date.now(), d.tz, d.off);
  const habits = (Array.isArray(st.habits) ? st.habits : []).filter(h => h && Array.isArray(h.days) && h.days.includes(L.wd));
  const [y, m, dd] = L.key.split('-').map(Number);
  let done = 0;
  const lines = habits.map(h => {
    const c = ((st.logs || {})[h.id] || {})[L.key];
    let mark = '○', extra = '';
    if (h.group) {
      const n = (h.subs || []).length, k = c && c.d ? (h.subs || []).filter(z => c.d[z.id]).length : 0;
      mark = n && k === n ? '✅' : k ? '◐' : '○'; extra = n ? ` (${k}/${n})` : '';
    } else if (c && c.s === 'x') mark = '✖️';
    else if (c && c.s === 'z') mark = '➖';
    else if (h.unit && h.goal > 0) {
      const v = c ? Number(c.v) || 0 : 0;
      mark = v >= h.goal ? '✅' : v > 0 ? '◐' : '○'; extra = ` (${num(v)}/${num(h.goal)} ${h.unit})`;
    } else if (c && c.s === 'y') mark = '✅';
    if (mark === '✅') done++;
    return `${mark} ${String(h.name).slice(0, 80)}${extra}${h.time ? ' · ⏰ ' + h.time : ''}`;
  });
  const head = `📅 Bugun, ${dd}-${MN[m - 1]} (${DN[L.wd]})`;
  if (!lines.length) return head + '\n\nBugun uchun rejalashtirilgan odat yoʻq.';
  return cut(`${head}\nBajarildi: ${done} / ${lines.length}\n\n${lines.join('\n')}`);
}

export function tasks(d) {
  const st = d.state || {}, o = { u: 0, i: 1, l: 2 }, P = { u: '❗', i: '🔺', l: '▫️' };
  const list = (Array.isArray(st.tasks) ? st.tasks : []).filter(t => t && !t.done && typeof t.title === 'string')
    .sort((a, b) => (o[a.pri] ?? 2) - (o[b.pri] ?? 2) || String(a.due || '9').localeCompare(String(b.due || '9')));
  if (!list.length) return '📝 Bajarilmagan qayd yoʻq.';
  const due = s => {
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(s || '')) return '';
    return ` · ${+s.slice(8, 10)}-${MN[+s.slice(5, 7) - 1].slice(0, 3)}, ${s.slice(11, 16)}`;
  };
  const lines = list.slice(0, 40).map(t => `${P[t.pri] || '▫️'} ${t.title.slice(0, 200)}${due(t.due)}`);
  return cut(`📝 Bajarilmagan qaydlar: ${list.length}\n\n${lines.join('\n')}${list.length > 40 ? '\n…' : ''}`);
}

export default safe(async req => {
  if (req.method !== 'POST' || !token()) return new Response('', { status: 404 });
  if (req.headers.get('x-telegram-bot-api-secret-token') !== webhookSecret()) return new Response('', { status: 403 });
  let up;
  try { up = await req.json(); } catch { return new Response('ok'); }
  const m = up && up.message;
  if (!m || !m.chat || m.chat.type !== 'private' || typeof m.text !== 'string') return new Response('ok');

  const chat = m.chat.id, url = siteUrl(req) + '/', btn = appButton(url);
  const send = text => tg('sendMessage', { chat_id: chat, text, disable_web_page_preview: true, ...btn });
  const cmd = (m.text.match(/^\/(\w+)/) || [])[1] || '';

  if (cmd === 'start') {
    await send('Assalomu alaykum! Bu «Odatlar» boti.\n\nIlovani quyidagi tugma yoki pastdagi «Odatlar» menyu tugmasi orqali oching.\n\n' + HELP);
  } else if (cmd === 'bugun' || cmd === 'qaydlar') {
    const d = await loadData(chat);
    if (!d || !d.state) await send('Maʼlumot hali yoʻq. Ilovani bir marta oching — shundan keyin bu buyruq ishlaydi.');
    else await send(cmd === 'bugun' ? today(d) : tasks(d));
  } else {
    await send(HELP);
  }
  return new Response('ok');
});

export const config = { path: '/api/bot' };
