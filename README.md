# odatlarim
odatlarni kuztish oson va tushanarli bolishi kerak 
bu mening odatlarimni kuzatish imkonini beruvchi ilova boladi

## Telegram Mini App sifatida ishga tushirish

Ilova Telegram bot ichida ochiladi. Barcha eslatmalar (odat vaqti, qaydlar, Pomidor taymeri) bot orqali
har bir foydalanuvchining oʻz chatiga keladi — ilova yopiq boʻlsa ham. Maʼlumotlar bulutda ham saqlanadi:
boshqa telefonda yoki kompyuterdagi Telegram’da ochsangiz, hammasi tiklanadi.

### 1. Bot yaratish (bir marta)

1. Telegram’da **@BotFather** ga yozing → `/newbot`.
2. Bot nomini (masalan: `Odatlarim`) va username’ini (masalan: `odatlarim_uz_bot`, oxiri `bot` bilan tugashi shart) kiriting.
3. BotFather bergan **token**ni nusxalang (`123456789:AA...` koʻrinishida). Uni hech kimga bermang.

### 2. Netlify sozlamalari

1. Netlify → saytingiz → **Site configuration → Environment variables** → **Add a variable**:
   - `TELEGRAM_BOT_TOKEN` — BotFather bergan token (majburiy).
   - `TELEGRAM_CHAT_ID` — sizning chat ID raqamingiz (ixtiyoriy): yangi foydalanuvchi ulanganda sizga xabar keladi.
2. **Deploys → Trigger deploy → Deploy site** (yoki GitHub’ga yangi kod tushganda oʻzi deploy boʻladi).

### 3. Botni saytga ulash

Brauzerda bir marta oching: `https://SAYTINGIZ.netlify.app/api/setup`

«Bot ulandi ✓» chiqsa — tayyor. Bu webhook, «Odatlar» menyu tugmasi va bot buyruqlarini oʻrnatadi.

### 4. Foydalanish

Botga `/start` yuboring → «Ilovani ochish» tugmasini bosing. Bot buyruqlari:

- `/bugun` — bugungi odatlar holati
- `/qaydlar` — bajarilmagan vazifalar
- `/yordam` — yordam

Ixtiyoriy: BotFather’da `/newapp` orqali Mini App yaratsangiz (URL: sayt manzili), ilovani
`t.me/BOTINGIZ/app` havolasi bilan ham ochish mumkin boʻladi.

### Server qismi

- `public/` — sayt fayllari (`index.html`, `sw.js`).
- `netlify/functions/sync.mjs` — `/api/sync`: eslatmalar roʻyxatini saqlaydi (Netlify Blobs).
- `netlify/functions/data.mjs` — `/api/data`: ilovaning toʻliq maʼlumotlarini bulutda saqlash va tiklash.
- `netlify/functions/tick.mjs` — har daqiqada vaqti kelgan eslatmalarni «Ilovani ochish» tugmasi bilan yuboradi.
- `netlify/functions/test.mjs` — `/api/test`: sinov xabari.
- `netlify/functions/backup.mjs` — `/api/backup`: zaxira faylini chatga yuborish.
- `netlify/functions/bot.mjs` — `/api/bot`: bot buyruqlari.
- `netlify/functions/setup.mjs` — `/api/setup`: webhook, menyu tugmasi va buyruqlarni ulash.

Himoya: har bir soʻrovdagi Telegram `initData` imzosi bot tokeni bilan tekshiriladi, maʼlumot hajmi va
matn uzunligi cheklangan, har bir foydalanuvchi uchun daqiqasiga soʻrovlar soni cheklangan.
