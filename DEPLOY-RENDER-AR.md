# نشر MAFIOSO ONLINE V2

## الملفات التي يجب رفعها
ارفع المشروع كاملاً إلى جذر مستودع GitHub، خصوصاً:
- `package.json`
- `server.js`
- `story-library.json`
- `story-overrides.json`
- مجلد `public/` بالكامل

لا ترفع `node_modules`.

## إعداد خدمة Node.js
- نوع الخدمة: Web Service (وليس Static Site).
- Build Command: `npm install`
- Start Command: `npm start`
- Node.js 18 أو أحدث.
- اترك المنفذ يقرأ من `process.env.PORT` كما هو في المشروع.

## متغيرات AI الاختيارية
لتمكين مولّد القصص في `/admin.html`:
- `ADMIN_KEY`: كلمة سر خاصة تختارها أنت.
- `ANTHROPIC_API_KEY`: مفتاح API صالح من Anthropic.

اللعبة تعمل بمكتبة القصص الداخلية حتى لو لم تضف مفاتيح AI.

## ملاحظات
- الاستضافة المجانية قد توقف الخدمة عند عدم الاستخدام، وقد تحتاج وقتاً للاستيقاظ.
- الغرف والجولات محفوظة في ذاكرة السيرفر؛ إعادة تشغيله قد تنهي الغرف الحالية.
- اختبر اللعبة بثلاثة أجهزة أو أكثر بعد النشر.
