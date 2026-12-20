// js/data.js

// 1. بيانات إحصائيات الشركة
const companyStats = [
    { value: 50, prefix: "+", label: "مزادًا عقاريًا تم تنفيذه" },
    { value: 1.5, prefix: "", suffix: "B+", label: "قيمة مزادات مُدارة (ريال)" },
    { value: 22, prefix: "", label: "وحدة سكنية قيد التطوير" },
    { value: 2, prefix: "", label: "مشروعًا عقاريًا" }
];

// 3. بيانات التواصل الخاصة بالشركة
const contactData = {
    phone: "+966550444291",
    email: "info@wameer.com",
    address: "الرياض - حي شبرا - مخرج 25، المملكة العربية السعودية",
    whatsapp: "+966550444291",
    falLicense: "1200026005",
    social: {
        x: "https://x.com/wameer_24",
        // linkedin: "[رابط LinkedIn]",
        // instagram: "[رابط Instagram]"
    }
};

////////////////////////////////////////////////////////////////////////////////
////////////////////////////////////////////////////////////////////////////////
////////////////////////////////////////////////////////////////////////////////


// 2. بيانات المزادات الأساسية
const auctionsData = [
    {
        id: 3,
        title: "جواهر المدينة",
        location: "المدينة المنورة",
        propertiesCount: "4 عقارات",
        type: "مزاد إلكتروني",
        image: "assets/images/auctions/aradi-almadinah/main.jfif",
        url: "auctions/3-joahr-almadinah.html",
        // ... باقي البيانات
        start: "07 يناير 2025 | 09:00 صباحا",
        end: "09 يناير 2025 | 18:00 مساءً",
        // الأسطر المسؤولة عن الأتمتة:
        startDateISO: "2027-01-07T09:00:00", // وقت البداية
        endDateISO: "2027-01-09T18:00:00",   // وقت النهاية
        brochureLink: "#", // رابط الكتيب الخاص بجدة
        participateLink: "#" // رابط المشاركة الخاص بجدة
    },
    {
        id: 2,
        title: "كنوز المدينة",
        location: "المدينة المنورة",
        propertiesCount: "4 عقارات",
        type: "مزاد إلكتروني",
        image: "assets/images/auctions/aradi-almadinah/main.jfif",
        url: "auctions/2-knoz-almadinah.html",
        // ... باقي البيانات
        start: "20 ديسمبر 2025 | 09:00 صباحا",
        end: "31 ديسمبر 2025 | 18:00 مساءً",
        // الأسطر المسؤولة عن الأتمتة:
        startDateISO: "2026-12-20T09:00:00", // وقت البداية
        endDateISO: "2026-12-31T18:00:00",   // وقت النهاية
        brochureLink: "#", // رابط الكتيب الخاص بجدة
        participateLink: "#" // رابط المشاركة الخاص بجدة
    },
    {
        id: 1,
        title: "أراضي المدينة",
        location: "المدينة المنورة",
        propertiesCount: "4 عقارات",
        type: "مزاد إلكتروني",
        image: "assets/images/auctions/aradi-almadinah/main.jfif",
        url: "auctions/1-arady-almadinah.html",
        // ... باقي البيانات
        start: "07 ديسمبر 2025 | 09:00 صباحا",
        end: "09 ديسمبر 2025 | 18:00 مساءً",
        // الأسطر المسؤولة عن الأتمتة:
        startDateISO: "2025-12-07T09:00:00", // وقت البداية
        endDateISO: "2025-12-09T18:00:00",   // وقت النهاية
        brochureLink: "#", // رابط الكتيب الخاص بجدة
        participateLink: "#" // رابط المشاركة الخاص بجدة
    }
];

/* Single source of truth for auction status.
   Previously each page calculated (or forgot to calculate) this itself,
   which is why auction detail pages rendered an "undefined" badge. */
function computeAuctionStatus(auction, now = new Date()) {
    if (!auction) return '';

    if (auction.startDateISO && auction.endDateISO) {
        const startDate = new Date(auction.startDateISO);
        const endDate = new Date(auction.endDateISO);

        if (now < startDate) return 'قريبًا';
        if (now <= endDate) return 'جاري';
        return 'منتهي';
    }

    return auction.status || '';
}

auctionsData.forEach((auction) => {
    auction.status = computeAuctionStatus(auction);
});


// 4. بيانات العقارات التابعة لكل مزاد
const auctionPropertiesData = [
    ////////////////////////////////
    ///// مزاد أراضي المدينة ///////////
    ////////////////////////////////

    {
        id: 201,
        auctionId: 2,
        title: "أرض", // نوع العقار
        area: "200.54 متر مربع", // المساحة
        deedNumber: "123456789", // رقم الصك
        usage: "سكني تجاري", // الاستخدام
        district: "العنابس", // الحي
        city: "المدينة المنورة", // المدينة
        planNumber: "2525", // رقم المخطط
        plotNumber: "555", // رقم القطعة
        walletCharge: "100,000 ر.س", // شحن المحفظة
        executionRequestNumber: "", // رقم طلب التنفيذ
        description: "تفاصيل العقار.",
        images: [
            "assets/images/auctions/aradi-almadinah/1.jpg",
            "assets/images/auctions/aradi-almadinah/2.jpg",
            "assets/images/auctions/aradi-almadinah/3.jpg",
            "assets/images/auctions/aradi-almadinah/4.jpg",
        ]
    },
    {
        id: 202,
        auctionId: 1,
        title: "أرض", // نوع العقار
        area: "200.54 متر مربع", // المساحة
        deedNumber: "12345678", // رقم الصك
        usage: "", // الاستخدام
        district: "", // الحي
        city: "المدينة المنورة", // المدينة
        planNumber: "", // رقم المخطط
        plotNumber: "", // رقم القطعة
        walletCharge: "", // شحن المحفظة
        executionRequestNumber: "", // رقم طلب التنفيذ
        description: "تفاصيل العقار.",
        images: [
            "assets/images/auctions/aradi-almadinah/1.jpg",
            "assets/images/auctions/aradi-almadinah/2.jpg",
            "assets/images/auctions/aradi-almadinah/3.jpg",
            "assets/images/auctions/aradi-almadinah/4.jpg",
        ]
    },
    {
        id: 203,
        auctionId: 3,
        title: "أرض", // نوع العقار
        area: "200.54 متر مربع", // المساحة
        deedNumber: "1234567", // رقم الصك
        usage: "", // الاستخدام
        district: "", // الحي
        city: "المدينة المنورة", // المدينة
        planNumber: "", // رقم المخطط
        plotNumber: "", // رقم القطعة
        walletCharge: "", // شحن المحفظة
        executionRequestNumber: "", // رقم طلب التنفيذ
        description: "تفاصيل العقار.",
        images: [
            "assets/images/auctions/aradi-almadinah/1.jpg",
            "assets/images/auctions/aradi-almadinah/2.jpg",
            "assets/images/auctions/aradi-almadinah/3.jpg",
            "assets/images/auctions/aradi-almadinah/4.jpg",
        ]
    },
    {
        id: 204,
        auctionId: 1,
        title: "أرض", // نوع العقار
        area: "200.54 متر مربع", // المساحة
        deedNumber: "123456", // رقم الصك
        usage: "", // الاستخدام
        district: "", // الحي
        city: "المدينة المنورة", // المدينة
        planNumber: "", // رقم المخطط
        plotNumber: "", // رقم القطعة
        walletCharge: "", // شحن المحفظة
        executionRequestNumber: "", // رقم طلب التنفيذ
        description: "تفاصيل العقار.",
        images: [
            "assets/images/auctions/aradi-almadinah/1.jpg",
            "assets/images/auctions/aradi-almadinah/2.jpg",
            "assets/images/auctions/aradi-almadinah/3.jpg",
            "assets/images/auctions/aradi-almadinah/4.jpg",
        ]
    }

]



////////////////////////////////////////////////////////////////////////////////
////////////////////////////////////////////////////////////////////////////////
////////////////////////////////////////////////////////////////////////////////


// 5. بيانات المشاريع التطويرية
const projectsData = [
    {
        id: 1,
        title: "Building 1",
        location: "الرياض - حي العليا",
        type: "سكني ذكي",
        unitsCount: "10 وحدات سكنية",
        status: "بدأ البيع",
        brandColor: "#C6A664",
        image: "assets/images/development/aqaronaresidence1/residence-01.jpg",
        url: "project-details.html?id=1",
        description: "مساحات سكنية صُممت لتمنحك تجربة حياة مختلفة. يجمع المشروع بين جودة التصميم وقيمة الموقع.",
        brochureLink: "#",
        locationMapLink: "#",
        whatsappNumber: "+966550444291",
        // الأسطر الجديدة للمميزات البارزة في الصفحة الرئيسية
        features: ["Smart Entry", "Private Parking", "Double Glazing", "Wide Windows"]
    },
];

// 6. بيانات الوحدات السكنية التابعة لكل مشروع
const projectUnitsData = [
    {
        id: 201,
        projectId: 1, // يتبع لمشروع وامر العقارية Residence 1 (id: 1)
        title: "وحدة رقم 01 - الدور الأرضي",
        type: "شقة سكنية",
        area: "170 م²",
        bedrooms: "3 غرف نوم",
        bathrooms: "3 دورات مياه",
        price: "450,000",
        status: "محجوزة", // متاحة | محجوزة | مباعة
        image: "assets/images/development/aqaronaresidence1/residence-01.jpg",
        features: "دخول ذكي | موقف خاص",
        unitPosition: 1 // <-- أضف هذا السطر (مثلاً 3 تعني أسفل اليمين كما في صورتك)
    },
    {
        id: 202,
        projectId: 1, // يتبع لمشروع وامر العقارية Residence 1 (id: 1)
        title: "وحدة رقم 02 - الدور الأرضي",
        type: "شقة سكنية",
        area: "180 م²",
        bedrooms: "3 غرف نوم",
        bathrooms: "3 دورات مياه",
        price: "480,000",
        status: "محجوزة", // متاحة | محجوزة | مباعة
        image: "assets/images/development/aqaronaresidence1/residence-01.jpg",
        features: "دخول ذكي | موقف خاص",
        unitPosition: 2 // <-- أضف هذا السطر (مثلاً 3 تعني أسفل اليمين كما في صورتك)
    },
    {
        id: 203,
        projectId: 1, // يتبع لمشروع وامر العقارية Residence 1 (id: 1)
        title: "وحدة رقم 03 - الدور الأرضي",
        type: "شقة سكنية",
        area: "170 م²",
        bedrooms: "3 غرف نوم",
        bathrooms: "3 دورات مياه",
        price: "450,000",
        status: "محجوزة", // متاحة | محجوزة | مباعة
        image: "assets/images/development/aqaronaresidence1/residence-01.jpg",
        features: "دخول ذكي | موقف خاص",
        unitPosition: 3 // <-- أضف هذا السطر (مثلاً 3 تعني أسفل اليمين كما في صورتك)
    },
    {
        id: 204,
        projectId: 1, // يتبع لمشروع وامر العقارية Residence 1 (id: 1)
        title: "وحدة رقم 04 - الدور الأرضي",
        type: "شقة سكنية",
        area: "180 م²",
        bedrooms: "3 غرف نوم",
        bathrooms: "3 دورات مياه",
        price: "480,000",
        status: "محجوزة", // متاحة | محجوزة | مباعة
        image: "assets/images/development/aqaronaresidence1/residence-01.jpg",
        features: "دخول ذكي | موقف خاص",
        unitPosition: 4 // <-- أضف هذا السطر (مثلاً 3 تعني أسفل اليمين كما في صورتك)
    },
    {
        id: 205,
        projectId: 1, // يتبع لمشروع وامر العقارية Residence 1 (id: 1)
        title: "وحدة رقم 05 - الدور الأول",
        type: "شقة سكنية",
        area: "170 م²",
        bedrooms: "3 غرف نوم",
        bathrooms: "3 دورات مياه",
        price: "450,000",
        status: "مباعة", // متاحة | محجوزة | مباعة
        image: "assets/images/development/aqaronaresidence1/residence-01.jpg",
        features: "دخول ذكي | موقف خاص",
        unitPosition: 1 // <-- أضف هذا السطر (مثلاً 3 تعني أسفل اليمين كما في صورتك)
    },
    {
        id: 206,
        projectId: 1, // يتبع لمشروع وامر العقارية Residence 1 (id: 1)
        title: "وحدة رقم 06 - الدور الأول",
        type: "شقة سكنية",
        area: "180 م²",
        bedrooms: "3 غرف نوم",
        bathrooms: "3 دورات مياه",
        price: "480,000",
        status: "متاحة", // متاحة | محجوزة | مباعة
        image: "assets/images/development/aqaronaresidence1/residence-01.jpg",
        features: "دخول ذكي | موقف خاص",
        unitPosition: 2 // <-- أضف هذا السطر (مثلاً 3 تعني أسفل اليمين كما في صورتك)
    },
    {
        id: 207,
        projectId: 1, // يتبع لمشروع وامر العقارية Residence 1 (id: 1)
        title: "وحدة رقم 07 - الدور الأول",
        type: "شقة سكنية",
        area: "170 م²",
        bedrooms: "3 غرف نوم",
        bathrooms: "3 دورات مياه",
        price: "450,000",
        status: "مباعة", // متاحة | محجوزة | مباعة
        image: "assets/images/development/aqaronaresidence1/residence-01.jpg",
        features: "دخول ذكي | موقف خاص",
        unitPosition: 3 // <-- أضف هذا السطر (مثلاً 3 تعني أسفل اليمين كما في صورتك)
    },
    {
        id: 208,
        projectId: 1, // يتبع لمشروع وامر العقارية Residence 1 (id: 1)
        title: "وحدة رقم 08 - الدور الأول",
        type: "شقة سكنية",
        area: "180 م²",
        bedrooms: "3 غرف نوم",
        bathrooms: "3 دورات مياه",
        price: "480,000",
        status: "متاحة", // متاحة | محجوزة | مباعة
        image: "assets/images/development/aqaronaresidence1/residence-01.jpg",
        features: "دخول ذكي | موقف خاص",
        unitPosition: 4 // <-- أضف هذا السطر (مثلاً 3 تعني أسفل اليمين كما في صورتك)
    },
    {
        id: 209,
        projectId: 1, // يتبع لمشروع وامر العقارية Residence 1 (id: 1)
        title: "وحدة رقم 09 - الدور الثاني",
        type: "شقة سكنية",
        area: "149 م²",
        bedrooms: "3 غرف نوم",
        bathrooms: "3 دورات مياه",
        price: "450,000",
        status: "مباعة", // متاحة | محجوزة | مباعة
        image: "assets/images/development/aqaronaresidence1/residence-01.jpg",
        features: "دخول ذكي | موقف خاص",
        unitPosition: 1 // <-- أضف هذا السطر (مثلاً 3 تعني أسفل اليمين كما في صورتك)
    },
    {
        id: 210,
        projectId: 1, // يتبع لمشروع وامر العقارية Residence 1 (id: 1)
        title: "وحدة رقم 10 - الدور الثاني",
        type: "شقة سكنية",
        area: "155 م²",
        bedrooms: "3 غرف نوم",
        bathrooms: "3 دورات مياه",
        price: "480,000",
        status: "متاحة", // متاحة | محجوزة | مباعة
        image: "assets/images/development/aqaronaresidence1/residence-01.jpg",
        features: "دخول ذكي | موقف خاص",
        unitPosition: [3,4]
    }
];