// NRMCA CTME educational videos from Mahmoud's YouTube channel (@Geo_MH23).
// id: YouTube video id. badge: chapter/part label as printed in the video title.
// t: video title verbatim. d: duration in seconds.
export const CHANNEL_URL = 'https://www.youtube.com/@Geo_MH23';
export const VIDEOS_FULL = [
  { id: 'pp-CLe8NHcI', badge: 'الفصل ١', t: 'أساسيات الخرسانة عالية الجودة شرح كامل | الفصل ١', d: 2099 },
  { id: 'FtQoERXYFk4', badge: 'الفصل ٢', t: 'الأسمنت البورتلاندي والمخلوط شرح كامل | الفصل ٢', d: 2186 },
  { id: 'aCLBs9ziZsA', badge: 'الفصل ٣', t: 'الرماد المتطاير والبوزولانات الطبيعية في الخرسانة | شرح كامل | الفصل ٣', d: 1711 },
  { id: 'pQlK7iAwS4E', badge: 'الفصل ٤', t: 'الأسمنت الخبثي شرح كامل | الفصل ٤', d: 1213 },
  { id: 'VGIiz3nslYk', badge: 'الفصل ٥', t: 'دخان السيليكا بيقوّي الخرسانة إزاي؟ شرح كامل | الفصل ٥', d: 814 },
  { id: '8XiTHkzA-WE', badge: 'الفصل ٦', t: 'الإماهة والمسامية والنفاذية في الخرسانة | شرح كامل | الفصل ٦', d: 938 },
  { id: 'zrIurxUbpBE', badge: 'الفصل ٧', t: 'الركام في الخرسانة ومواصفات ASTM C33 والاختبارات | شرح كامل | الفصل ٧', d: 1676 },
  { id: 'uNSxapvNdQc', badge: 'الفصل ٨', t: 'طرق اختبار الركام والحسابات: تحليل المناخل والكثافة والتآكل | شرح كامل | الفصل ٨', d: 1747 },
  { id: '-9txqtiezWQ', badge: 'الفصل ٩', t: 'الإضافات الكيميائية للخرسانة: الملدنات والمؤخرات والمسرعات ومدخلات الهواء | شرح كامل | الفصل ٩', d: 2312 },
  { id: 'KixMB4rjXIo', badge: 'الفصل ١٠', t: 'تناسب الخلطات الخرسانية | تصميم الميكس خطوة خطوة بمثال محلول | شرح كامل | الفصل ١٠', d: 1678 },
  { id: 'b_Wc4tpMbis', badge: 'الفصل ١٢', t: 'الانكماش والتشقق في الخرسانة شرح كامل | الفصل ١٢', d: 892 },
  { id: 'Gi4RFOdSS5M', badge: 'الفصل ١٣', t: 'الأساليب الإحصائية الأساسية للخرسانة شرح كامل | الفصل ١٣', d: 1015 },
  { id: '60HIDIUJAac', badge: 'الفصل ١٤', t: 'متطلبات الكود ACI للخرسانة شرح كامل | الفصل ١٤', d: 1005 },
  { id: 'xjInrWK0ZR0', badge: 'الفصل ١٥', t: 'اختبارات الخرسانة الطازجة السبعة | ASTM C31 إلى C1064 | شرح كامل | الفصل ١٥', d: 970 },
  { id: 'rUjEt_EXt9Q', badge: 'الفصل ١٦', t: 'اختبار الخرسانة المتصلدة | ACI 318 + ASTM C39 وC42 | شرح كامل | الفصل ١٦', d: 1209 },
  { id: 'hW1PFfIQgb4', badge: 'الفصل ١٧', t: 'إجراءات مراقبة الجودة للخرسانة الجاهزة | QC Plan وASTM C94 | شرح كامل | الفصل ١٧', d: 1443 },
  { id: 'T7S8WRNiFCA', badge: 'الفصل ١٨', t: 'المناولة والصب والتشطيب للخرسانة | معدات الصب وقواعد التشطيب وأرقام F | شرح كامل | الفصل ١٨', d: 1529 },
  { id: 'JhNT8hIgkWY', badge: 'الفصل ١٩', t: 'الخرسانة في الطقس القاسي | الصب في الحر والبرد وتبريد الخلطة بالثلج والنيتروجين| شرح كامل | الفصل ١٩', d: 1153 },
  { id: '7ChwD5orR-g', badge: 'الفصل ٢٠', t: 'أساسيات الديمومة للخرسانة | تآكل الحديد والكربنة والكلوريدات والهجوم الكبريتي | شرح كامل | الفصل ٢٠', d: 1434 }
];
// Full-chapter videos only; the short clips were removed per Mahmoud's decision (Dec 6, 2026).
// Newest uploads first (channel order as of Dec 6, 2026) for the home strip.
export const VIDEOS_HOME = ['KixMB4rjXIo', '7ChwD5orR-g', 'JhNT8hIgkWY'].map(id => VIDEOS_FULL.find(v => v.id === id));
