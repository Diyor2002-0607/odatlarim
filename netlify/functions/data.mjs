// Ilovaning to'liq ma'lumotlarini bulutda saqlash (POST /api/data).
// op: 'get' — saqlangan holatni qaytaradi; op: 'put' — yangisini yozadi.
// Har bir yozuvda mod (oxirgi o'zgarish vaqti) bor: serverdagi yangiroq bo'lsa, eski qurilma uni bosib ketmaydi.
import { json, readBody, rateLimit, store, dataKey, safe } from '../lib/tg.mjs';

const MAX = 3_000_000;
const okMod = v => Number.isFinite(v) && v > 1.5e12 && v < 4.2e12;

export default safe(async req => {
  const { body, user, err } = await readBody(req, MAX + 20_000);
  if (err) return err;
  const s = store(), key = dataKey(user.id);

  if (body.op === 'get') {
    if (!(await rateLimit(user.id, 'dget', 20))) return json({ ok: false, err: 'juda koʻp soʻrov' }, 429);
    const d = await s.get(key, { type: 'json' });
    return json({ ok: true, data: d ? d.state : null, mod: d ? d.mod : 0 });
  }

  if (body.op === 'put') {
    const st = body.state;
    if (!st || typeof st !== 'object' || Array.isArray(st) || !Array.isArray(st.habits) || !okMod(body.mod))
      return json({ ok: false, err: 'notoʻgʻri maʼlumot' }, 400);
    if (JSON.stringify(st).length > MAX) return json({ ok: false, err: 'maʼlumot juda katta' }, 413);
    if (!(await rateLimit(user.id, 'dput', 30))) return json({ ok: false, err: 'juda koʻp soʻrov' }, 429);
    const prev = await s.get(key, { type: 'json' });
    if (prev && prev.mod > body.mod) return json({ ok: false, conflict: true, data: prev.state, mod: prev.mod }, 409);
    const tz = typeof body.tz === 'string' ? body.tz.slice(0, 64) : '';
    const off = Number.isInteger(body.off) && Math.abs(body.off) <= 14 * 60 ? body.off : 0;
    await s.setJSON(key, { mod: body.mod, state: st, tz, off, at: Date.now() });
    return json({ ok: true, mod: body.mod });
  }

  return json({ ok: false, err: 'nomaʼlum amal' }, 400);
});

export const config = { path: '/api/data' };
