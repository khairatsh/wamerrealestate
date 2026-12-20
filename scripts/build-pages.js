/**
 * Build static SEO pages for auctions and properties.
 * Source of truth: js/data.js
 *
 * Usage:
 *   node scripts/build-pages.js
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const BASE_URL = 'https://www.wameer.com';

function read(file) { return fs.readFileSync(path.join(ROOT, file), 'utf8'); }
function write(file, content) {
  const full = path.join(ROOT, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
  console.log('written:', file);
}

function loadData() {
  const code = read('js/data.js');
  const sandbox = { console, Date, Math, module: { exports: {} }, exports: {} };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(code + `
    ;__DATA__ = {
      auctionsData: typeof auctionsData !== 'undefined' ? auctionsData : [],
      auctionPropertiesData: typeof auctionPropertiesData !== 'undefined' ? auctionPropertiesData : [],
      contactData: typeof contactData !== 'undefined' ? contactData : {},
      computeAuctionStatus: typeof computeAuctionStatus !== 'undefined' ? computeAuctionStatus : null
    };
  `, sandbox);
  return sandbox.__DATA__;
}

const AR_MAP = {
  'ا':'a','أ':'a','إ':'e','آ':'a','ب':'b','ت':'t','ث':'th','ج':'j','ح':'h','خ':'kh',
  'د':'d','ذ':'th','ر':'r','ز':'z','س':'s','ش':'sh','ص':'s','ض':'d','ط':'t','ظ':'z',
  'ع':'a','غ':'gh','ف':'f','ق':'q','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','و':'o',
  'ي':'y','ى':'a','ة':'h','ئ':'y','ؤ':'o','ء':''
};

const WORD_MAP = {
  'مزاد': 'mazad',
  'الشرقية': 'alsharqiyah',
  'الرياض': 'alriyadh',
  'مكة': 'makkah',
  'جدة': 'jeddah',
  'المدينة': 'almadinah',
  'الدمام': 'dammam',
  'أرض': 'land',
  'عمارة': 'building',
  'فيلا': 'villa',
  'شقة': 'apartment',
  'فندق': 'hotel'
};

function slugify(text) {
  if (!text) return '';
  let s = String(text).trim().toLowerCase();
  // word-level replacements first
  for (const [ar, en] of Object.entries(WORD_MAP)) {
    s = s.split(ar).join(` ${en} `);
  }
  s = s.replace(/لا/g, 'la');
  s = s.split('').map(ch => Object.prototype.hasOwnProperty.call(AR_MAP, ch) ? AR_MAP[ch] : ch).join('');
  s = s.replace(/&/g, '-and-');
  s = s.replace(/[^a-z0-9\-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  return s || 'item';
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function absUrl(relPath) {
  const clean = String(relPath || '').replace(/^\//, '').replace(/\\/g, '/');
  const encoded = clean.split('/').map(seg => encodeURIComponent(seg)).join('/');
  return BASE_URL.replace(/\/$/, '') + '/' + encoded;
}

function formatDeed(deed) { return String(deed ?? '').trim(); }
function isRealDeed(deed) { return /^[0-9]{5,}$/.test(formatDeed(deed)); }

function auctionSlug(auction) { return `${auction.id}-${slugify(auction.title || 'auction')}`; }
function auctionPath(auction) { return `auctions/${auctionSlug(auction)}.html`; }
function propertyPath(prop) {
  const deed = formatDeed(prop.deedNumber);
  if (isRealDeed(deed)) return `properties/${deed}.html`;
  return `properties/property-${prop.id}.html`;
}

function getStatus(computeAuctionStatus, auction) {
  if (typeof computeAuctionStatus === 'function') return computeAuctionStatus(auction);
  return auction.status || '';
}

function statusIsEnded(status) { return status === 'منتهي'; }
function statusIsLive(status) { return status === 'جاري'; }

function pageHead({ title, description, canonical, ogImage, type = 'website', extraMeta = '', jsonLd = null }) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeCanonical = escapeHtml(canonical);
  const safeOgImage = escapeHtml(ogImage);
  const jsonLdBlock = jsonLd ? `\n    <script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n    </script>` : '';
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <base href="../">
    <meta name="theme-color" content="#104459">
    <meta name="robots" content="index, follow">
    <meta name="author" content="وامر العقارية - Wameer Real Estate">

    <title>${safeTitle}</title>
    <meta name="description" content="${safeDesc}">
    <link rel="canonical" href="${safeCanonical}">

    <meta property="og:locale" content="ar_SA">
    <meta property="og:site_name" content="وامر العقارية - Wameer Real Estate">
    <meta property="og:title" content="${safeTitle}">
    <meta property="og:description" content="${safeDesc}">
    <meta property="og:image" content="${safeOgImage}">
    <meta property="og:url" content="${safeCanonical}">
    <meta property="og:type" content="${escapeHtml(type)}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${safeTitle}">
    <meta name="twitter:description" content="${safeDesc}">
    <meta name="twitter:image" content="${safeOgImage}">
${extraMeta}
    <link rel="icon" href="assets/logo/favicon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="assets/logo/wameer-logo.png">
    <link rel="preload" href="infath-fonts/RuaqArabic-Light.ttf" as="font" type="font/ttf" crossorigin>
    <link rel="preload" href="infath-fonts/RuaqArabic-Medium.ttf" as="font" type="font/ttf" crossorigin>
    <link rel="preload" href="infath-fonts/RuaqArabic-Bold.ttf" as="font" type="font/ttf" crossorigin>
    <link rel="preload" href="infath-fonts/LamaSans-Regular.otf" as="font" type="font/otf" crossorigin>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons/font/bootstrap-icons.css" rel="stylesheet">
    <link rel="stylesheet" href="css/style.css?v=12">
    <script>document.documentElement.classList.add('js');</script>${jsonLdBlock}
</head>`;
}

function headerHtml() {
  return `
    <!-- ============================ Header ============================ -->
    <header class="site-header">
        <div class="header-inner">
            <a class="brand" href="index.html" aria-label="وامر العقارية - Wameer Real Estate">
                    <img class="brand-logo" src="assets/logo/wameer-logo.png" alt="شعار وامر العقارية - Wameer Real Estate" width="140" height="42">
                </a>

            <nav class="nav-menu" id="mainNav" aria-label="القائمة الرئيسية">
                <a href="index.html">الرئيسية</a>
                <a href="auctions.html">المزادات</a>
                <!-- <a href="projects.html">مشاريعنا</a> -->
                <a href="about.html">من نحن</a>
                <a href="contact.html">تواصل معنا</a>
            </nav>

            <div class="header-actions">
                <a href="contact.html" class="btn btn-outline-light btn-header">تواصل معنا</a>
                <button class="mobile-toggle" type="button" aria-label="فتح القائمة" aria-controls="mainNav" aria-expanded="false">
                    <span></span><span></span><span></span>
                </button>
            </div>
        </div>
    </header>`;
}

function footerHtml() {
  return `
    <!-- ============================ Footer ============================ -->
    <footer class="site-footer">
        <div class="container">
            <div class="footer-grid">
                <div class="footer-brand">
                    <a class="brand" href="index.html" aria-label="وامر العقارية - Wameer Real Estate">
                    <img class="brand-logo" src="assets/logo/wameer-logo.png" alt="شعار وامر العقارية - Wameer Real Estate" width="140" height="42">
                </a>
                    <p>وامر العقارية شركة سعودية متخصصة في التسويق والتطوير العقاري وإدارة المزادات. نصنع الثقة لنكون مرجعك في الفرص العقارية.</p>
                    <div class="footer-social">
                        <a href="https://x.com/wameer_24" target="_blank" rel="noopener" aria-label="X"><i class="bi bi-twitter-x"></i></a>
                        <a href="#" aria-label="Instagram"><i class="bi bi-instagram"></i></a>
                        <a href="#" aria-label="LinkedIn"><i class="bi bi-linkedin"></i></a>
                    </div>
                </div>

                <div>
                    <h4 class="footer-title">روابط سريعة</h4>
                    <ul class="footer-links">
                        <li><a href="index.html">الرئيسية</a></li>
                        <li><a href="auctions.html">المزادات</a></li>
                        <!-- <li><a href="projects.html">مشاريعنا</a></li> -->
                        <li><a href="about.html">من نحن</a></li>
                    </ul>
                </div>

                <div>
                    <h4 class="footer-title">خدماتنا</h4>
                    <ul class="footer-links">
                        <li><a href="auctions.html">المزادات العقارية</a></li>
                        <!-- <li><a href="projects.html">التطوير العقاري</a></li> -->
                        <li><a href="contact.html">الاستشارات الاستثمارية</a></li>
                        <li><a href="contact.html">إدارة الأصول</a></li>
                    </ul>
                </div>

                <div>
                    <h4 class="footer-title">تواصل معنا</h4>
                    <ul class="footer-contact">
                        <li><i class="bi bi-geo-alt"></i><span>الرياض، المملكة العربية السعودية</span></li>
                        <li><i class="bi bi-telephone"></i><a href="tel:+966550444291" dir="ltr">+966 55 044 4291</a></li>
                        <li><i class="bi bi-envelope"></i><a href="mailto:info@wameer.com">info@wameer.com</a></li>
                        <li><i class="bi bi-patch-check"></i><span>رخصة فال: 1200026005</span></li>
                    </ul>
                </div>
            </div>

            <div class="footer-bottom">
                <span>© 2026 وامر العقارية. جميع الحقوق محفوظة.</span>
                <span class="latin">Building trust in every opportunity</span>
            </div>
        </div>
    </footer>`;
}

function buildAuctionPage(auction, properties, contactData, computeAuctionStatus) {
  const status = getStatus(computeAuctionStatus, auction);
  const aPath = auctionPath(auction);
  const canonical = absUrl(aPath);
  const ogImage = absUrl(auction.image || 'assets/images/development/aqaronaresidence1/hero.jpg');
  const title = `${auction.title} | مزاد عقاري في ${auction.location} | وامر العقارية`;
  const description = `تفاصيل ${auction.title} من وامر العقارية في ${auction.location}. ${auction.propertiesCount}، ${auction.type}، يبدأ ${auction.start} وينتهي ${auction.end}. تصفح عقارات المزاد وشارك بسهولة.`;

  const contact = contactData || {};
  const waNumber = String(contact.whatsapp || '+966550444291').replace(/\D/g, '');
  const phoneNumber = String(contact.phone || '+966550444291').replace(/\s/g, '');
  const whatsappLink = `https://wa.me/${waNumber}`;
  const phoneLink = `tel:${phoneNumber}`;
  const brochureLink = auction.brochureLink || '#';
  const participateLink = auction.participateLink || '#';
  const statusCls = statusIsEnded(status) ? 'is-ended' : (statusIsLive(status) ? '' : 'is-upcoming');
  const liveDot = statusIsLive(status) ? '<span class="dot" style="width:6px;height:6px;border-radius:50%;background:currentColor;"></span>' : '';

  const propertiesHTML = properties.length > 0
    ? properties.map((prop, index) => {
        const pPath = propertyPath(prop);
        const deed = formatDeed(prop.deedNumber);
        const propImg = (Array.isArray(prop.images) && prop.images.find(x=>x)) || prop.image || auction.image || '';
        const deedHtml = deed ? `<span class="prop-area deed"><i class="bi bi-file-earmark-text" aria-hidden="true"></i> صك رقم: <strong>${escapeHtml(deed)}</strong></span>` : '';
        return `
                    <article class="prop-card" data-reveal data-delay="${(index % 3) * 100}">
                        <a href="${escapeHtml(pPath)}" style="color:inherit;text-decoration:none;display:block;">
                        <div class="prop-img">
                            <img src="${escapeHtml(propImg)}" alt="${escapeHtml(prop.title)}" loading="lazy" decoding="async"
                                 onerror="this.onerror=null; this.src='${escapeHtml(auction.image || '')}';">
                        </div>
                        <div class="prop-content">
                            <h4>${escapeHtml(prop.title)}</h4>
                            <div class="prop-tags">
                                <span class="prop-area"><i class="bi bi-aspect-ratio" aria-hidden="true"></i> المساحة: ${escapeHtml(prop.area || '')}</span>
                                ${deedHtml}
                            </div>
                            <p class="prop-desc">${escapeHtml(prop.description || '')}</p>
                        </div>
                        </a>
                    </article>`;
      }).join('')
    : (statusIsEnded(status)
        ? '<p class="no-results">انتهى المزاد، نلقاكم في مزادات أخرى.</p>'
        : '<p class="no-results">سيتم إضافة تفاصيل العقارات قريباً.</p>');

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    "name": auction.title,
    "description": description,
    "startDate": auction.startDateISO || undefined,
    "endDate": auction.endDateISO || undefined,
    "eventStatus": statusIsEnded(status) ? "https://schema.org/EventScheduled" : "https://schema.org/EventScheduled",
    "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
    "location": {
      "@type": "Place",
      "name": auction.location,
      "address": { "@type": "PostalAddress", "addressLocality": auction.location, "addressCountry": "SA" }
    },
    "image": ogImage,
    "url": canonical,
    "organizer": {
      "@type": "RealEstateAgent",
      "name": "وامر العقارية",
      "alternateName": "Wameer Real Estate",
      "url": BASE_URL
    }
  };

  return pageHead({ title, description, canonical, ogImage, type: 'website', jsonLd }) + `
<body>
${headerHtml()}

    <main id="auction-dynamic-content">
        <!-- Auction hero -->
        <section class="auction-hero" style="background-image: url('${escapeHtml(auction.image || '')}');">
            <div class="container auction-hero-inner">
                <div class="auction-hero-brand" data-reveal style="display:flex;align-items:center;gap:18px;margin-bottom:1.2rem;">
                    <div class="auction-logo auction-logo--light" style="margin:0;flex:0 0 auto;line-height:0;">
                        <img src="assets/logo/auc.svg" alt="شعار المزاد" style="height:calc(clamp(1.6rem, 4.8vw, 3.4rem) * 2.44);width:auto;display:block;">
                    </div>
                    <div class="auction-hero-brand-text">
                        <div class="auction-hero-title" style="margin:0;padding-bottom:0.2em;font-size:clamp(1.6rem, 4.8vw, 3.4rem);">مزاد</div>
                        <h1 class="auction-hero-title" data-reveal data-delay="80" style="margin:0;font-size:clamp(1.6rem, 4.8vw, 3.4rem);">${escapeHtml(auction.title)}</h1>
                    </div>
                </div>
                <div class="auction-hero-meta" data-reveal data-delay="160">
                    <span class="hero-badge ${statusCls}">${liveDot}${escapeHtml(status)}</span>
                    <span><i class="bi bi-geo-alt"></i> ${escapeHtml(auction.location || '')}</span>
                    <span><i class="bi bi-buildings"></i> ${escapeHtml(auction.propertiesCount || '')}</span>
                </div>
                <div class="breadcrumb" data-reveal data-delay="220">
                    <a href="index.html">الرئيسية</a>
                    <span class="sep">/</span>
                    <a href="auctions.html">المزادات</a>
                    <span class="sep">/</span>
                    <span>${escapeHtml(auction.title)}</span>
                </div>
            </div>
        </section>

        <!-- Overview + actions -->
        <section class="auction-detail-wrapper">
            <div class="overview-card" data-reveal>
                <div class="overview-info">
                    <span class="eyebrow">Auction Overview</span>
                    <h2>معلومات المزاد</h2>
                    <div class="info-list">
                        <div class="info-item">
                            <strong>نوع المزاد</strong>
                            <span>${escapeHtml(auction.type || '')}</span>
                        </div>
                        <div class="info-item">
                            <strong>بداية المزاد</strong>
                            <span>${escapeHtml(auction.start || '')}</span>
                        </div>
                        <div class="info-item">
                            <strong>نهاية المزاد</strong>
                            <span>${escapeHtml(auction.end || '')}</span>
                        </div>
                        <div class="info-item">
                            <strong>الموقع</strong>
                            <span>${escapeHtml(auction.location || '')}</span>
                        </div>
                        <div class="info-item">
                            <strong>عدد العقارات</strong>
                            <span>${escapeHtml(auction.propertiesCount || '')}</span>
                        </div>
                    </div>
                    <div class="auction-note">
                        تُدار المزايدة عبر منصة إلكترونية معتمدة، ويتم تحديث بيانات العقارات
                        والمواعيد بشكل مستمر. ننصح بمراجعة كتيب المزاد قبل المشاركة.
                    </div>
                </div>

                <div class="overview-actions">
                    ${!statusIsEnded(status)
                      ? `<a href="${escapeHtml(participateLink)}" class="btn btn-auction btn-lg" ${participateLink !== '#' ? 'target="_blank" rel="noopener"' : ''}><i class="bi bi-hammer" aria-hidden="true"></i> المشاركة في المزاد</a>`
                      : `<button class="btn btn-lg btn-ended" disabled><i class="bi bi-lock" aria-hidden="true"></i> المزاد انتهى</button>`}
                    <a href="${escapeHtml(brochureLink)}" class="btn btn-auction-outline" ${brochureLink !== '#' ? 'target="_blank" rel="noopener"' : ''}><i class="bi bi-file-earmark-pdf" aria-hidden="true"></i> تحميل كتيب المزاد (PDF)</a>
                    <div class="action-buttons">
                        <a href="${escapeHtml(whatsappLink)}" target="_blank" rel="noopener" class="btn btn-whatsapp"><i class="bi bi-whatsapp" aria-hidden="true"></i> واتساب</a>
                        <a href="${escapeHtml(phoneLink)}" class="btn btn-call"><i class="bi bi-telephone" aria-hidden="true"></i> اتصال</a>
                    </div>
                </div>
            </div>

            <!-- Properties -->
            <div class="properties-section">
                <div class="properties-header" data-reveal>
                    <div>
                        <span class="eyebrow">Properties</span>
                        <h3>عقارات المزاد</h3>
                    </div>
                    <span class="properties-count">${properties.length} Properties</span>
                </div>
                <div class="props-grid">
                    ${propertiesHTML}
                </div>
            </div>
        </section>
    </main>
${footerHtml()}

    <script src="js/data.js?v=12"></script>
    <script src="js/main.js?v=12"></script>
</body>
</html>`;
}

function getPropertyImages(prop, auction) {
  const list = [];
  if (Array.isArray(prop.images)) {
    for (const img of prop.images) {
      if (typeof img === 'string' && img.trim()) list.push(img.trim());
    }
  }
  if (!list.length && typeof prop.image === 'string' && prop.image.trim()) list.push(prop.image.trim());
  if (!list.length && auction && auction.image) list.push(auction.image);
  return list.slice(0, 5);
}

function buildPropertyPage(prop, auction, allAuctionProps, contactData, computeAuctionStatus) {
  const status = getStatus(computeAuctionStatus, auction);
  const pPath = propertyPath(prop);
  const aPath = auctionPath(auction);
  const canonical = absUrl(pPath);
  const propImages = getPropertyImages(prop, auction);
  const primaryImage = propImages[0] || auction.image || 'assets/images/development/aqaronaresidence1/hero.jpg';
  const ogImage = absUrl(primaryImage);
  const deed = formatDeed(prop.deedNumber);
  const deedLabel = deed || `ID-${prop.id}`;
  const title = `${prop.title} رقم صك ${deedLabel} | ${auction.title} | وامر العقارية`;
  const description = `${prop.title} ضمن ${auction.title} في ${auction.location}. رقم الصك: ${deedLabel}. المساحة: ${prop.area || 'غير محددة'}. ${prop.description || ''}`.trim();

  const contact = contactData || {};
  const waNumber = String(contact.whatsapp || '+966550444291').replace(/\D/g, '');
  const phoneNumber = String(contact.phone || '+966550444291').replace(/\s/g, '');
  const whatsappLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(`استفسار عن ${prop.title} رقم صك ${deedLabel} ضمن ${auction.title}`)}`;
  const phoneLink = `tel:${phoneNumber}`;
  const brochureLink = auction.brochureLink || '#';
  const participateLink = auction.participateLink || '#';
  const statusCls = statusIsEnded(status) ? 'is-ended' : (statusIsLive(status) ? '' : 'is-upcoming');
  const liveDot = statusIsLive(status) ? '<span class="dot" style="width:6px;height:6px;border-radius:50%;background:currentColor;"></span>' : '';

  const otherProps = allAuctionProps.filter(p => p.id !== prop.id);
  const otherPropsHTML = otherProps.length > 0 ? otherProps.map((op, index) => {
    const opPath = propertyPath(op);
    const odeed = formatDeed(op.deedNumber);
    const opImg = (Array.isArray(op.images) && op.images.find(x=>x)) || op.image || auction.image || '';
    return `
                    <article class="prop-card" data-reveal data-delay="${(index % 3) * 100}">
                        <a href="${escapeHtml(opPath)}" style="color:inherit;text-decoration:none;display:block;">
                        <div class="prop-img">
                            <img src="${escapeHtml(opImg)}" alt="${escapeHtml(op.title)}" loading="lazy" decoding="async"
                                 onerror="this.onerror=null; this.src='${escapeHtml(auction.image || '')}';">
                        </div>
                        <div class="prop-content">
                            <h4>${escapeHtml(op.title)}</h4>
                            <div class="prop-tags">
                                <span class="prop-area"><i class="bi bi-aspect-ratio" aria-hidden="true"></i> المساحة: ${escapeHtml(op.area || '')}</span>
                                ${odeed ? `<span class="prop-area deed"><i class="bi bi-file-earmark-text" aria-hidden="true"></i> صك رقم: <strong>${escapeHtml(odeed)}</strong></span>` : ''}
                            </div>
                            <p class="prop-desc">${escapeHtml(op.description || '')}</p>
                        </div>
                        </a>
                    </article>`;
  }).join('') : '';

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "name": `${prop.title} - صك ${deedLabel}`,
    "description": description,
    "url": canonical,
    "image": ogImage,
    "identifier": {
      "@type": "PropertyValue",
      "name": "رقم الصك",
      "value": deedLabel
    },
    "address": {
      "@type": "PostalAddress",
      "addressLocality": auction.location,
      "addressCountry": "SA"
    },
    "offers": {
      "@type": "Offer",
      "url": canonical,
      "availability": statusIsEnded(status) ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
      "seller": {
        "@type": "RealEstateAgent",
        "name": "وامر العقارية",
        "alternateName": "Wameer Real Estate",
        "url": BASE_URL
      }
    }
  };

  const detailFields = [
    { label: 'نوع العقار', value: prop.title },
    { label: 'المساحة', value: prop.area },
    { label: 'رقم الصك', value: deedLabel },
    { label: 'الاستخدام', value: prop.usage },
    { label: 'الحي', value: prop.district },
    { label: 'المدينة', value: prop.city },
    { label: 'رقم المخطط', value: prop.planNumber },
    { label: 'رقم القطعة', value: prop.plotNumber },
    { label: 'شحن المحفظة', value: prop.walletCharge },
    { label: 'رقم طلب التنفيذ', value: prop.executionRequestNumber },
  ].filter(f => String(f.value ?? '').trim() !== '');

  const detailsHTML = detailFields.map(f => `
                        <div class="info-item">
                            <strong>${escapeHtml(f.label)}</strong>
                            <span>${escapeHtml(String(f.value))}</span>
                        </div>`).join('');

  const galleryId = `prop-gallery-${prop.id}`;
  const galleryHTML = propImages.length ? `
                    <div class="prop-gallery" id="${galleryId}" data-gallery style="margin:0 0 1.5rem 0;">
                        <div class="prop-gallery-viewport" style="position:relative;overflow:hidden;background:#0b2230;aspect-ratio:16/9;">
                            ${propImages.map((img, i) => `
                            <img src="${escapeHtml(img)}" alt="${escapeHtml(prop.title)} - صورة ${i + 1}" data-gallery-slide loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async"
                                 style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:${i === 0 ? '1' : '0'};transition:opacity .45s ease;${i === 0 ? '' : 'pointer-events:none;'}">`).join('')}
                            ${propImages.length > 1 ? `
                            <button type="button" data-gallery-prev aria-label="الصورة السابقة" style="position:absolute;top:50%;right:12px;transform:translateY(-50%);width:42px;height:42px;border:0;border-radius:50%;background:rgba(0,0,0,.45);color:#fff;cursor:pointer;font-size:20px;line-height:1;z-index:2;">&#8249;</button>
                            <button type="button" data-gallery-next aria-label="الصورة التالية" style="position:absolute;top:50%;left:12px;transform:translateY(-50%);width:42px;height:42px;border:0;border-radius:50%;background:rgba(0,0,0,.45);color:#fff;cursor:pointer;font-size:20px;line-height:1;z-index:2;">&#8250;</button>
                            <div data-gallery-counter style="position:absolute;bottom:12px;left:12px;background:rgba(0,0,0,.45);color:#fff;padding:4px 10px;border-radius:999px;font-size:12px;z-index:2;">1 / ${propImages.length}</div>` : ''}
                        </div>
                        ${propImages.length > 1 ? `
                        <div style="display:flex;justify-content:center;gap:8px;margin-top:10px;">
                            ${propImages.map((_, i) => `<button type="button" data-gallery-dot="${i}" aria-label="صورة ${i + 1}" style="width:8px;height:8px;border-radius:50%;border:0;padding:0;background:${i === 0 ? '#0f6f78' : '#cfd8dc'};cursor:pointer;"></button>`).join('')}
                        </div>` : ''}
                    </div>` : '';

  return pageHead({ title, description, canonical, ogImage, type: 'website', jsonLd }) + `
<body>
${headerHtml()}

    <main id="auction-dynamic-content">
        <!-- Property hero -->
        <section class="auction-hero">
            <div class="container auction-hero-inner">
                <div class="auction-hero-brand" data-reveal style="display:flex;align-items:center;gap:18px;margin-bottom:1.2rem;">
                    <div class="auction-logo auction-logo--light" style="margin:0;flex:0 0 auto;line-height:0;">
                        <img src="assets/logo/auc.svg" alt="شعار المزاد" style="height:calc(clamp(1.6rem, 4.8vw, 3.4rem) * 2.44);width:auto;display:block;">
                    </div>
                    <div class="auction-hero-brand-text">
                        <div class="auction-hero-title" style="margin:0;padding-bottom:0.2em;font-size:clamp(1.6rem, 4.8vw, 3.4rem);">مزاد</div>
                        <h1 class="auction-hero-title" data-reveal data-delay="80" style="margin:0;font-size:clamp(1.6rem, 4.8vw, 3.4rem);">${escapeHtml(auction.title)}</h1>
                    </div>
                </div>
                <p class="auction-hero-title" data-reveal data-delay="120" style="margin:0 0 1.2rem 0;font-size:clamp(1.1rem,2.8vw,1.8rem);">${escapeHtml(prop.title)} - صك رقم ${escapeHtml(deedLabel)}</p>
                <div class="auction-hero-meta" data-reveal data-delay="160">
                    <span class="hero-badge ${statusCls}">${liveDot}${escapeHtml(status)}</span>
                    <span><i class="bi bi-geo-alt"></i> ${escapeHtml(auction.location || '')}</span>
                    <span><i class="bi bi-aspect-ratio"></i> ${escapeHtml(prop.area || '')}</span>
                </div>
                <div class="breadcrumb" data-reveal data-delay="220">
                    <a href="index.html">الرئيسية</a>
                    <span class="sep">/</span>
                    <a href="auctions.html">المزادات</a>
                    <span class="sep">/</span>
                    <a href="${escapeHtml(aPath)}">${escapeHtml(auction.title)}</a>
                    <span class="sep">/</span>
                    <span>صك ${escapeHtml(deedLabel)}</span>
                </div>
            </div>
        </section>

        <!-- Property details + actions -->
        <section class="auction-detail-wrapper">
            <div class="overview-card" data-reveal>
                <div class="overview-info">
                    <span class="eyebrow">Property Details</span>
                    <h2>تفاصيل العقار</h2>
                    ${galleryHTML}
                    <div class="info-list">
                        ${detailsHTML}
                    </div>
                    <div class="auction-note">
                        ${escapeHtml(prop.description || '')}
                        <br>
                        <span style="display:inline-block;margin-top:10px;">رقم الصك: <strong>${escapeHtml(deedLabel)}</strong> — تابع لـ <a href="${escapeHtml(aPath)}" style="color:inherit;text-decoration:underline;">${escapeHtml(auction.title)}</a> في ${escapeHtml(auction.location || '')}.</span>
                    </div>
                </div>

                <div class="overview-actions">
                    ${!statusIsEnded(status)
                      ? `<a href="${escapeHtml(participateLink)}" class="btn btn-auction btn-lg" ${participateLink !== '#' ? 'target="_blank" rel="noopener"' : ''}><i class="bi bi-hammer" aria-hidden="true"></i> المشاركة في المزاد</a>`
                      : `<button class="btn btn-lg btn-ended" disabled><i class="bi bi-lock" aria-hidden="true"></i> المزاد انتهى</button>`}
                    <a href="${escapeHtml(brochureLink)}" class="btn btn-auction-outline" ${brochureLink !== '#' ? 'target="_blank" rel="noopener"' : ''}><i class="bi bi-file-earmark-pdf" aria-hidden="true"></i> تحميل كتيب المزاد (PDF)</a>
                    <div class="action-buttons">
                        <a href="${escapeHtml(whatsappLink)}" target="_blank" rel="noopener" class="btn btn-whatsapp"><i class="bi bi-whatsapp" aria-hidden="true"></i> واتساب</a>
                        <a href="${escapeHtml(phoneLink)}" class="btn btn-call"><i class="bi bi-telephone" aria-hidden="true"></i> اتصال</a>
                    </div>
                </div>
            </div>

            ${otherPropsHTML ? `
            <!-- Other properties -->
            <div class="properties-section">
                <div class="properties-header" data-reveal>
                    <div>
                        <span class="eyebrow">More Properties</span>
                        <h3>عقارات أخرى في ${escapeHtml(auction.title)}</h3>
                    </div>
                    <span class="properties-count">${otherProps.length} Properties</span>
                </div>
                <div class="props-grid">
                    ${otherPropsHTML}
                </div>
            </div>` : ''}
        </section>
    </main>
${footerHtml()}

    <script src="js/data.js?v=12"></script>
    <script src="js/main.js?v=12"></script>
    <script>
    (function(){
      document.querySelectorAll('[data-gallery]').forEach(function(g){
        var slides=g.querySelectorAll('[data-gallery-slide]');
        var dots=g.querySelectorAll('[data-gallery-dot]');
        var prev=g.querySelector('[data-gallery-prev]');
        var next=g.querySelector('[data-gallery-next]');
        var counter=g.querySelector('[data-gallery-counter]');
        if(!slides.length) return;
        var i=0;
        function show(n){
          i=(n+slides.length)%slides.length;
          slides.forEach(function(s,idx){ s.style.opacity=idx===i?'1':'0'; s.style.pointerEvents=idx===i?'auto':'none'; });
          dots.forEach(function(d,idx){ d.style.background=idx===i?'#0f6f78':'#cfd8dc'; });
          if(counter) counter.textContent=(i+1)+' / '+slides.length;
        }
        if(prev) prev.addEventListener('click', function(){ show(i-1); });
        if(next) next.addEventListener('click', function(){ show(i+1); });
        dots.forEach(function(d){ d.addEventListener('click', function(){ show(parseInt(d.getAttribute('data-gallery-dot'),10)||0); }); });
      });
    })();
    </script>
</body>
</html>`;
}

function updateAuctionDetailsRedirect(auctionMap) {
  const file = path.join(ROOT, 'auction-details.html');
  let html = fs.readFileSync(file, 'utf8');
  const start = '/* STATIC_AUCTION_REDIRECT_START */';
  const end = '/* STATIC_AUCTION_REDIRECT_END */';
  const block = `${start}
            const STATIC_AUCTION_PAGES = ${JSON.stringify(auctionMap, null, 16)};
            if (STATIC_AUCTION_PAGES[auctionId]) {
                window.location.replace(STATIC_AUCTION_PAGES[auctionId] + window.location.hash);
                return;
            }
            ${end}`;

  if (html.includes(start) && html.includes(end)) {
    const re = new RegExp(/\/\* STATIC_AUCTION_REDIRECT_START \*\/[\s\S]*?\/\* STATIC_AUCTION_REDIRECT_END \*\//);
    html = html.replace(re, block);
  } else {
    // Insert after auctionId is resolved
    const needle = "const auctionId = urlParams.get('id') ? parseInt(urlParams.get('id'), 10) : fallbackId;";
    if (!html.includes(needle)) throw new Error('Could not find auctionId line in auction-details.html');
    html = html.replace(needle, needle + '\n\n' + block);
  }
  fs.writeFileSync(file, html, 'utf8');
  console.log('updated: auction-details.html (redirect map)');
}

function updateDataAuctionUrls(auctions) {
  const file = path.join(ROOT, 'js/data.js');
  let src = fs.readFileSync(file, 'utf8');
  for (const a of auctions) {
    const newUrl = auctionPath(a);
    // replace url for this auction id block by targeting the specific id's url line
    // pattern: id: <id>, ... url: "...", 
    const idPattern = new RegExp(`(id:\\s*${a.id}[\\s\\S]*?url:\\s*)(["'])([^"']*)(["'])`);
    if (idPattern.test(src)) {
      src = src.replace(idPattern, `$1$2${newUrl}$4`);
    }
  }
  fs.writeFileSync(file, src, 'utf8');
  console.log('updated: js/data.js (auction urls)');
}

function generateSitemap(urls) {
  const now = new Date().toISOString().split('T')[0];
  const items = urls.map(u => `  <url>\n    <loc>${escapeHtml(u.loc)}</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>${u.changefreq || 'weekly'}</changefreq>\n    <priority>${u.priority || '0.7'}</priority>\n  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;
}

function generateRobots() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${BASE_URL}/sitemap.xml\n`;
}

function main() {
  const data = loadData();
  const { auctionsData, auctionPropertiesData, contactData, computeAuctionStatus } = data;

  // Recompute statuses at build time for static content (pages also include dates; status is indicative)
  auctionsData.forEach(a => { a.status = getStatus(computeAuctionStatus, a); });

  const auctionMap = {};
  const sitemapUrls = [
    { loc: absUrl('index.html'), changefreq: 'weekly', priority: '1.0' },
    { loc: absUrl('auctions.html'), changefreq: 'daily', priority: '0.9' },
    { loc: absUrl('about.html'), changefreq: 'monthly', priority: '0.6' },
    { loc: absUrl('contact.html'), changefreq: 'monthly', priority: '0.6' },
  ];

  for (const auction of auctionsData) {
    const aPath = auctionPath(auction);
    auctionMap[auction.id] = aPath;
    const props = auctionPropertiesData.filter(p => p.auctionId === auction.id);
    const html = buildAuctionPage(auction, props, contactData, computeAuctionStatus);
    write(aPath, html);
    sitemapUrls.push({ loc: absUrl(aPath), changefreq: 'daily', priority: '0.9' });

    for (const prop of props) {
      const pPath = propertyPath(prop);
      const pHtml = buildPropertyPage(prop, auction, props, contactData, computeAuctionStatus);
      write(pPath, pHtml);
      sitemapUrls.push({ loc: absUrl(pPath), changefreq: 'weekly', priority: '0.8' });
    }
  }

  updateAuctionDetailsRedirect(auctionMap);
  updateDataAuctionUrls(auctionsData);
  write('sitemap.xml', generateSitemap(sitemapUrls));
  write('robots.txt', generateRobots());

  console.log('\nDone.');
  console.log('Auctions:', auctionsData.length);
  console.log('Properties:', auctionPropertiesData.length);
}

main();
