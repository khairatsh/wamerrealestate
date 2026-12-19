# Aqarona / وامر العقارية — دليل الموقع وتشغيل البناء

ملخص سريع يوضح حالة الموقع بعد أعمال تحسين الفهرسة (SEO) وكيفية إعادة توليد الصفحات الثابتة.

---

## 1) ما هو الموقع؟

موقع ثابت (Static HTML/CSS/JS) لشركة **وامر العقارية / Aqarona**، يعرض المزادات العقارية والعقارات التابعة لها.

- اللغة/الاتجاه: `lang="ar" dir="rtl"` في كل الصفحات.
- التصميم: لم يتم تعديل أي ملف CSS. نفس الألوان/الخطوط/المسافات/الأنيميشن.
- البيانات التجارية مصدرها الوحيد: `js/data.js`.
- ملفات التصميم/التفاعل المستخدمة: `css/style.css`، `js/main.js`، `js/data.js`.

### الصفحات الأساسية
- `index.html` — الرئيسية.
- `auctions.html` — قائمة المزادات (فلاتر + بطاقات).
- `about.html`، `contact.html`.
- `auction-details.html` — صفحة قديمة للتوافق الخلفي، تعمل وتحوّل تلقائيًا إلى الصفحة الثابتة الجديدة عند وجود id مطابق.

---

## 2) الصفحات الثابتة الجديدة (قابلة للفهرسة)

يولّد سكربت البناء صفحتين لكل مزاد وعقار:

### أ) صفحات المزادات
المسار: `auctions/<id>-<slug>.html`

أمثلة حالية:
- `auctions/5-mazad-alriyadh.html`
- `auctions/6-mazad-makkah.html`
- `auctions/7-mazad-alsharqiyah.html`

تحتوي: عنوان/وصف/canonical/OG/twitter/JSON-LD فريد + نفس هيدر/فوتر/كروت التصميم.

### ب) صفحات العقارات / الصكوك
المسار:
- إذا كان رقم الصك رقميًا حقيقيًا: `properties/<deedNumber>.html`
- وإلا (بيانات placeholder مثل `xxxxxx`): `properties/property-<id>.html`

أمثلة حالية:
- `properties/property-201.html`
- `properties/property-204.html`
- `properties/property-205.html`
- `properties/property-206.html`
- `properties/property-207.html`

تظهر صفحة العقار (كنص ثابت في HTML المصدر، ليس عبر JS فقط):
- رقم الصك داخل `<title>`، `meta description`، `og:title/og:description`، `twitter:*`، JSON-LD.
- رقم الصك داخل H1، جدول التفاصيل ("رقم الصك")، ونص الوصف/الملاحظة في الجسم.
- اسم العقار، المساحة، الوصف، اسم المزاد، موقع المزاد، الحالة والموعد، روابط الكتيب/المشاركة/واتساب/اتصال.
- صورة الـ hero تُؤخذ من حقل `image` الخاص بالعقار نفسه (مع fallback لصورة المزاد فقط عند غيابها).
- كروت العقارات在其他 الصفحات أصبحت قابلة للضغط بالكامل وتوجّه لصفحة العقار.

> مثال الصك `7415968743400000` (المزاد 8) غير موجود في البيانات الحالية. عند إضافته إلى `js/data.js` وتشغيل البناء سيُولّد المسار: `properties/7415968743400000.html`.

---

## 3) ملفات SEO/Discoverability

- `sitemap.xml` — يحتوي الرئيسية، المزادات، من نحن، تواصل، وكل صفحات المزادات/العقارات المولّدة.
- `robots.txt` — يسمح بالأرشفة (`Allow: /`) ويشير إلى `sitemap.xml`.

> ملاحظة: الروابط في canonical/sitemap تستخدم النطاق `https://www.wameer.com`. غيّر ثابت `BASE_URL` أعلى `scripts/build-pages.js` إذا كان النطاق الفعلي مختلفًا.

---

## 4) تشغيل سكربت البناء

### من VS Code
1. افتح مجلد المشروع في VS Code.
2. افتح الطرفية: **Terminal > New Terminal** أو `Ctrl + \``.
3. تأكد أنك في جذر المشروع:
   ```powershell
   cd "D:\Wafra Project\wamerrealestate-SEO"
   ```
4. شغّل:
   ```powershell
   node scripts/build-pages.js
   ```

### متى تشغّله؟
بعد أي تعديل على:
- `js/data.js` (مزادات، عقارات، صور، صكوك، مواعيد...)
- أو عند الرغبة في تحديث `sitemap.xml` / `robots.txt`.

### ماذا يفعل السكربت؟
- يقرأ `js/data.js` (المصدر الوحيد للحقيقة) عبر Node `vm`.
- يحسب حالة المزاد من التواريخ (`computeAuctionStatus`).
- يولّد/يحدّث:
  - `auctions/*.html`
  - `properties/*.html`
  - `sitemap.xml`
  - `robots.txt`
- يحدّث `js/data.js` حقل `url` لكل مزاد ليشير للصفحة الثابتة.
- يحدّث خريطة التحويل داخل `auction-details.html` بحيث يتحوّل `auction-details.html?id=...` إلى صفحة المزاد الثابتة (مع إبقاء العرض القديم كـ fallback).

### للتأكد من تثبيت Node.js
```powershell
node -v
```

---

## 5) التوافق الخلفي

- `auction-details.html?id=<id>` ما زال يعمل.
- إذا كان هناك id مطابق لصفحة مزاد مولّدة → يتم تحويل تلقائي عبر `window.location.replace`.
- إذا لم يوجد → يُعرض المزاد ديناميكيًا كما كان سابقًا (لا كسر للروابط القديمة).
- بطاقات العقارات في العرض الديناميكي أصبحت تربط أيضًا بصفحات العقارات الثابتة.

---

## 6) قائمة التعديلات على مستوى المشروع

### أُنشئت
- `scripts/build-pages.js`
- `auctions/5-mazad-alriyadh.html`
- `auctions/6-mazad-makkah.html`
- `auctions/7-mazad-alsharqiyah.html`
- `properties/property-201.html`
- `properties/property-204.html`
- `properties/property-205.html`
- `properties/property-206.html`
- `properties/property-207.html`
- `sitemap.xml`
- `robots.txt`
- `README-SEO.md` (هذا الملف)

### عُدّلت (بدون تغيير بصري)
- `js/data.js` — روابط المزادات فقط.
- `auction-details.html` — تحويل تلقائي + ربط بطاقات العقارات بصفحات العقارات.

### لم تُعدّل
- `css/style.css`
- `css/pages.css`
- `css/components.css`
- `js/main.js`

---

## 7) استكشاف سريع

| المشكلة | السبب المحتمل | الحل |
|---|---|---|
| لا تظهر صفحة عقار جديدة | لم يُشغّل البناء بعد تعديل البيانات | `node scripts/build-pages.js` |
| canonical خاطئ | النطاق في السكربت مختلف عن الفعلي | عدّل `BASE_URL` في `scripts/build-pages.js` ثم أعد البناء |
| صورة الـ hero هي صورة المزاد | حقل `image` للعقار فارغ أو يساوي صورة المزاد | ضع مسار صورة مختلف في حقل `image` للعقار في `js/data.js` ثم أعد البناء |
| `auction-details.html?id=...` لا يحول | id غير موجود في خريطة التوليد | أعد البناء بعد إضافة المزاد إلى `js/data.js` |
