{
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const view = $('#view'), modal = $('#modal'), toastEl = $('#toast');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone = o => JSON.parse(JSON.stringify(o ?? null));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const digits = s => String(s ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const num = n => Number(n || 0).toLocaleString('en-US');
const col = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#7a8a80';
const okId = s => /^[\w.~:@+-]{1,200}$/.test(String(s || ''));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fmtDay = v => { if (!v) return ''; const d = typeof v === 'number' ? new Date(v) : new Date(v + 'T00:00:00'); return isNaN(d) ? String(v) : d.toLocaleDateString('ar-EG-u-nu-latn', {day: 'numeric', month: 'short', year: 'numeric'}); };
const fmtTime = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleString('ar-EG-u-nu-latn', {day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit'}); };

const GOVS = ['القاهرة','الجيزة','الإسكندرية','القليوبية','الشرقية','الدقهلية','الغربية','المنوفية','البحيرة','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح','شمال سيناء','جنوب سيناء'];
const WORK_GOVS = ['البحيرة', 'أسوان', 'شمال سيناء'];
const NIDGOV = {'01':'القاهرة','02':'الإسكندرية','03':'بورسعيد','04':'السويس','11':'دمياط','12':'الدقهلية','13':'الشرقية','14':'القليوبية','15':'كفر الشيخ','16':'الغربية','17':'المنوفية','18':'البحيرة','19':'الإسماعيلية','21':'الجيزة','22':'بني سويف','23':'الفيوم','24':'المنيا','25':'أسيوط','26':'سوهاج','27':'قنا','28':'أسوان','29':'الأقصر','31':'البحر الأحمر','32':'الوادي الجديد','33':'مطروح','34':'شمال سيناء','35':'جنوب سيناء','88':'خارج الجمهورية'};
const PERMS = [['fam_view','عرض ملفات الأسر'],['fam_add','إضافة أسرة جديدة'],['fam_edit','تعديل بيانات الأسرة والأبناء'],['fam_del','حذف ملفات الأسر والقرى'],['study','رفع مرفقات دراسة الحالة'],['stage','تغيير مرحلة الأسرة (Stage)'],['prog_view','عرض برامج المشروعات'],['prog_manage','إضافة وتعديل البرامج'],['enroll','ربط الأسر بالبرامج'],['reports','لوحة المتابعة'],['settings','تعديل الحقول والمراحل والبنود'],['users','إدارة المستخدمين والأدوار'],['vil_view','عرض القرى ودليل الزيارة'],['vil_edit','إضافة القرى وتسجيل تقييم الزيارة'],['vil_decide','اعتماد أو استبعاد القرى'],['att_self','تسجيل حضوري وانصرافي الميداني'],['att_view','متابعة حضور الفريق الميداني'],['cus_self','طلب عهدة وتسوية عُهدي'],['cus_manage','إدارة واعتماد كل العُهد'],['fam_lock','تعديل ملفات الأسر المقفولة (بعد القبول النهائي)'],['sess','تسجيل المحاضرات والحضور والقياس القبلي والبعدي']];
const TYPES = [['text','نص قصير'],['textarea','نص طويل'],['number','رقم'],['date','تاريخ'],['select','اختيار من قائمة'],['multiselect','اختيار متعدد'],['phone','رقم تليفون'],['nid','رقم قومي'],['check','نعم / لا'],['village','قرية من سجل القرى'],['geo','موقع (رابط خرائط أو إحداثيات)'],['sample','عينة أسر (عدّ الأسر الفقيرة)']];
const FORM_FIELDS = [
  {"k": "form_no", "l": "رقم استمارة البحث", "t": "text", "sec": "بيانات استمارة البحث"},
  {"k": "researcher", "l": "اسم الباحث", "t": "text", "sec": "بيانات استمارة البحث"},
  {"k": "loc", "l": "موقع المسكن (رابط خرائط أو إحداثيات)", "t": "geo", "sec": "بيانات استمارة البحث"},
  {"k": "age", "l": "سن رب/ربة الأسرة", "t": "number", "sec": "بيانات استمارة البحث"},
  {"k": "insured", "l": "مؤمن عليه اجتماعياً", "t": "select", "opts": ["نعم", "لا"], "sec": "بيانات استمارة البحث"},
  {"k": "head_edu", "l": "الحالة التعليمية لرب/ربة الأسرة", "t": "text", "sec": "بيانات استمارة البحث"},
  {"k": "spouse_age", "l": "سن الزوج / الزوجة", "t": "number", "sec": "بيانات الزوج / الزوجة"},
  {"k": "spouse_literate", "l": "يجيد القراءة والكتابة", "t": "select", "opts": ["نعم", "لا"], "sec": "بيانات الزوج / الزوجة"},
  {"k": "spouse_qual", "l": "المؤهل الدراسي", "t": "text", "sec": "بيانات الزوج / الزوجة"},
  {"k": "spouse_job", "l": "الوظيفة", "t": "text", "sec": "بيانات الزوج / الزوجة"},
  {"k": "spouse_health", "l": "الحالة الصحية", "t": "text", "sec": "بيانات الزوج / الزوجة"},
  {"k": "spouse_works", "l": "هل يعمل", "t": "select", "opts": ["نعم", "لا"], "sec": "بيانات الزوج / الزوجة"},
  {"k": "spouse_income", "l": "دخل الزوج / الزوجة (جنيه)", "t": "number", "sec": "بيانات الزوج / الزوجة"},
  {"k": "chronic", "l": "هل يعاني أحد أفراد الأسرة من مرض مزمن أو إعاقة", "t": "select", "opts": ["نعم", "لا"], "sec": "الحالة الصحية للأسرة"},
  {"k": "patient", "l": "اسم المريض", "t": "text", "sec": "الحالة الصحية للأسرة"},
  {"k": "disease", "l": "نوع المرض المزمن أو الإعاقة", "t": "text", "sec": "الحالة الصحية للأسرة"},
  {"k": "uhi", "l": "مدرج بمنظومة التأمين الصحي الشامل", "t": "select", "opts": ["نعم", "لا"], "sec": "الحالة الصحية للأسرة"},
  {"k": "treat", "l": "بيحصل على علاج منتظم", "t": "select", "opts": ["نعم", "لا"], "sec": "الحالة الصحية للأسرة"},
  {"k": "dis_card", "l": "شهادة إعاقة أو كارت خدمات متكاملة", "t": "select", "opts": ["نعم", "لا"], "sec": "الحالة الصحية للأسرة"},
  {"k": "treat_cost", "l": "تكلفة العلاج الشهري التقريبية", "t": "text", "sec": "الحالة الصحية للأسرة"},
  {"k": "health_work", "l": "الحالة الصحية بتأثر على القدرة على العمل اليدوي", "t": "select", "opts": ["نعم", "لا"], "sec": "الحالة الصحية للأسرة"},
  {"k": "src1", "l": "مصدر الدخل 1", "t": "text", "sec": "الوضع الاقتصادي والسكن"},
  {"k": "src1_amt", "l": "قيمة المصدر 1 شهرياً (جنيه)", "t": "number", "sec": "الوضع الاقتصادي والسكن"},
  {"k": "src2", "l": "مصدر الدخل 2", "t": "text", "sec": "الوضع الاقتصادي والسكن"},
  {"k": "src2_amt", "l": "قيمة المصدر 2 شهرياً (جنيه)", "t": "number", "sec": "الوضع الاقتصادي والسكن"},
  {"k": "src3", "l": "مصدر الدخل 3", "t": "text", "sec": "الوضع الاقتصادي والسكن"},
  {"k": "src3_amt", "l": "قيمة المصدر 3 شهرياً (جنيه)", "t": "number", "sec": "الوضع الاقتصادي والسكن"},
  {"k": "debt", "l": "هل على الأسرة دين", "t": "select", "opts": ["نعم", "لا"], "sec": "الوضع الاقتصادي والسكن"},
  {"k": "debt_amt", "l": "قيمة الدين (جنيه)", "t": "number", "sec": "الوضع الاقتصادي والسكن"},
  {"k": "debt_reason", "l": "سبب الدين", "t": "text", "sec": "الوضع الاقتصادي والسكن"},
  {"k": "debt_from", "l": "جهة الدين", "t": "text", "sec": "الوضع الاقتصادي والسكن"},
  {"k": "protection", "l": "الحماية الاجتماعية اللي بتحصل عليها الأسرة", "t": "multiselect", "opts": ["تكافل وكرامة", "معاش تضامن", "بطاقة تموين", "تأمين صحي", "معاش تأميني"], "sec": "الوضع الاقتصادي والسكن"},
  {"k": "tenure", "l": "نوع حيازة السكن", "t": "select", "opts": ["ملك", "إيجار قديم", "إيجار جديد", "وضع يد", "استضافة / بيت عائلة"], "sec": "السكن والمرافق"},
  {"k": "rooms", "l": "عدد الغرف ومكونات المسكن", "t": "text", "sec": "السكن والمرافق"},
  {"k": "walls", "l": "الجدران", "t": "text", "sec": "السكن والمرافق"},
  {"k": "roof", "l": "الأسقف", "t": "text", "sec": "السكن والمرافق"},
  {"k": "floor", "l": "أرضية المبنى", "t": "text", "sec": "السكن والمرافق"},
  {"k": "water", "l": "مصدر مياه الشرب", "t": "select", "opts": ["عداد", "ممارسة", "خلسة", "أخرى"], "sec": "السكن والمرافق"},
  {"k": "elec", "l": "مصدر الكهرباء", "t": "select", "opts": ["عداد", "ممارسة", "خلسة", "أخرى"], "sec": "السكن والمرافق"},
  {"k": "gas", "l": "الغاز", "t": "select", "opts": ["انبوبة", "غاز طبيعي", "أخرى"], "sec": "السكن والمرافق"},
  {"k": "sewage", "l": "الصرف الصحي", "t": "select", "opts": ["شبكة عامة", "ترنش / خزان ارضي", "غير متوفر"], "sec": "السكن والمرافق"},
  {"k": "assets", "l": "الأجهزة والأثاث الموجود في البيت", "t": "multiselect", "opts": ["ثلاجة", "بوتوجاز", "غسالة", "تكييف / مبرد", "مراوح", "تلفزيون", "سخان", "سرير / دولاب"], "sec": "السكن والمرافق"},
  {"k": "has_craft", "l": "رب الأسرة عنده حرفة", "t": "select", "opts": ["نعم", "لا"], "sec": "المهارات والخبرات"},
  {"k": "craft", "l": "الحرفة", "t": "text", "sec": "المهارات والخبرات"},
  {"k": "trained", "l": "سبق له الحصول على تدريب", "t": "select", "opts": ["نعم", "لا"], "sec": "المهارات والخبرات"},
  {"k": "training", "l": "نوع التدريب", "t": "text", "sec": "المهارات والخبرات"},
  {"k": "exp_years", "l": "سنوات الخبرة", "t": "number", "sec": "المهارات والخبرات"},
  {"k": "prev", "l": "يوجد مشروع قائم / سابق", "t": "select", "opts": ["نعم", "لا"], "sec": "المشروع القائم / السابق"},
  {"k": "prev_name", "l": "اسم المشروع", "t": "text", "sec": "المشروع القائم / السابق"},
  {"k": "prev_type", "l": "نوع النشاط", "t": "text", "sec": "المشروع القائم / السابق"},
  {"k": "prev_age", "l": "عمر المشروع", "t": "text", "sec": "المشروع القائم / السابق"},
  {"k": "prev_workers", "l": "عدد العاملين", "t": "number", "sec": "المشروع القائم / السابق"},
  {"k": "prev_profit", "l": "متوسط الربح الشهري (جنيه)", "t": "number", "sec": "المشروع القائم / السابق"},
  {"k": "prev_problems", "l": "أهم مشكلات وعوائق المشروع", "t": "textarea", "sec": "المشروع القائم / السابق"},
  {"k": "req_project", "l": "المشروع المطلوب", "t": "text", "sec": "المشروع المقترح"},
  {"k": "req_reason", "l": "سبب اختيار المشروع", "t": "text", "sec": "المشروع المقترح"},
  {"k": "req_place", "l": "يوجد مكان للمشروع", "t": "select", "opts": ["نعم", "لا"], "sec": "المشروع المقترح"},
  {"k": "req_exp", "l": "خبرة سابقة في المشروع", "t": "select", "opts": ["لديه خبرة", "لديه معرفة بسيطة", "لا توجد خبرة ويحتاج الي تدريب"], "sec": "المشروع المقترح"},
  {"k": "req_training", "l": "يحتاج إلى تدريب", "t": "select", "opts": ["نعم", "لا"], "sec": "المشروع المقترح"},
  {"k": "place_ok", "l": "متوفر مكان مناسب وخاص لإقامة المشروع", "t": "select", "opts": ["نعم", "لا"], "sec": "المشروع المقترح"},
  {"k": "place_spec", "l": "مواصفات مكان المشروع", "t": "textarea", "sec": "المشروع المقترح"},
  {"k": "place_area", "l": "مساحة المكان (متر مربع)", "t": "number", "sec": "المشروع المقترح"},
  {"k": "place_safe", "l": "المكان آمن ومغلق", "t": "select", "opts": ["نعم", "لا"], "sec": "المشروع المقترح"},
  {"k": "place_vent", "l": "به تهوية وإضاءة كافية", "t": "select", "opts": ["نعم", "لا"], "sec": "المشروع المقترح"},
  {"k": "place_util", "l": "به كهرباء أو مياه (لو المشروع محتاجها)", "t": "select", "opts": ["نعم", "لا"], "sec": "المشروع المقترح"},
  {"k": "place_note", "l": "ملاحظة الباحث حول ملاءمة المكان", "t": "textarea", "sec": "المشروع المقترح"},
  {"k": "econ", "l": "الحالة الاقتصادية للأسرة", "t": "select", "opts": ["شديدة الاحتياج", "متوسطة الاحتياج", "محدودة الاحتياج"], "sec": "تقييم الباحث"},
  {"k": "fit", "l": "مدى ملاءمة الأسرة للتمكين الاقتصادي", "t": "select", "opts": ["مناسب جدا", "مناسب", "تحتاج تأهيل أولا", "غير مناسب حاليا"], "sec": "تقييم الباحث"},
  {"k": "recs", "l": "توصيات الباحث", "t": "textarea", "sec": "تقييم الباحث"},
  {"k": "extra", "l": "ملاحظات إضافية", "t": "textarea", "sec": "تقييم الباحث"}
];
const KID_FIELDS = [
  {"k": "study", "l": "منتظم بالدراسة / متسرب", "t": "select", "opts": ["منتظم", "غير منتظم", "متسرب"]},
  {"k": "dropout", "l": "أسباب التسرب", "t": "text"},
  {"k": "health", "l": "الحالة الصحية", "t": "text"}
];
const PROG_TREE = [
  {id: 'econ', n: 'برامج التمكين الاقتصادي', subs: [
    {id: 'econ_food', n: 'مشاريع التأمين الغذائي', d: '', items: ['تربية الدواجن', 'تربية الماعز', 'الاستزراع السمكي', 'الزراعة']},
    {id: 'econ_voc', n: 'مشاريع التدريب المهني والحرفي', d: '', items: []},
    {id: 'econ_units', n: 'الوحدات الإنتاجية', d: '', items: []},
    {id: 'econ_small', n: 'مشاريع الأسر الصغيرة', d: '', items: []},
    {id: 'econ_waqf', n: 'المشاريع الوقفية الإنتاجية (الاستثمارية المستدامة)', d: 'مشاريع بتشغّل عمالة، وصافي ربحها دخل لصالح المؤسسة.', items: []}]},
  {id: 'social', n: 'برامج التمكين الاجتماعي', subs: [
    {id: 'soc_edu', n: 'برنامج التعليم', d: '', items: ['محو الأمية للكبار', 'دعم الأطفال المتسربين أو المتعثرين في القراءة والكتابة', 'فصول التقوية والأنشطة الصيفية', 'التعليم المبكر للأطفال من 3 إلى 5 سنوات', 'المنح الدراسية للمتفوقين', 'متابعة الحضور والتقدم التعليمي']},
    {id: 'soc_health', n: 'برنامج الصحة', d: '', items: ['التوعية الصحية والغذائية للأسرة', 'متابعة حالات سوء التغذية لدى الأطفال بالتنسيق مع المختصين', 'التوعية بصحة الأم والطفل', 'تيسير الوصول للكشف والقوافل والخدمات الصحية ومتابعة الإحالات']},
    {id: 'soc_house', n: 'برنامج البنية التحتية والسكن', d: '', items: ['حصر احتياجات المنازل', 'رفع كفاءة المنازل وصيانتها', 'تحسين مرافق المياه والكهرباء والصرف الصحي وفق الاحتياج المعتمد', 'الأثاث والأجهزة الأولية', 'متابعة انتفاع الأسرة بالأعمال بعد تنفيذها']},
    {id: 'soc_aid', n: 'برامج الحماية الاجتماعية والمساعدات', d: '', items: ['سداد الديون', 'توزيعات الإطعام', 'الكراتين الغذائية', 'الأغطية الشتوية', 'ملابس الشتاء والمدارس', 'الدعم الموسمي (موسم المدارس - رمضان - عيد الفطر - عيد الأضحى)']}]},
  {id: 'culture', n: 'برنامج الثقافة والتمكين النفسي', subs: [
    {id: 'cul_aware', n: 'توعية السيدات والأمهات', d: 'التوعية بالقضايا اللي بتأثر على الأسرة.', items: ['الصحة الإنجابية', 'التربية', 'الزواج المبكر', 'الختان', 'المشكلات الزوجية', 'النظافة']},
    {id: 'cul_char', n: 'برامج بناء الشخصية', d: '', items: ['النشاط الصيفي', 'النشاط الشتوي', 'حلقات تحفيظ القرآن والمسابقات']},
    {id: 'cul_psy', n: 'التمكين النفسي للكبار', d: 'بيركز على الذات الداخلية والقدرات النفسية، وقدرة الفرد على تجاوز أزماته والتحكم في حياته (مرتبط بخطة بحث سيكولوجية التمكين الاقتصادي).', items: []},
    {id: 'cul_support', n: 'برنامج الدعم النفسي الأولي والإحالة', d: 'رصد احتياج الفرد للمساندة، وتقديم الدعم الأولي، وتنسيق الإحالة للأخصائي النفسي، ومتابعة وصول الحالة للخدمة مع حفظ خصوصيتها.', items: []},
    {id: 'cul_env', n: 'البرامج البيئية', d: 'التشجير: زراعة أشجار مثمرة حول المنازل وفي المساحات المناسبة بالقرية، وتدريب الأسر على الري والرعاية، ومتابعة بقاء الأشجار ونموها بعد الزراعة.\nالزراعة المنزلية: زراعة خضروات بتستهلكها الأسرة في المساحات حول المنزل، بمحاصيل مناسبة للموسم والمياه المتاحة، ومتابعة اللي بيوفّره الحصاد من احتياجات الأسرة الغذائية.\nالطاقة النظيفة: دراسة ملاءمة الطاقة الشمسية للمنازل المستهدفة، ومتابعة تركيب الأنظمة المعتمدة وتشغيلها وصيانتها، وتوعية الأسر بترشيد استهلاك المياه والكهرباء.', items: ['برنامج التشجير وتنمية الغطاء النباتي', 'برنامج الزراعة المنزلية المستدامة', 'برنامج الطاقة النظيفة وترشيد استهلاك الموارد', 'برنامج التربية البيئية وإدارة المخلفات']}]}
];
function envFix(tree) {
  if (!Array.isArray(tree) || tree.some(t => t && t.id === 'env')) return tree;
  for (const t of tree) if (t && Array.isArray(t.subs)) t.subs = t.subs.filter(s => !s || s.id !== 'cul_env');
  const sub = (id, n, d) => ({id, n, d, items: [n]});
  tree.push({id: 'env', n: 'البرامج البيئية', subs: [
    sub('env_trees', 'برنامج التشجير وتنمية الغطاء النباتي', 'زراعة الأشجار المثمرة حول المنازل وفي المساحات المناسبة بالقرية، وتدريب الأسر على الري والرعاية، ومتابعة بقاء الأشجار ونموّها بعد الزراعة.'),
    sub('env_home', 'برنامج الزراعة المنزلية المستدامة', 'زراعة الخضروات اللي بتستهلكها الأسرة في المساحات المتاحة حول المنزل، واختيار المحاصيل المناسبة للموسم والمياه المتاحة، ومتابعة اللي بيوفّره الحصاد من احتياجات الأسرة الغذائية.'),
    sub('env_energy', 'برنامج الطاقة النظيفة وترشيد استهلاك الموارد', 'دراسة ملاءمة الطاقة الشمسية للمنازل المستهدفة، ومتابعة تركيب الأنظمة المعتمدة وتشغيلها وصيانتها، وتوعية الأسر بممارسات ترشيد استهلاك المياه والكهرباء.'),
    sub('env_waste', 'برنامج التربية البيئية وإدارة المخلفات', '')]});
  return tree;
}
envFix(PROG_TREE);
const ALLP = Object.fromEntries(PERMS.map(p => [p[0], true]));
const DEFAULT_CFG = {
  org: {name: 'مؤسسة عُمار الخير', en: 'OMMAR EL-KHEIR', tagline: 'للتمكين والتنمية المستدامة'},
  codePrefix: 'KH-',
  familyFields: [
    {k:'name', l:'اسم رب/ربة الأسرة', t:'text', req:true, sys:true, sec:'البيانات الأساسية', list:true},
    {k:'gender', l:'النوع', t:'select', opts:['ذكر','أنثى'], req:true, sec:'البيانات الأساسية'},
    {k:'nid', l:'الرقم القومي', t:'nid', req:true, sys:true, sec:'البيانات الأساسية', list:true},
    {k:'marital', l:'الحالة الاجتماعية', t:'select', opts:['متزوج/ة','أرمل/ة','مطلق/ة','مهجورة','لم يسبق له/لها الزواج'], req:true, sys:true, sec:'البيانات الأساسية', list:true, filter:true},
    {k:'phone', l:'رقم الموبايل', t:'phone', sec:'البيانات الأساسية'},
    {k:'gov', l:'المحافظة', t:'select', opts:WORK_GOVS, req:true, sys:true, sec:'العنوان', list:true, filter:true},
    {k:'vid', l:'القرية (من سجل القرى)', t:'village', sys:true, sec:'العنوان', list:true, filter:true},
    {k:'nominated', l:'مصدر ترشيح الأسرة', t:'select', opts:['دليل القرية','الفريق الميداني','القافلة','جهة أخرى'], sec:'العنوان'},
    {k:'center', l:'المركز', t:'text', sec:'العنوان'},
    {k:'village', l:'القرية / العزبة', t:'text', sec:'العنوان'},
    {k:'address', l:'العنوان التفصيلي', t:'textarea', sec:'العنوان'},
    {k:'spouse', l:'اسم الزوج / الزوجة', t:'text', sec:'بيانات الزوج / الزوجة'},
    {k:'spouse_nid', l:'الرقم القومي للزوج / الزوجة', t:'nid', sec:'بيانات الزوج / الزوجة'},
    {k:'members', l:'عدد أفراد الأسرة', t:'number', sec:'الوضع الاقتصادي والسكن'},
    {k:'income', l:'متوسط الدخل الشهري (جنيه)', t:'number', sec:'الوضع الاقتصادي والسكن'},
    {k:'income_src', l:'مصدر الدخل', t:'multiselect', opts:['عمل يومي','معاش','تكافل وكرامة','مساعدات أهلية','لا يوجد دخل ثابت'], sec:'الوضع الاقتصادي والسكن'},
    {k:'housing', l:'نوع السكن', t:'select', opts:['ملك','إيجار','مع الأهل','سكن غير آمن'], sec:'الوضع الاقتصادي والسكن'},
    ...FORM_FIELDS,
    {k:'study_date', l:'تاريخ البحث الميداني', t:'date', sec:'ملاحظات الباحث'},
    {k:'notes', l:'ملاحظات الباحث', t:'textarea', sec:'ملاحظات الباحث'}
  ],
  childFields: [
    {k:'name', l:'الاسم', t:'text', req:true, sys:true},
    {k:'gender', l:'النوع', t:'select', opts:['ذكر','أنثى']},
    {k:'age', l:'السن', t:'number', sys:true},
    {k:'edu', l:'المرحلة التعليمية', t:'select', sys:true, opts:['أقل من سن الدراسة','حضانة / رياض أطفال','ابتدائي','إعدادي','ثانوي عام','ثانوي فني','جامعي','متسرب من التعليم','لا يدرس']},
    {k:'grade', l:'الصف الدراسي', t:'text'},
    {k:'nid', l:'الرقم القومي', t:'nid'},
    ...KID_FIELDS,
    {k:'notes', l:'ملاحظات', t:'text'}
  ],
  programFields: [
    {k:'name', l:'اسم البرنامج', t:'text', req:true, sys:true},
    {k:'kind', l:'نوع المشروع', t:'select', opts:['إنتاج داجني','إنتاج حيواني','إنتاج سمكي','زراعي','حرفي / صناعي صغير','تجاري']},
    {k:'status', l:'حالة البرنامج', t:'select', opts:['نشط','متوقف مؤقتاً','مكتمل'], req:true, sys:true},
    {k:'capacity', l:'عدد الأسر المستهدف', t:'number', sys:true},
    {k:'cost', l:'تكلفة المشروع للأسرة (جنيه)', t:'number'},
    {k:'govs', l:'المحافظات المستهدفة', t:'multiselect', opts:WORK_GOVS},
    {k:'start', l:'تاريخ البدء', t:'date'},
    {k:'donor', l:'الجهة المانحة / الممول', t:'text'},
    {k:'desc', l:'وصف المشروع', t:'textarea'}
  ],
  progTree: PROG_TREE,
  stages: [
    {id:'study', n:'تحت الدراسة', c:'#c38a0e', reqStudy:false, enroll:false},
    {id:'accepted', n:'مقبولة', c:'#1f7a4a', reqStudy:true, enroll:true, reqVillage:true},
    {id:'waiting', n:'قائمة انتظار', c:'#3f6db3', reqStudy:true, enroll:false},
    {id:'rejected', n:'مرفوضة', c:'#b23b3b', reqStudy:false, enroll:false}
  ],
  studyItems: [
    {id:'i1', n:'صورة بطاقة الرقم القومي لرب/ربة الأسرة', req:true, d:''},
    {id:'i2', n:'صور شهادات ميلاد الأبناء', req:true, d:''},
    {id:'i3', n:'إثبات الحالة الاجتماعية', req:true, d:'قسيمة زواج / طلاق أو شهادة وفاة'},
    {id:'i4', n:'استمارة البحث الاجتماعي الميداني', req:true, d:'موقّعة من الباحث'},
    {id:'i5', n:'صور المسكن من الداخل والخارج', req:true, d:''},
    {id:'i6', n:'إثبات الدخل أو بيان المعاش', req:true, d:'مفردات معاش أو تكافل وكرامة أو إقرار دخل'},
    {id:'i7', n:'إيصال مرافق حديث', req:true, d:'كهرباء أو مياه لإثبات محل السكن'},
    {id:'i8', n:'شهادات قيد الأبناء بالمدارس', req:true, d:''},
    {id:'i9', n:'تقرير وتوصية الباحث والمراجع', req:true, d:''}
  ],
  enrollStatuses: ['مرشّحة','جاري التجهيز','تم تسليم المشروع','تحت المتابعة','متعثّرة','منتهية بنجاح'],
  roles: [
    {id:'admin', n:'مدير النظام', p:ALLP},
    {id:'researcher', n:'باحث ميداني', p:{fam_view:true, fam_add:true, fam_edit:true, study:true, vil_view:true, vil_edit:true, att_self:true, cus_self:true, sess:true}},
    {id:'committee', n:'لجنة القبول', p:{fam_view:true, stage:true, prog_view:true, enroll:true, reports:true, vil_view:true, vil_decide:true, att_view:true, cus_self:true}},
    {id:'programs', n:'مسؤول البرامج', p:{fam_view:true, prog_view:true, prog_manage:true, enroll:true, reports:true, vil_view:true, cus_self:true, sess:true}},
    {id:'viewer', n:'متابعة فقط', p:{fam_view:true, prog_view:true, reports:true, vil_view:true}}
  ],
  elig: {incomeMax: 3000},
  att: {maxKm: 3, photoReq: false},
  cus: {prefix: 'CU-', receiptReq: true, poReq: true, itemCats: ['موبايل', 'لابتوب', 'تابلت', 'كاميرا', 'شريحة / راوتر إنترنت', 'عهدة مكتبية', 'أخرى'], expCats: ['انتقالات ومواصلات', 'إعاشة', 'مستلزمات ومشتريات', 'مشتريات للمشروعات', 'اتصالات وإنترنت', 'أخرى'], methods: ['نقدي', 'تحويل بنكي', 'محفظة إلكترونية'], conds: ['جديد', 'مستعمل بحالة جيدة', 'مستعمل به عيوب', 'تالف']},
  guideNotes: ['الدليل يرشّح • الفريق يتحقق • المؤسسة تتخذ القرار النهائي', 'نصف أسر القرية أو أكثر فقيرة • عينة الـ10 أسر فحص أولي وليست حصراً شاملاً'],
  villageFields: [
    {k:'name', l:'اسم القرية', t:'text', req:true, sys:true, list:true},
    {k:'gov', l:'المحافظة', t:'select', opts:WORK_GOVS, req:true, sys:true, list:true},
    {k:'center', l:'المركز', t:'text', list:true},
    {k:'loc', l:'موقع القرية (رابط خرائط جوجل أو إحداثيات)', t:'geo'},
    {k:'guide', l:'اسم دليل القرية', t:'text'},
    {k:'guide_phone', l:'تليفون الدليل', t:'phone'},
    {k:'visit_date', l:'تاريخ الزيارة الاستكشافية', t:'date', list:true},
    {k:'team', l:'فريق الزيارة', t:'text'},
    {k:'notes', l:'ملاحظات عامة', t:'textarea'}
  ],
  villageStages: [
    {id:'v_visit', n:'زيارة استكشافية', c:'#c38a0e', approve:false},
    {id:'v_verify', n:'تحقق وقافلة', c:'#3f6db3', approve:false},
    {id:'v_ok', n:'معتمدة', c:'#1f7a4a', approve:true},
    {id:'v_stop', n:'متوقفة', c:'#8a7a63', approve:false},
    {id:'v_out', n:'مستبعدة', c:'#b23b3b', approve:false}
  ],
  villageCriteria: [
    {id:'c1', n:'عدد السكان وحجم القرية', sub:'من 500 إلى 1,000 نسمة', how:'سؤال شيخ أو دليل القرية عن عدد السكان، ثم معاينة حجم القرية وتباعد البيوت والمسافة من المدخل إلى نقطة مقابلة الدليل.', note:'مقارنة إفادة الدليل بالملاحظة الميدانية.', fields:[
      {k:'pop', l:'عدد السكان حسب إفادة الدليل', t:'number', req:true},
      {k:'pop_obs', l:'الملاحظة الميدانية مقارنة بالإفادة', t:'select', opts:['مطابقة','القرية أكبر من الإفادة','القرية أصغر من الإفادة'], req:true},
      {k:'spacing', l:'تباعد البيوت', t:'select', opts:['متقاربة','متوسطة','متباعدة']},
      {k:'dist', l:'المسافة من المدخل لنقطة مقابلة الدليل (كم)', t:'number'},
      {k:'obs', l:'ملاحظات المعاينة', t:'textarea'}], rules:[
      {f:'pop', t:'range', min:500, max:1000, lvl:'warn', msg:'عدد السكان خارج النطاق المستهدف (500 – 1,000 نسمة)'},
      {f:'pop_obs', t:'opt', vals:['القرية أكبر من الإفادة','القرية أصغر من الإفادة'], lvl:'warn', msg:'إفادة الدليل عن حجم القرية لا تطابق الملاحظة الميدانية'}]},
    {id:'c2', n:'نسبة الأسر الفقيرة', sub:'شرط أساسي: 50٪ من الأسر أو أكثر', how:'فحص أولي لعينة من 10 أسر في شارع أو منطقة، وعدّ الأسر الفقيرة ضمن العينة (الأسرة اللي دخلها أقل من حد الدخل).', note:'5 أسر فقيرة فأكثر: استكمال الدراسة. أقل من 5 أسر فقيرة: التوقف عن دراسة القرية.', fields:[
      {k:'sample', l:'عينة الأسر', t:'sample', rows:10, req:true},
      {k:'area', l:'الشارع / المنطقة اللي اتعمل فيها الفحص', t:'text'}], rules:[
      {f:'sample', t:'min', min:5, lvl:'fail', msg:'أقل من 5 أسر فقيرة في العينة — التوقف عن دراسة القرية'}]},
    {id:'c3', n:'دخل الأسرة الفقيرة', sub:'أقل من 3,000 جنيه شهرياً', how:'السؤال عن جميع مصادر الدخل، بما فيها المعاش وتكافل وكرامة، ومراجعة المستندات المتاحة.', note:'تكافل وكرامة مؤشر أولي لسبق تقييم الأهلية، ولا يغني عن تحقق المؤسسة. المعيار ده بيتطبق تلقائياً في عينة الأسر وفي ملف كل أسرة.', fields:[], rules:[]},
    {id:'c4', n:'بُعد القرية وضعف الوصول', sub:'معاينة الطرق والخدمات الأساسية', how:'تقييم صعوبة الوصول وغياب أو ضعف الخدمات، مثل نقطة الشرطة والوحدة الصحية أو العيادة والمحال والخدمات اليومية.', note:'الهدف: فهم العزلة الفعلية وصعوبة الحصول على الخدمات.', fields:[
      {k:'road', l:'حالة الطريق للقرية', t:'select', opts:['ممهد وسهل','متوسط','صعب / غير ممهد'], req:true},
      {k:'city_km', l:'المسافة لأقرب مدينة أو مركز (كم)', t:'number'},
      {k:'missing', l:'خدمات غير موجودة أو ضعيفة', t:'multiselect', opts:['نقطة شرطة','وحدة صحية / عيادة','صيدلية','مدرسة','محال تجارية','مواصلات منتظمة','مياه شرب نظيفة','صرف صحي']},
      {k:'isolation', l:'تقدير العزلة', t:'select', opts:['عالية','متوسطة','منخفضة'], req:true}], rules:[
      {f:'isolation', t:'opt', vals:['عالية'], lvl:'plus', msg:'قرية معزولة وصعبة الوصول — أولوية أعلى'}]},
    {id:'c5', n:'محدودية المساعدات الأخرى', sub:'تحديد فجوة الدعم', how:'سؤال الأسر مباشرة: هل توجد جمعية أو شخص أو جهة أخرى تقدم مساعدات للقرية أو الأسر الفقيرة؟ وما نوع هذا الدعم؟', note:'الهدف: تغطية الاحتياج غير الملبى وتجنب تكرار المساعدة الموجودة.', fields:[
      {k:'aid', l:'هل توجد جهات أخرى تقدم مساعدات؟', t:'select', opts:['لا يوجد','يوجد دعم محدود','يوجد دعم منتظم'], req:true},
      {k:'aid_who', l:'الجهات الموجودة', t:'text'},
      {k:'aid_type', l:'نوع الدعم الموجود', t:'multiselect', opts:['شنط غذائية','مساعدات نقدية','مشروعات إنتاجية','علاج','تعليم','سكن / إعمار']},
      {k:'gap', l:'الاحتياج غير الملبى', t:'textarea'}], rules:[
      {f:'aid', t:'opt', vals:['لا يوجد'], lvl:'plus', msg:'لا توجد مساعدات أخرى — فجوة دعم واضحة'},
      {f:'aid', t:'opt', vals:['يوجد دعم منتظم'], lvl:'warn', msg:'يوجد دعم منتظم من جهات أخرى — راجع خطر تكرار المساعدة'}]},
    {id:'c6', n:'وجود دليل موثوق للقرية', sub:'ثقة السكان وخدمة الناس', how:'تقييم احترام السكان للدليل ودوره وما قدمه للقرية، والتأكد من أن دافعه خدمة الناس وليس الانتخابات أو الدعاية الشخصية.', note:'الدليل مصدر معلومات وترشيحات، وليس صاحب القرار النهائي.', fields:[
      {k:'g_role', l:'صفة الدليل في القرية', t:'text'},
      {k:'g_respect', l:'احترام السكان للدليل', t:'select', opts:['عالي','متوسط','ضعيف'], req:true},
      {k:'g_motive', l:'دافع الدليل', t:'select', opts:['خدمة الناس','غير واضح','انتخابات / دعاية شخصية'], req:true},
      {k:'g_done', l:'ما قدمه الدليل للقرية', t:'textarea'}], rules:[
      {f:'g_motive', t:'opt', vals:['انتخابات / دعاية شخصية'], lvl:'warn', msg:'دافع الدليل انتخابي أو دعائي — يُفضّل البحث عن دليل آخر'},
      {f:'g_motive', t:'opt', vals:['غير واضح'], lvl:'warn', msg:'دافع الدليل غير واضح — تحقق أكثر قبل الاعتماد على ترشيحاته'},
      {f:'g_respect', t:'opt', vals:['ضعيف'], lvl:'warn', msg:'احترام السكان للدليل ضعيف'}]},
    {id:'c7', n:'سمعة القرية والأمان المجتمعي', sub:'تقييم مخاطر العمل الميداني', how:'سؤال السكان عما يخيفهم أو يقلقهم، وفهم مشكلات الأمن والحياة اليومية، وملاحظة العلاقات والتفاعلات داخل القرية.', note:'وفق البريف: استبعاد المناطق ذات البؤر الإجرامية أو الممارسات المخالفة للقانون أو الأخلاق، وإعادة تقييم الأمان عند ظهور خطر.', fields:[
      {k:'crime', l:'هل توجد بؤر إجرامية أو ممارسات مخالفة للقانون أو الأخلاق؟', t:'select', opts:['لا','غير متأكد','نعم'], req:true},
      {k:'safety', l:'تقدير الأمان لعمل الفريق', t:'select', opts:['آمن','يحتاج حذر','غير آمن'], req:true},
      {k:'concerns', l:'مخاوف السكان ومشكلات الأمن والحياة اليومية', t:'textarea'}], rules:[
      {f:'crime', t:'opt', vals:['نعم'], lvl:'fail', msg:'وجود بؤر إجرامية أو ممارسات مخالفة — استبعاد القرية'},
      {f:'safety', t:'opt', vals:['غير آمن'], lvl:'fail', msg:'المنطقة غير آمنة لعمل الفريق — استبعاد القرية'},
      {f:'crime', t:'opt', vals:['غير متأكد'], lvl:'warn', msg:'لم يتم التأكد من خلو القرية من البؤر الإجرامية'},
      {f:'safety', t:'opt', vals:['يحتاج حذر'], lvl:'warn', msg:'الأمان يحتاج حذر — أعد التقييم قبل القافلة'}]},
    {id:'c8', n:'التحقق والقافلة الاستكشافية', sub:'نحو 30 شخصاً • من 5 إلى 6 فرق', how:'نحو 5 أفراد بكل فريق، بينهم شخص ذو خبرة بالاستكشاف. تتحقق المؤسسة من مصداقية الدليل بزيارات لعينة عشوائية، ثم تزور القافلة الأسر المرشحة.', note:'تجمع القافلة بين الإغاثة والاستكشاف لتيسير دخول المنازل. قد يستكشف كل فريق من 20 إلى 25 أسرة يومياً، وفق الظروف.', later:true, fields:[
      {k:'v_n', l:'عدد الأسر اللي اتزارت عشوائياً للتحقق', t:'number', req:true},
      {k:'v_ok', l:'منها ترشيح الدليل طلع صحيح', t:'number', req:true},
      {k:'car_date', l:'تاريخ القافلة', t:'date'},
      {k:'car_people', l:'عدد المشاركين في القافلة', t:'number'},
      {k:'car_teams', l:'عدد الفرق', t:'number'},
      {k:'car_perday', l:'أسر لكل فريق يومياً (تقديري)', t:'number'},
      {k:'car_notes', l:'ملاحظات القافلة', t:'textarea'}], rules:[
      {f:'v_ok', t:'ratio', of:'v_n', lvl:'info', msg:'مصداقية ترشيحات الدليل'}]}
  ],
  v: 8
};

const S = {state: 'loading', msg: '', db: null, user: null, assets: null, uid: null, owner: false, me: null, canWrite: null,
  cfg: null, fams: new Map(), progs: new Map(), vils: new Map(), cus: new Map(), ses: new Map(), sesDirty: false, prjs: new Map(), prj: '', homeSel: null, cusLoaded: false, ownerId: null, attToday: new Map(), attMonth: new Map(), attMonthKey: '', attUnsub: null, names: {}, att: null, members: new Map(), reqs: new Map(), loaded: new Set(),
  ui: {famTab: 'data', famFor: '', q: '', stage: '', flt: {}, limit: 200, cfgTab: '', vilTab: 'eval', vilFor: '', vq: '', vstage: '', vgov: '', critOpen: new Set(), attMonth: '', attUser: '', attVil: '', cusSt: '', cusType: '', cusUser: ''}, draft: null, dirty: false, pe: null, timer: 0};
const C = () => S.cfg || DEFAULT_CFG;

/* ---------- permissions ---------- */
const member = () => S.uid ? S.members.get(S.uid) : null;
const myRole = () => { const m = member(); return m ? C().roles.find(r => r.id === m.role) : null; };
const LOCKP = ['fam_edit', 'study', 'stage'];
const myGovs = () => S.owner ? [] : (member()?.govs || []);
function isPM() { const r = myRole(); return !!r && (r.id === 'pm' || /مدير\s*(ال)?مشروع/.test(String(r.n || ''))); }
const userInScope = u => { const m = myGovs(); if (!m.length || u === S.uid) return true; return (S.members.get(u)?.govs || []).some(g => m.includes(g)); };
const progInScope = p => { const m = myGovs(); if (!m.length) return true; const g = Array.isArray(p?.f?.govs) ? p.f.govs : []; return !g.length || g.some(x => m.includes(x)); };
const attInScope = d => !myGovs().length || userInScope(d.u) || (d.ev || []).some(e => e && e.vid && S.vils.get(e.vid) && scopeOk(S.vils.get(e.vid)));
function prjInScope(p) { if (!myGovs().length) return true; for (const d of S.fams.values()) if (prjOf(d) === p.id && scopeOk(d)) return true; for (const d of S.vils.values()) if (prjOf(d) === p.id && scopeOk(d)) return true; return false; }
function can(p) { if (S.owner) return true; if ((p === 'settings' || p === 'users') && member()?.role !== 'admin') return false; if ((p === 'cus_self' || p === 'cus_manage') && !isPM()) return false; const m = member(); if (!m || m.active === false) return false; const r = myRole(); if (S.lockCtx && LOCKP.includes(p) && !(r && r.p && r.p.fam_lock)) return false; return !!(r && r.p && r.p[p]); }
function scopeOk(d) { if (S.owner) return true; const g = member()?.govs; return !g || !g.length || g.includes(d.f?.gov); }
const famList = () => [...S.fams].map(([id, d]) => ({id, ...d})).filter(d => scopeOk(d) && inPrj(d));
const progList = () => [...S.progs].map(([id, d]) => ({id, ...d})).filter(inPrj).filter(progInScope).sort((a, b) => String(a.f?.name || '').localeCompare(String(b.f?.name || ''), 'ar'));
const progName = pid => S.progs.get(pid)?.f?.name || 'برنامج محذوف';
const progCount = pid => [...S.fams.values()].filter(f => f.enr?.[pid]).length;
const stageOf = id => C().stages.find(s => s.id === id) || {id, n: id ? 'مرحلة محذوفة' : '—', c: '#7a8a80'};
const stageChip = s => `<span class="chip st" style="--c:${col(s.c)}"><i></i>${esc(s.n)}</span>`;
const enrolls = d => Object.entries(d.enr || {}).filter(([, v]) => v).map(([pid, v]) => ({pid, ...v}));
function studyStat(d) {
  const items = C().studyItems; let done = 0; const missing = [];
  for (const it of items) { if ((d.study?.[it.id]?.files || []).length) done++; else if (it.req) missing.push(it); }
  return {done, total: items.length, missing, pct: items.length ? Math.round(done * 100 / items.length) : 0};
}

/* ---------- villages & criteria ---------- */
const incMax = () => Number(digits(C().elig?.incomeMax)) || 3000;
const numOf = v => { if (v === '' || v == null) return null; const n = Number(digits(v)); return isNaN(n) ? null : n; };
const vilList = () => [...S.vils].map(([id, d]) => ({id, ...d})).filter(d => scopeOk(d) && inPrj(d)).sort((a, b) => String(a.f?.name || '').localeCompare(String(b.f?.name || ''), 'ar'));
const vilName = id => { const v = S.vils.get(id); return v ? (v.f?.name || 'قرية') : ''; };
const vilStageOf = id => C().villageStages.find(s => s.id === id) || {id, n: id ? 'مرحلة محذوفة' : '—', c: '#7a8a80'};
const vilFams = id => [...S.fams].map(([fid, d]) => ({id: fid, ...d})).filter(f => f.f?.vid === id);
const vilApproved = id => { const v = id ? S.vils.get(id) : null; return !!(v && vilStageOf(v.stage).approve); };
function smpStat(fd, v) {
  const rows = Math.max(1, +fd.rows || 10), max = incMax(), all = Array.isArray(v?.rows) ? v.rows : [];
  const rs = all.filter(r => r && numOf(r.inc) != null);
  return {rows, filled: rs.length, poor: rs.filter(r => numOf(r.inc) < max).length, tk: all.filter(r => r?.tk).length};
}
function filled(fd, v) {
  if (fd.t === 'sample') return smpStat(fd, v).filled > 0;
  if (fd.t === 'check') return v === true || v === false;
  if (Array.isArray(v)) return v.length > 0;
  return v !== undefined && v !== null && v !== '';
}
function evalRule(r, c, vals) {
  const fd = (c.fields || []).find(x => x.k === r.f); if (!fd || fd.off) return null;
  const v = vals[r.f], lvl = r.lvl || 'warn', min = numOf(r.min), max = numOf(r.max);
  const hit = extra => ({lvl, msg: (r.msg || 'تنبيه') + (extra || '')});
  if (r.t === 'opt') { if (!filled(fd, v)) return null; const vs = r.vals || []; return (Array.isArray(v) ? v.some(x => vs.includes(x)) : vs.includes(v)) ? hit() : null; }
  if (r.t === 'ratio') {
    const a = numOf(v), b = numOf(vals[r.of]); if (a == null || !b) return null;
    const pct = Math.round(a * 100 / b), ex = `: ${pct}٪ (${a} من ${b})`;
    if (lvl === 'info' || lvl === 'plus') return min == null || pct >= min ? hit(ex) : null;
    return min != null && pct < min ? hit(ex) : null;
  }
  let n;
  if (fd.t === 'sample') {
    const st = smpStat(fd, v); if (!st.filled) return null;
    if (r.t === 'min' && min != null && lvl !== 'info') { if (st.poor >= min) return null; return st.filled - st.poor > st.rows - min || st.filled >= st.rows ? hit(` (${st.poor} من ${st.filled})`) : null; }
    if (st.filled < st.rows) return null; n = st.poor;
  } else { n = numOf(v); if (n == null) return null; }
  if (lvl === 'info') return hit(`: ${num(n)}`);
  const out = r.t === 'range' ? (min != null && n < min) || (max != null && n > max) : r.t === 'min' ? min != null && n < min : r.t === 'max' ? max != null && n > max : false;
  return out ? hit() : null;
}
function critEval(c, vals) {
  const fields = (c.fields || []).filter(f => !f.off);
  if (!fields.length) return {c, state: 'guide', hits: [], missing: []};
  const hits = (c.rules || []).map(r => evalRule(r, c, vals)).filter(Boolean);
  const smpDone = fd => { const st = smpStat(fd, vals[fd.k]); if (st.filled >= st.rows) return true; const m = numOf((c.rules || []).find(x => x.f === fd.k && x.t === 'min')?.min); return m != null && (st.poor >= m || st.filled - st.poor > st.rows - m); };
  const missing = fields.filter(fd => fd.req && (fd.t === 'sample' ? !smpDone(fd) : !filled(fd, vals[fd.k])));
  const any = fields.some(fd => filled(fd, vals[fd.k]));
  const state = hits.some(h => h.lvl === 'fail') ? 'fail' : (missing.length || !any) ? 'pending' : hits.some(h => h.lvl === 'warn') ? 'warn' : 'ok';
  return {c, state, hits, missing};
}
function vilEval(v) {
  const res = C().villageCriteria.map(c => critEval(c, v.ev?.[c.id] || {}));
  const all = res.flatMap(r => r.hits.map(h => ({...h, c: r.c})));
  const by = l => all.filter(h => h.lvl === l);
  const scored = res.filter(r => r.state !== 'guide');
  const pendVisit = scored.filter(r => r.state === 'pending' && !r.c.later), pendLater = scored.filter(r => r.state === 'pending' && r.c.later);
  const fails = by('fail');
  const rec = fails.length ? {t: 'stop', label: 'التوقف عن دراسة القرية أو استبعادها'}
    : pendVisit.length ? {t: 'pending', label: `استكمال الزيارة الاستكشافية — باقي ${pendVisit.length} من معايير الزيارة`}
    : pendLater.length ? {t: 'verify', label: 'مستوفية مبدئياً — جاهزة للتحقق والقافلة'}
    : {t: 'ready', label: 'مستوفية — جاهزة لقرار المؤسسة'};
  return {res, fails, warns: by('warn'), plus: by('plus'), infos: by('info'), done: scored.filter(r => r.state !== 'pending').length, total: scored.length, rec};
}
const REC_C = {stop: '#b23b3b', pending: '#c38a0e', verify: '#3f6db3', ready: '#1f7a4a'};
const recChip = e => `<span class="chip st" style="--c:${REC_C[e.rec.t]}"><i></i>${e.rec.t === 'stop' ? 'توصية: توقف / استبعاد' : e.rec.t === 'pending' ? `تقييم ${e.done} من ${e.total}` : e.rec.t === 'verify' ? 'جاهزة للتحقق والقافلة' : 'جاهزة لقرار المؤسسة'}</span>`;
function recBox(e) {
  const li = (arr, cls) => arr.map(h => `<li class="hit-${cls}"><span>${esc(h.msg)} <span class="mute">— ${esc(h.c.n)}</span></span></li>`).join('');
  const items = li(e.fails, 'fail') + li(e.warns, 'warn') + li(e.plus, 'plus') + li(e.infos, 'info');
  return `<div class="rec rec-${e.rec.t}"><b>التوصية الآلية: ${esc(e.rec.label)}</b>${items ? `<ul class="hits">${items}</ul>` : ''}<small>التوصية مبنية على المعايير المسجلة — القرار النهائي للمؤسسة.</small></div>`;
}
const nextCritIdx = from => { const cs = C().villageCriteria; for (let i = from + 1; i < cs.length; i++) if ((cs[i].fields || []).some(f => !f.off)) return i; return -1; };
function updateSamples(root) {
  const max = incMax();
  $$('table[data-smp]', root).forEach(tb => {
    let fl = 0, poor = 0; const rows = +tb.dataset.rows;
    $$('tbody tr', tb).forEach(tr => { const n = numOf($('input[inputmode=decimal]', tr)?.value.replace(/[,،\s]/g, '')); const cell = $('.smpres', tr); if (n == null) { cell.textContent = ''; cell.className = 'smpres'; return; } fl++; const p = n < max; if (p) poor++; cell.textContent = p ? 'فقيرة' : 'غير فقيرة'; cell.className = 'smpres ' + (p ? 'poor' : 'notpoor'); });
    const sum = $(`[data-smpsum="${tb.dataset.smp}"]`, root); if (sum) sum.textContent = fl ? `الأسر الفقيرة: ${poor} من ${fl} أسرة مسجلة (العينة ${rows} أسر)` : `سجّل دخل كل أسرة في العينة (${rows} أسر).`;
  });
}

/* ---------- location & attendance helpers ---------- */
const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const hm = t => t ? new Date(t).toLocaleTimeString('ar-EG-u-nu-latn', {hour: 'numeric', minute: '2-digit'}) : '';
const dur = ms => { const m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)} س ${m % 60} د` : `${m} د`; };
function parseGeo(raw) {
  const s = digits(String(raw ?? '')).replace(/٫/g, '.').trim(); if (!s) return null;
  const ok = (a, b) => { const lat = +a, lng = +b; return isFinite(lat) && isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && (lat || lng) ? {lat, lng} : null; };
  let m = s.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/) || s.match(/@(-?\d+\.\d+),\s*(-?\d+\.\d+)/) || s.match(/[?&](?:q|query|ll|destination|center)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i) || s.match(/^\s*\(?\s*(-?\d{1,2}\.\d+)\s*[,،\s]\s*(-?\d{1,3}\.\d+)\s*\)?\s*$/);
  if (m) return ok(m[1], m[2]);
  const d = s.match(/(\d+)°\s*(\d+)['′]\s*([\d.]+)["″]?\s*([NS])[\s,،]*(\d+)°\s*(\d+)['′]\s*([\d.]+)["″]?\s*([EW])/i);
  if (d) { const f = (a, b, c, h) => (+a + b / 60 + c / 3600) * (/[SW]/i.test(h) ? -1 : 1); return ok(f(d[1], d[2], d[3], d[4]), f(d[5], d[6], d[7], d[8])); }
  return null;
}
const mapUrl = g => `https://www.google.com/maps?q=${(+g.lat).toFixed(6)},${(+g.lng).toFixed(6)}`;
const geoText = v => { if (!v) return ''; const g = parseGeo(v); return g ? `✓ ${g.lat.toFixed(5)}, ${g.lng.toFixed(5)}` : /^https:\/\//i.test(v) ? 'رابط مختصر — هيتحفظ كرابط بس من غير إحداثيات' : 'مش قادر أقرا الموقع من النص ده'; };
function kmBetween(a, b) { const r = x => x * Math.PI / 180, dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng); const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(h))); }
const readBuf = b => b.arrayBuffer ? b.arrayBuffer() : new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsArrayBuffer(b); });
async function exifInfo(file) {
  try {
    if (!/jpe?g/i.test(file.type || '') && !/\.jpe?g$/i.test(file.name || '')) return null;
    const v = new DataView(await readBuf(file.slice(0, 262144)));
    if (v.byteLength < 4 || v.getUint16(0) !== 0xFFD8) return null;
    let o = 2;
    while (o + 10 < v.byteLength) {
      const mk = v.getUint16(o), len = v.getUint16(o + 2);
      if (mk === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) return tiffInfo(v, o + 10);
      if ((mk & 0xFF00) !== 0xFF00 || mk === 0xFFDA) break;
      o += 2 + len;
    }
  } catch {}
  return null;
}
function tiffInfo(v, t) {
  const le = v.getUint16(t) === 0x4949, u16 = p => v.getUint16(p, le), u32 = p => v.getUint32(p, le);
  const ifd = p => { const n = u16(p), out = {}; for (let i = 0; i < n && i < 200; i++) { const e = p + 2 + i * 12; out[u16(e)] = {count: u32(e + 4), off: e + 8}; } return out; };
  const rat = (e, k) => { const p = t + u32(e.off) + k * 8; return u32(p) / (u32(p + 4) || 1); };
  const asc = e => { const p = e.count > 4 ? t + u32(e.off) : e.off; let s = ''; for (let i = 0; i < e.count - 1; i++) s += String.fromCharCode(v.getUint8(p + i)); return s; };
  const res = {}, tg = ifd(t + u32(t + 4));
  if (tg[0x8825]) { const g = ifd(t + u32(tg[0x8825].off)); if (g[2] && g[4]) { const dms = e => rat(e, 0) + rat(e, 1) / 60 + rat(e, 2) / 3600; let lat = dms(g[2]), lng = dms(g[4]); if (g[1] && asc(g[1]) === 'S') lat = -lat; if (g[3] && asc(g[3]) === 'W') lng = -lng; if (isFinite(lat) && isFinite(lng) && (lat || lng)) { res.lat = lat; res.lng = lng; } } }
  if (tg[0x8769]) { const ex = ifd(t + u32(tg[0x8769].off)); const e = ex[0x9003] || ex[0x9004]; if (e) { const m = asc(e).match(/(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/); if (m) res.taken = new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime(); } }
  return res;
}
function sessions(doc) {
  const ev = [...(doc?.ev || [])].sort((a, b) => a.t - b.t), out = []; let cur = null;
  for (const e of ev) { if (e.k === 'in') { if (cur) out.push(cur); cur = {in: e, out: null}; } else if (cur) { cur.out = e; out.push(cur); cur = null; } else out.push({in: null, out: e}); }
  if (cur) out.push(cur); return out;
}
const myToday = () => S.uid ? S.attToday.get(`${S.uid}_${dayKey()}`) : null;
const myOpen = () => { const last = sessions(myToday()).at(-1); return last && last.in && !last.out ? last : null; };
const placeName = e => e ? (e.vid ? (vilName(e.vid) || 'قرية محذوفة') : (e.place || 'مكان آخر')) : '';
const SRC = {gps: 'GPS الجهاز', photo: 'من الصورة', link: 'من رابط الخرائط'};
function evFlags(e) {
  if (!e) return [];
  if (e.v2) return capFlags(e);
  const f = [], max = numOf(C().att?.maxKm) || 3;
  if (e.lat == null) f.push(e.link ? ['warn', 'رابط بدون إحداثيات — افتحه للتأكد'] : ['bad', 'بدون موقع']);
  if (e.dist != null && e.dist > max) f.push(['bad', `بعيد عن القرية ${(+e.dist).toFixed(1)} كم`]);
  if (e.photoAge != null && e.photoAge > 30) f.push(['warn', `الصورة متصوّرة قبل التسجيل بـ ${e.photoAge} دقيقة`]);
  return f;
}
const flagHtml = f => f.map(([l, m]) => `<span class="chip st" style="--c:${l === 'bad' ? '#b23b3b' : l === 'ok' ? '#1f7a4a' : l === 'info' ? '#8a968f' : '#b8893c'}"><i></i>${esc(m)}</span>`).join(' ');
function evCell(e, lab) {
  if (!e) return `<div class="evc"><b class="mute">${lab}: —</b></div>`;
  const g = e.lat != null ? {lat: e.lat, lng: e.lng} : null, fl = evFlags(e);
  return `<div class="evc"><b>${lab} ${esc(hm(e.t))}</b>${e.v2 && e.cap ? `<small class="mute">الصورة اتلقطت ${esc(fmtTime(e.cap))}${e.locTs ? ` · الموقع اتقرا ${esc(hm(e.locTs))}` : ''}</small>` : ''}<span>${esc(placeName(e))}</span>${e.v2 && e.photo && okId(e.photo.id) ? `<button type="button" class="imgbtn" data-act="img-view" data-fid="${esc(e.photo.id)}" data-name="صورة ${esc(lab)}" aria-label="عرض صورة ${esc(lab)}" style="width:76px;height:76px;border-radius:10px;overflow:hidden;display:block;border:1px solid var(--line)"><img src="${OE.blobSrc(e.photo.id)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></button>` : ''}
    <span class="evm">${e.src ? `<span class="tag">${esc(SRC[e.src] || e.src)}${e.acc ? ` ±${num(e.acc)} م` : ''}</span>` : ''}${e.dist != null ? `<span class="tag">${(+e.dist).toFixed(1)} كم من القرية</span>` : ''}${g ? `<a href="${mapUrl(g)}" target="_blank" rel="noopener">${e.v2 ? 'عرض الموقع على خرائط Google' : 'الخريطة'}</a>` : e.link && /^https:\/\//i.test(e.link) ? `<a href="${esc(e.link)}" target="_blank" rel="noopener">الرابط</a>` : ''}${e.photo && okId(e.photo.id) ? `<button class="linkbtn" data-act="img-view" data-fid="${esc(e.photo.id)}" data-name="${esc(e.photo.name || 'صورة الموقع')}">الصورة</button>` : ''}</span>
    ${fl.length ? `<span>${flagHtml(fl)}</span>` : ''}${e.note ? `<small class="mute">${esc(e.note)}</small>` : ''}</div>`;
}

/* ---------- national ID ---------- */
function parseNid(raw) {
  const s = digits(raw).replace(/\D/g, '');
  if (s.length !== 14) return {ok: false, msg: 'الرقم القومي لازم يكون 14 رقم'};
  const cen = s[0] === '2' ? 1900 : s[0] === '3' ? 2000 : 0;
  if (!cen) return {ok: false, msg: 'أول رقم في الرقم القومي لازم يكون 2 أو 3'};
  const y = cen + +s.slice(1, 3), m = +s.slice(3, 5), d = +s.slice(5, 7), dt = new Date(Date.UTC(y, m - 1, d));
  if (m < 1 || m > 12 || dt.getUTCDate() !== d || dt > new Date()) return {ok: false, msg: 'تاريخ الميلاد داخل الرقم القومي غير صحيح'};
  const now = new Date(); let age = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age--;
  return {ok: true, age, gender: (+s[12]) % 2 ? 'ذكر' : 'أنثى', gov: NIDGOV[s.slice(7, 9)] || 'محافظة غير معروفة', birth: `${d}/${m}/${y}`};
}
const nidText = v => { if (!v) return ''; const p = parseNid(v); return p.ok ? `مواليد ${p.birth} · ${p.age} سنة · ${p.gender} · ${p.gov}` : p.msg; };

/* ---------- fields ---------- */
function showVal(fd, v, compact) {
  if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return '<span class="mute">—</span>';
  switch (fd.t) {
    case 'multiselect': return (Array.isArray(v) ? v : [v]).map(x => `<span class="tag">${esc(x)}</span>`).join(' ');
    case 'check': return v ? 'نعم' : 'لا';
    case 'date': return esc(fmtDay(v));
    case 'number': return `<span class="mono">${esc(typeof v === 'number' ? num(v) : v)}</span>`;
    case 'phone': return `<bdi class="mono">${esc(v)}</bdi>`;
    case 'geo': { const g = parseGeo(v); return g ? `<a href="${mapUrl(g)}" target="_blank" rel="noopener">فتح في الخرائط</a> <small class="mute mono">${g.lat.toFixed(5)}, ${g.lng.toFixed(5)}</small>` : /^https:\/\//i.test(v) ? `<a href="${esc(v)}" target="_blank" rel="noopener">فتح الرابط</a>` : esc(v); }
    case 'village': { const n = vilName(v); return n ? (can('vil_view') ? `<a href="#vil-${esc(v)}">${esc(n)}</a>` : esc(n)) : '<span class="mute">قرية محذوفة</span>'; }
    case 'sample': { const st = smpStat(fd, v); return st.filled ? `<b>${st.poor}</b> ${st.poor >= 3 && st.poor <= 10 ? 'أسر فقيرة' : 'أسرة فقيرة'} من ${st.filled}${st.filled < st.rows ? ` <span class="mute">(العينة ${st.rows})</span>` : ''}${st.tk ? ` <span class="mute">· ${st.tk} تكافل وكرامة</span>` : ''}` : '<span class="mute">—</span>'; }
    case 'nid': { const p = parseNid(v); return `<bdi class="mono">${esc(v)}</bdi>${!compact && p.ok ? `<small class="nidx">${esc(nidText(v))}</small>` : ''}`; }
    default: return esc(v).replace(/\n/g, '<br>');
  }
}
function fieldInput(fd, v, name) {
  const lab = `<span class="lab">${esc(fd.l)}${fd.req ? ' <b class="req">*</b>' : ''}</span>`;
  const err = `<small class="err" data-err="${name}"></small>`;
  const opts = fd.opts || [];
  if (fd.t === 'multiselect') {
    const arr = Array.isArray(v) ? v : (v ? [v] : []);
    return `<fieldset class="fld w"><legend>${lab}</legend>${opts.length > 8 ? `<input type="search" class="chipq" data-chipq placeholder="ابحث في الاختيارات…" aria-label="بحث في ${esc(fd.l)}">` : ''}<div class="chips">${opts.map(o => `<label class="pick"><input type="checkbox" name="${name}" value="${esc(o)}" ${arr.includes(o) ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div>${err}</fieldset>`;
  }
  if (fd.t === 'sample') {
    const rows = Math.max(1, +fd.rows || 10), rs = Array.isArray(v?.rows) ? v.rows : [];
    return `<fieldset class="fld w"><legend>${lab}</legend><p class="mute" style="margin:0 0 6px;font-size:13px">الأسرة بتتحسب فقيرة لو دخلها الشهري أقل من ${num(incMax())} جنيه. اسم الأسرة اختياري.</p><div class="tw"><table class="smp" data-smp="${name}" data-rows="${rows}"><thead><tr><th>#</th><th>الأسرة / العنوان</th><th>الدخل الشهري</th><th>تكافل</th><th>النتيجة</th></tr></thead><tbody>${Array.from({length: rows}, (_, i) => { const r = rs[i] || {}; return `<tr><td>${i + 1}</td><td><input name="${name}__n${i}" value="${esc(r.n)}" aria-label="الأسرة ${i + 1}"></td><td><input name="${name}__i${i}" inputmode="decimal" dir="ltr" value="${esc(r.inc)}" aria-label="دخل الأسرة ${i + 1}"></td><td><input type="checkbox" name="${name}__t${i}" ${r.tk ? 'checked' : ''} aria-label="تكافل وكرامة للأسرة ${i + 1}"></td><td class="smpres"></td></tr>`; }).join('')}</tbody></table></div><p class="smpsum" data-smpsum="${name}"></p>${err}</fieldset>`;
  }
  let ctl;
  switch (fd.t) {
    case 'village': {
      const vs = vilList(), groups = [...new Set(vs.map(x => x.f?.gov || ''))];
      ctl = `<select name="${name}" data-vsel><option value="">— اختر القرية —</option>${groups.map(g => `<optgroup label="${esc(g || 'بدون محافظة')}">${vs.filter(x => (x.f?.gov || '') === g).map(x => `<option value="${esc(x.id)}" ${x.id === v ? 'selected' : ''}>${esc(x.f?.name || '')}${x.f?.center ? ' — ' + esc(x.f.center) : ''}</option>`).join('')}</optgroup>`).join('')}${v && !vs.some(x => x.id === v) ? `<option value="${esc(v)}" selected>${esc(vilName(v) || 'قرية غير متاحة')}</option>` : ''}</select>${vs.length ? '' : '<small class="mute">مفيش قرى مسجلة لسه — أضفها من صفحة القرى.</small>'}`; break;
    }
    case 'textarea': ctl = `<textarea name="${name}" rows="3">${esc(v)}</textarea>`; break;
    case 'select': ctl = `<select name="${name}"><option value="">— اختر —</option>${opts.map(o => `<option value="${esc(o)}" ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}${v && !opts.includes(v) ? `<option value="${esc(v)}" selected>${esc(v)}</option>` : ''}</select>`; break;
    case 'check': ctl = `<span class="pick" style="justify-self:start"><input type="checkbox" name="${name}" ${v ? 'checked' : ''}><span>نعم</span></span>`; break;
    case 'date': ctl = `<input type="date" name="${name}" value="${esc(v)}">`; break;
    case 'number': ctl = `<input type="text" inputmode="decimal" dir="ltr" name="${name}" value="${esc(v)}">`; break;
    case 'phone': ctl = `<input type="tel" inputmode="tel" dir="ltr" name="${name}" value="${esc(v)}">`; break;
    case 'geo': ctl = `<input type="text" dir="ltr" name="${name}" data-geo value="${esc(v)}" placeholder="https://maps.google.com/… أو 27.18, 31.18" autocomplete="off"><small class="geoinfo mute">${esc(geoText(v))}</small>`; break;
    case 'nid': ctl = `<input type="text" inputmode="numeric" dir="ltr" maxlength="20" name="${name}" data-nid value="${esc(v)}" autocomplete="off"><small class="nidinfo mute">${esc(nidText(v))}</small>`; break;
    default: ctl = `<input type="text" name="${name}" value="${esc(v)}">`;
  }
  return `<label class="fld ${fd.t === 'textarea' ? 'w' : ''}">${lab}${ctl}${err}</label>`;
}
function readField(form, fd, name) {
  if (fd.t === 'sample') {
    const rows = Math.max(1, +fd.rows || 10), out = [];
    for (let i = 0; i < rows; i++) {
      const n = ($(`[name="${name}__n${i}"]`, form)?.value || '').trim(), iv = digits($(`[name="${name}__i${i}"]`, form)?.value || '').replace(/[,،\s]/g, '').replace('٫', '.');
      out.push({n, inc: iv === '' || isNaN(+iv) ? '' : +iv, tk: !!$(`[name="${name}__t${i}"]`, form)?.checked});
    }
    return {rows: out};
  }
  if (fd.t === 'multiselect') return $$(`[name="${name}"]:checked`, form).map(i => i.value);
  const el = $(`[name="${name}"]`, form); if (!el) return '';
  if (fd.t === 'check') return el.checked;
  let v = el.value.trim();
  if (fd.t === 'nid') return digits(v).replace(/\D/g, '');
  if (fd.t === 'phone') return digits(v).replace(/[^\d+]/g, '');
  if (fd.t === 'number' && v !== '') { const n = Number(digits(v).replace(/[,،\s]/g, '').replace('٫', '.')); return isNaN(n) ? {bad: v} : n; }
  return v;
}
function collect(form, fields, prefix, soft, quiet) {
  const out = {}, errs = {};
  for (const fd of fields) {
    if (fd.off) continue;
    const name = prefix + fd.k; let v = readField(form, fd, name);
    if (v && typeof v === 'object' && 'bad' in v) { errs[name] = 'اكتب رقم صحيح'; v = ''; }
    else if (!soft && fd.req && fd.t !== 'check' && (v === '' || (Array.isArray(v) && !v.length))) errs[name] = 'حقل إجباري';
    else if (fd.t === 'nid' && v) { const p = parseNid(v); if (!p.ok) errs[name] = p.msg; }
    else if (fd.t === 'phone' && v && !/^\+?\d{8,15}$/.test(v)) errs[name] = 'رقم تليفون غير صحيح';
    else if (fd.t === 'geo' && v && !parseGeo(v) && !/^https:\/\//i.test(v)) errs[name] = 'الصق رابط من خرائط جوجل أو إحداثيات زي 27.18, 31.18';
    out[fd.k] = v;
  }
  const keys = Object.keys(errs);
  if (quiet) return {out, ok: !keys.length};
  $$('.err', form).forEach(e => e.textContent = '');
  keys.forEach(n => { const e = $(`[data-err="${n}"]`, form); if (e) e.textContent = errs[n]; });
  if (keys.length) $(`[data-err="${keys[0]}"]`, form)?.closest('.fld')?.scrollIntoView({block: 'center', behavior: 'smooth'});
  return {out, ok: !keys.length};
}
function groupBySec(fields) { const m = new Map(); fields.forEach(fd => { const s = fd.sec || 'بيانات أخرى'; if (!m.has(s)) m.set(s, []); m.get(s).push(fd); }); return [...m]; }
function famNids(d) {
  const out = [], cfg = C();
  cfg.familyFields.filter(x => x.t === 'nid').forEach(fd => { const v = d.f?.[fd.k]; if (v) out.push({v: String(v), kid: null}); });
  cfg.childFields.filter(x => x.t === 'nid').forEach(fd => (d.kids || []).forEach(k => { if (k[fd.k]) out.push({v: String(k[fd.k]), kid: k.id}); }));
  return out;
}
function findDup(values, selfFid, selfKid) {
  const vals = values.filter(Boolean).map(String); if (!vals.length) return null;
  for (const [id, d] of S.fams) for (const n of famNids(d)) {
    if (!vals.includes(n.v)) continue;
    if (id === selfFid && (selfKid === undefined ? n.kid === null : n.kid === selfKid)) continue;
    return {v: n.v, code: d.code || '', name: d.f?.name || ''};
  }
  return null;
}

/* ---------- writes ---------- */
const Q = {};
function enqueue(key, fn) {
  const run = async () => { try { return await fn(); } catch (e) { if (e?.code === 'unavailable') { await sleep(400 + Math.random() * 600); return fn(); } throw e; } };
  const p = (Q[key] || Promise.resolve()).then(run);
  Q[key] = p.catch(() => {});
  return p;
}
function docUpdate(col, id, patch, msg) {
  return enqueue(col + '/' + id, async () => {
    const cur = ({villages: S.vils, custody: S.cus}[col] || S.fams).get(id); if (!cur) throw {code: 'gone', message: col === 'villages' ? 'القرية غير موجودة' : col === 'custody' ? 'العهدة غير موجودة' : 'ملف الأسرة غير موجود'};
    const p = typeof patch === 'function' ? patch(cur) : {...patch};
    p.up = Date.now();
    if (msg) p.log = [{t: Date.now(), u: S.uid, a: msg}, ...(cur.log || [])].slice(0, 100);
    await S.db.doc(col + '/' + id).update(p);
  });
}
const famUpdate = (id, patch, msg) => docUpdate('families', id, patch, msg);
const vilUpdate = (id, patch, msg) => docUpdate('villages', id, patch, msg);
const cusUpdate = (id, patch, msg) => docUpdate('custody', id, patch, msg);
function errMsg(e) {
  switch (e?.code) {
    case 'invalid_argument': return 'تم رفض الحفظ — غالباً حسابك على الرابط للقراءة فقط. اطلب من المالك مشاركته معك بصلاحية Contributor أو أعلى.';
    case 'quota_exceeded': return 'امتلأت سعة قاعدة البيانات — تواصل مع مدير النظام.';
    case 'resource_exhausted': return 'طلبات كثيرة في وقت قصير — حاول بعد لحظات.';
    case 'unavailable': return 'مشكلة اتصال مؤقتة — حاول مرة تانية.';
    case 'revoked': return 'تم سحب صلاحية الوصول لهذا النظام.';
    case 'gone': return e.message;
    case 'viewas': return 'وضع «عرض كـ» للعرض فقط — اخرج منه عشان تحفظ أي تعديل.';
    default: return 'حصل خطأ أثناء الحفظ' + (e?.message ? ': ' + e.message : '');
  }
}
function assetErr(e, name) {
  const m = {too_large: 'الملف أكبر من المسموح (20 ميجا)', unsupported_type: 'صيغة غير مدعومة — ارفع صورة (JPG / PNG) أو PDF', quota_or_state: 'امتلأت مساحة المرفقات', rate_limited: 'رفع كتير في وقت قصير — استنى شوية وجرّب تاني', not_granted: 'رفع الملفات غير متاح لحسابك', capability_disabled: 'رفع الملفات غير متاح حالياً', viewas: 'وضع «عرض كـ» للعرض فقط'}[e?.code || e?.message];
  return `«${name}»: ${m || 'تعذّر رفع الملف'}`;
}
async function nextCode(path = 'cfg/counter', pool = S.fams) {
  const ref = S.db.doc(path), holder = S.uid || uid('t');
  const maxLoaded = Math.max(0, ...[...pool.values()].map(f => parseInt(String(f.code || '').replace(/\D/g, '')) || 0));
  for (let i = 0; i < 8; i++) {
    let r; try { r = await ref.acquire({holder, ttlMs: 5000}); } catch { r = {acquired: true}; }
    if (r.acquired) {
      const snap = await ref.get(); const n = Math.max(snap.exists ? (+snap.data().n || 0) : 0, maxLoaded) + 1;
      await ref.set({n}); return n;
    }
    await sleep(300 + Math.random() * 500);
  }
  return maxLoaded + 1;
}
const OKT = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
async function prepFile(f) {
  if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) return {blob: f, type: 'application/pdf'};
  const isImg = (f.type || '').startsWith('image/') || /\.(heic|heif|jpe?g|png|webp|gif|bmp)$/i.test(f.name);
  if (!isImg) throw {code: 'unsupported_type'};
  if (OKT.includes(f.type) && f.size < 1.5e6) return {blob: f, type: f.type};
  try {
    const bmp = await createImageBitmap(f); const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.84));
    if (!blob) throw 0; return {blob, type: 'image/jpeg'};
  } catch { if (OKT.includes(f.type)) return {blob: f, type: f.type}; throw {code: 'unsupported_type'}; }
}

/* ---------- ui helpers ---------- */
let toastT = 0;
function toast(msg, kind) { toastEl.textContent = msg; toastEl.className = 'toast on' + (kind ? ' ' + kind : ''); clearTimeout(toastT); toastT = setTimeout(() => toastEl.className = 'toast', kind === 'bad' ? 6000 : 3200); }
function openModal(html, wide) {
  if (S.va) html = html.replace('</header>', '</header><p class="note">وضع «عرض كـ» للعرض فقط — مفيش تعديل هيتحفظ.</p>');
  modal.innerHTML = `<div class="sheet ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">${prjBanner(html)}</div>`;
  modal.classList.add('on'); document.body.style.overflow = 'hidden';
  setTimeout(() => $('.sheet input:not([type=hidden]):not([type=checkbox]),.sheet select,.sheet textarea,.sheet button.btn', modal)?.focus(), 30);
}
function closeModal() { const c = S.modalCancel; S.modalCancel = null; modal.classList.remove('on'); modal.innerHTML = ''; document.body.style.overflow = ''; if (c) c(); }
const fv = (form, name) => $(`[name="${name}"]`, form)?.value || '';
const mh = t => `<header class="mh"><h2>${t}</h2><button type="button" class="x" data-act="modal-close" aria-label="إغلاق">×</button></header>`;
function ask(title, body, okLabel = 'تأكيد', danger = false) {
  return new Promise(res => {
    openModal(`${mh(esc(title))}<p>${esc(body)}</p><footer class="mf"><button class="btn ${danger ? 'danger' : 'pri'}" id="askOk">${esc(okLabel)}</button><button class="btn ghost" data-act="modal-close">إلغاء</button></footer>`);
    S.modalCancel = () => res(false);
    $('#askOk').onclick = () => { S.modalCancel = null; closeModal(); res(true); };
  });
}
async function fillNames() {
  const els = $$('[data-uid]'); if (!els.length) return;
  const ids = [...new Set(els.map(e => e.dataset.uid).filter(Boolean))];
  let ps = {}; if (S.user && ids.length) { try { ps = await S.user.profiles(ids); } catch {} }
  let fresh = false; for (const [k, p] of Object.entries(ps)) if (p?.name && S.names[k] !== p.name) { S.names[k] = p.name; fresh = true; }
  if (fresh && ['attendance', 'custody', 'config'].includes(route())) soon();
  els.forEach(e => { const p = ps[e.dataset.uid]; if ('email' in e.dataset) e.textContent = p?.email || ''; else e.textContent = e.dataset.uid ? (p?.name || 'مستخدم') : '—'; });
}
const who = id => `<span data-uid="${esc(id || '')}">…</span>`;
const deny = () => `<div class="empty"><h3>الصفحة دي مش متاحة لصلاحياتك</h3><p>اطلب من مدير النظام تعديل دورك.</p></div>`;
const meter = pct => `<div class="meter"><span style="width:${Math.max(0, Math.min(100, pct))}%"></span></div>`;
const ICONS = {
  egg: '<path d="M12 3c-3.6 0-6.5 6-6.5 10.5a6.5 6.5 0 0 0 13 0C18.5 9 15.6 3 12 3z" fill="currentColor"/>',
  fish: '<path d="M2.5 12c3-4.8 9-6 13.5-2.2L21 6.5v11L16 14.2C11.5 18 5.5 16.8 2.5 12z" fill="currentColor"/><circle cx="7.5" cy="11.2" r="1.2" style="fill:var(--brand)"/>',
  goat: '<path d="M7 3.5C5 5.5 5 8.5 7.2 10.5M17 3.5c2 2 2 5-.2 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 8c3.2 0 5 2.6 5 6.2 0 3.4-2.2 6.3-5 6.3s-5-2.9-5-6.3C7 10.6 8.8 8 12 8z" fill="currentColor"/>',
  leaf: '<path d="M4.5 19.5C4.5 10 10 4.5 20 4.5c0 10-5.5 15.5-15 15.5z" fill="currentColor"/><path d="M5 19 13.5 10.5" style="stroke:var(--brand)" stroke-width="1.6"/>',
  box: '<rect x="3.5" y="7" width="17" height="13" rx="2" fill="currentColor"/><path d="M8 7V4.5h8V7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 12h17" style="stroke:var(--brand)" stroke-width="1.6"/>'
};
function progIcon(p) {
  const s = `${p.f?.name || ''} ${p.f?.kind || ''}`;
  const k = /دواجن|دجاج|طيور|بط|داجن|سمان|أرانب/.test(s) ? 'egg' : /سمك|أسماك|سمكي/.test(s) ? 'fish' : /ماعز|أغنام|مواشي|عجول|جاموس|أبقار|حيوان/.test(s) ? 'goat' : /زراع|خضر|نبات|صوب|شتلات/.test(s) ? 'leaf' : 'box';
  return `<span class="pico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg></span>`;
}

/* ---------- render core ---------- */
const route = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };
const curFam = () => { const h = route(); return h.startsWith('fam-') ? h.slice(4) : ''; };
function navHtml() {
  const h = route(), sec = h.startsWith('fam-') ? 'families' : h.startsWith('prog-') || h.startsWith('ses-') ? 'programs' : h.startsWith('vil-') ? 'villages' : h.startsWith('cus-') ? 'custody' : (h || (can('reports') ? 'home' : 'families'));
  const items = [];
  if (can('reports')) items.push(['home', 'لوحة المتابعة']);
  items.push(['prj', `<span style="opacity:.75">المشروع:</span> ${esc(prjName(curPrj()))}`]);
  if (can('vil_view')) items.push(['villages', 'القرى']);
  if (can('att_self') || can('att_view')) items.push(['attendance', 'الحضور الميداني']);
  if (can('fam_view')) items.push(['families', 'ملفات الأسر']);
  if (can('prog_view')) items.push(['programs', 'البرامج']);
  if (can('prog_view') && planFor(curPrj())) items.push(['plan', 'خطة العمل']);
  if (can('cus_self') || cusSeeAll() || isMgr()) { const n = myApprovals().length; items.push(['custody', `العُهد${n ? ` <b class="nb">${n}</b>` : ''}`]); }
  if (can('vil_view') || can('fam_view')) items.push(['guide', 'دليل الزيارة']);
  if (can('settings') || can('users')) items.push(['config', 'الإعدادات']);
  return items.map(([k, l]) => `<a href="#${k}" class="${sec === k ? 'on' : ''}">${l}</a>`).join('');
}
function renderTop() {
  const org = C().org?.name || 'عُمار الخير';
  $('#orgName').textContent = org; $('#orgEn').textContent = C().org?.en || ''; document.title = org + ' — نظام الأسر';
  $('#foot').innerHTML = `<span class="tile"><img src="logo-mark.png" alt=""></span><span id="fName"></span><b id="fEn"></b><span id="fTag"></span>`;
  $('#fName').textContent = org; $('#fEn').textContent = C().org?.en || ''; $('#fTag').textContent = C().org?.tagline ? '· ' + C().org.tagline : '';
  $('#nav').innerHTML = S.state === 'ready' ? navHtml() : '';
  const me = $('#me');
  const vb = $('#vabar');
  if (vb && S.va) { vb.hidden = false; vb.innerHTML = `<span>بتشوف السيستم زي <b id="vaName"></b> (<span id="vaRole"></span>) — للعرض فقط</span><button class="btn sm" data-act="va-open">تبديل الموظف</button><button class="btn sm" data-act="va-exit">خروج من «عرض كـ»</button>`; $('#vaName').textContent = S.me?.name || 'مستخدم'; $('#vaRole').textContent = S.owner ? 'مالك النظام' : (member()?.active === false ? 'حساب متوقف' : myRole()?.n || 'بدون دور'); }
  else if (vb) { vb.hidden = true; vb.innerHTML = ''; }
  if (S.me?.id) { me.innerHTML = `${!S.va && S.state === 'ready' && canViewAs() ? `<button class="vabtn" data-act="va-open" title="عرض كـ" aria-label="عرض النظام كمستخدم آخر"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg></button>` : ''}<img src="${esc(S.me.avatarUrl)}" alt=""><span><span id="meName"></span><small id="meRole"></small></span>`; $('#meName').textContent = S.me.name || 'أنت'; $('#meRole').textContent = S.owner ? 'مالك النظام' : (myRole()?.n || ''); }
  else me.innerHTML = '';
  $('#banner').textContent = S.state === 'ready' && S.canWrite === false ? 'حسابك على رابط النظام للقراءة فقط، فمش هتقدر تحفظ أي تعديل. اطلب من المالك مشاركة الرابط معك بصلاحية Contributor.' : '';
}
function render() {
  S.lockCtx = false;
  renderTop();
  if (S.state !== 'ready') { view.innerHTML = gateHtml(); return; }
  const h = route(); let html; syncPrj(h);
  if (h === 'prj') html = pagePrj();
  else if (h.startsWith('fam-')) html = pageFamily(h.slice(4));
  else if (h.startsWith('prog-')) html = S.progs.get(h.slice(5)) && !progInScope({id: h.slice(5), ...S.progs.get(h.slice(5))}) ? '<div class="empty"><h3>البرنامج ده خارج نطاقك</h3><p><a href="#programs">رجوع للبرامج</a></p></div>' : pageProgram(h.slice(5));
  else if (h.startsWith('ses-')) html = pageSes(h.slice(4));
  else if (h.startsWith('vil-')) html = pageVillage(h.slice(4));
  else if (h === 'villages') html = pageVillages();
  else if (h === 'guide') html = pageGuide();
  else if (h === 'attendance') html = pageAttendance();
  else if (h === 'custody') html = pageCustody();
  else if (h.startsWith('cus-')) html = pageCus(h.slice(4));
  else if (h === 'families') html = pageFamilies();
  else if (h === 'programs') html = pageProgs();
  else if (h === 'plan') html = pagePlan();
  else if (h === 'config') html = pageConfig();
  else html = can('reports') ? pageHome() : can('fam_view') ? pageFamilies() : `<div class="empty"><h3>أهلاً بيك</h3><p>دورك الحالي مالوش صفحات متاحة — كلّم مدير النظام.</p></div>`;
  view.innerHTML = html; fillNames();
}
let rq = false, held = false;
const typing = () => { if (ssOpen) return true; const a = document.activeElement; return a && view.contains(a) && a.matches('input:not([type=file]):not([type=checkbox]):not([type=color]),textarea'); };
function soon() { if (rq) return; rq = true; requestAnimationFrame(() => { rq = false; if (typing() || sesHold()) { held = true; return; } held = false; render(); }); }
view.addEventListener('focusout', () => { if (held) setTimeout(() => { if (held && !typing() && !sesHold()) { held = false; render(); } }, 250); });

function plateHtml(cls) {
  const o = C().org || {};
  return `<div class="plate ${cls}"><img class="pm" src="logo-mark.png" alt=""><img class="pw" src="logo-word.png" alt="عمار الخير">${o.en ? `<span class="pe">${esc(o.en)}</span>` : ''}${o.tagline ? `<span class="pt">${esc(o.tagline)}</span>` : ''}</div>`;
}
function gateHtml() {
  const org = esc(C().org?.name || 'عُمار الخير');
  let body;
  switch (S.state) {
    case 'loading': body = '<p class="mute">جاري تحميل بيانات النظام…</p>'; break;
    case 'slow': body = '<p>البيانات لسه ما وصلتش — اتأكد من الاتصال بالإنترنت. الصفحة هتكمل لوحدها أول ما الاتصال يرجع.</p>'; break;
    case 'nodb': body = '<p>افتح النظام وانت مسجّل الدخول بحسابك على Claude عشان تقدر تشوف البيانات.</p>'; break;
    case 'noid': body = '<p>تعذّر التعرف على حسابك على هذا النظام. اطلب من مدير النظام إضافتك من داخل نفس المؤسسة.</p>'; break;
    case 'inactive': body = '<p>حسابك متوقف حالياً على النظام — تواصل مع مدير النظام.</p>'; break;
    case 'denied': body = `<p>أهلاً <b id="gName"></b>، حسابك لسه مش مضاف على النظام.</p>${S.reqs.has(S.uid) ? '<p class="chip st" style="--c:#1f7a4a"><i></i>تم إرسال طلبك — في انتظار موافقة مدير النظام</p>' : '<button class="btn pri" data-act="req-access">اطلب الانضمام للنظام</button>'}`; break;
    default: body = `<p>${esc(S.msg || 'حصل خطأ')}</p>`;
  }
  setTimeout(() => { const g = $('#gName'); if (g) g.textContent = S.me?.name || ''; });
  return `<div class="gate">${plateHtml('')}<h1>${org}</h1><p class="mute">نظام متابعة الأسر وبرامج المشروعات</p>${body}</div>`;
}

/* ---------- home ---------- */
function bars(rows, fixedMax) {
  const max = fixedMax || Math.max(1, ...rows.map(r => r.v));
  return `<div class="bars">${rows.map(r => `<div class="brow"><span>${esc(r.l)}</span><span class="bt"><span style="width:${Math.round(r.v * 100 / max)}%;--c:${r.c ? col(r.c) : 'var(--pri)'}"></span></span><b>${esc(r.t ?? num(r.v))}</b></div>`).join('')}</div>`;
}
function pageHomeOld() {
  const cfg = C(), all = famList(), stages = cfg.stages;
  if (!all.length) return `<div class="phead"><div><h1>أهلاً بيك في نظام ${esc(cfg.org?.name || 'عُمار الخير')}</h1><p class="sub">مفيش أسر مسجلة لسه. ثلاث خطوات وتبدأ:</p></div></div>
    <div class="steps">
      <a class="panel stepc" href="#config" style="text-decoration:none;color:inherit"><span class="no">1</span><h3>راجع الإعدادات</h3><p>عدّل حقول الأسرة والأبناء، المراحل، بنود دراسة الحالة، ومعايير اختيار القرى حسب نماذج المؤسسة.</p></a>
      <a class="panel stepc" href="#villages" style="text-decoration:none;color:inherit"><span class="no">2</span><h3>سجّل القرى وقيّمها</h3><p>الفريق الميداني يسجّل الزيارة الاستكشافية لكل قرية بالمعايير الثمانية، والسيستم يطلع التوصية.</p></a>
      <a class="panel stepc" href="#programs" style="text-decoration:none;color:inherit"><span class="no">3</span><h3>راجع برامج المشروعات</h3><p>الدواجن والماعز ومزرعة الأسماك جاهزين — حدّد العدد المستهدف والتكلفة.</p></a>
      <div class="panel stepc"><span class="no">4</span><h3>سجّل أول أسرة</h3><p>أضف بيانات الأسرة والأبناء ثم ارفع مرفقات دراسة الحالة.</p>${can('fam_add') ? '<button class="btn pri" data-act="new-fam" style="justify-self:start">+ أسرة جديدة</button>' : ''}</div>
    </div>`;
  const cnt = id => all.filter(f => f.stage === id).length;
  const accIds = new Set(stages.filter(s => s.enroll).map(s => s.id));
  const acc = all.filter(f => accIds.has(f.stage)).length, first = stages[0];
  const linked = all.filter(f => enrolls(f).length).length;
  const kids = all.reduce((a, f) => a + (f.kids || []).length, 0);
  const avg = Math.round(all.reduce((a, f) => a + studyStat(f).pct, 0) / all.length);
  const govFd = cfg.familyFields.find(x => x.k === 'gov');
  const govRows = govFd ? Object.entries(all.reduce((m, f) => { const g = f.f?.gov || 'غير محدد'; m[g] = (m[g] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([l, v]) => ({l, v})) : [];
  const progRows = progList().map(p => { const n = progCount(p.id), cap = +p.f?.capacity || 0; return {l: p.f?.name || 'برنامج', v: cap ? Math.min(100, Math.round(n * 100 / cap)) : 0, t: cap ? `${n}/${cap}` : `${n} أسرة`, c: '#1f7a4a'}; });
  const pending = first ? all.filter(f => f.stage === first.id).map(f => ({f, s: studyStat(f)})).sort((a, b) => b.s.pct - a.s.pct).slice(0, 8) : [];
  const acts = all.flatMap(f => (f.log || []).slice(0, 6).map(l => ({...l, f}))).sort((a, b) => b.t - a.t).slice(0, 10);
  const vils = can('vil_view') ? vilList() : [];
  const attPanel = can('att_view') ? todayPanel().replace('style="margin-top:16px"', '') : '';
  const ap = myApprovals(), cusPanel = ap.length ? `<section class="panel"><h2>عُهد تنتظر اعتمادك (${ap.length})</h2><div class="list">${ap.slice(0, 6).map(c => `<a class="li" href="#cus-${esc(c.id)}"><span><span class="code">${esc(c.code)}</span> · <b>${who(c.u)}</b> — ${esc(cusPending(c))}</span><span class="btn sm pri">مراجعة</span></a>`).join('')}</div></section>` : '';
  const vilPanel = vils.length ? `<section class="panel"><h2>القرى حسب المرحلة</h2>${bars(C().villageStages.map(s => ({l: s.n, v: vils.filter(v => v.stage === s.id).length, c: s.c})))}<p style="margin:12px 0 0"><a href="#villages">كل القرى (${num(vils.length)})</a></p></section>` : '';
  return `<div class="phead"><div><h1>${num(all.length)} أسرة مسجلة، ${num(acc)} منها مقبولة</h1><p class="sub">${first ? `${num(cnt(first.id))} ملف ${esc(first.n)} · ` : ''}${num(linked)} أسرة مرتبطة ببرامج المشروعات</p></div>
    <div class="acts">${can('fam_add') ? '<button class="btn pri" data-act="new-fam">+ أسرة جديدة</button>' : ''}</div></div>
  <div class="kpis">
    <div class="kpi"><b>${num(all.length)}</b><span>إجمالي الأسر</span></div>
    ${stages.slice(0, 3).map(s => `<div class="kpi"><b style="color:${col(s.c)}">${num(cnt(s.id))}</b><span>${esc(s.n)}</span></div>`).join('')}
    <div class="kpi"><b>${num(linked)}</b><span>مرتبطة ببرامج</span></div>
    <div class="kpi"><b>${num(kids)}</b><span>إجمالي الأبناء</span></div>
    <div class="kpi"><b>${avg}%</b><span>متوسط اكتمال دراسة الحالة</span></div>
  </div>
  <div class="cols">
    <section class="panel"><h2>الأسر حسب المرحلة</h2>${bars(stages.map(s => ({l: s.n, v: cnt(s.id), c: s.c})))}</section>
    ${govRows.length ? `<section class="panel"><h2>الأسر حسب المحافظة</h2>${bars(govRows)}</section>` : ''}
  </div>
  <div class="cols">
    ${vilPanel}
    <section class="panel"><h2>برامج المشروعات: الأسر المرتبطة مقابل المستهدف</h2>${progRows.length ? bars(progRows, 100) : '<p class="mute">مفيش برامج لسه.</p>'}</section>
    <section class="panel"><h2>ملفات ${esc(first?.n || '')} — الأقرب لاستكمال المرفقات</h2>${pending.length ? `<div class="list">${pending.map(({f, s}) => `<a class="li" href="#fam-${esc(f.id)}"><span><span class="code">${esc(f.code)}</span> · ${esc(f.f?.name || '')}</span><span class="mini">${meter(s.pct)}${s.done}/${s.total}</span></a>`).join('')}</div>` : '<p class="mute">مفيش ملفات في المرحلة دي.</p>'}</section>
  </div>
  ${attPanel || cusPanel ? `<div class="cols">${cusPanel}${attPanel}</div>` : ''}
  <section class="panel"><h2>آخر النشاطات</h2>${acts.length ? `<div class="list">${acts.map(a => `<a class="li" href="#fam-${esc(a.f.id)}"><span>${who(a.u)} — ${esc(a.a)} <span class="mute">· ${esc(a.f.f?.name || '')}</span></span><time>${esc(fmtTime(a.t))}</time></a>`).join('')}</div>` : '<p class="mute">لا يوجد نشاط بعد.</p>'}</section>`;
}

/* ---------- families list ---------- */
function filteredFams() {
  const q = digits(S.ui.q).trim().toLowerCase();
  return famList().filter(f => {
    if (S.ui.stage && f.stage !== S.ui.stage) return false;
    for (const [k, v] of Object.entries(S.ui.flt)) {
      if (!v) continue;
      if (k === '__prog') { const e = enrolls(f); if (v === '__none' ? e.length : !e.some(x => x.pid === v)) return false; }
      else if (f.f?.[k] !== v) return false;
    }
    if (q) { const hay = digits([f.code, ...Object.values(f.f || {}).flat(), vilName(f.f?.vid), ...(f.kids || []).map(k => k.name)].join(' ')).toLowerCase(); if (!hay.includes(q)) return false; }
    return true;
  }).sort((a, b) => (b.up || b.at || 0) - (a.up || a.at || 0));
}
function famResults() {
  const cfg = C(), rows = filteredFams(), cols = cfg.familyFields.filter(fd => fd.list && !fd.off);
  if (!rows.length) return `<div class="empty"><h3>${famList().length ? 'مفيش نتائج مطابقة' : 'مفيش أسر مسجلة لسه'}</h3><p>${famList().length ? 'جرّب تغيير البحث أو الفلاتر.' : (can('fam_add') ? 'ابدأ بتسجيل أول أسرة.' : '')}</p></div>`;
  const shown = rows.slice(0, S.ui.limit);
  return `<p class="mute" style="margin:0 0 8px;font-size:14px">${num(rows.length)} نتيجة</p><div class="tw"><table class="stack"><thead><tr><th>الكود</th>${cols.map(fd => `<th>${esc(fd.l)}</th>`).join('')}<th>الأبناء</th><th>المرحلة</th><th>دراسة الحالة</th><th>البرامج</th></tr></thead><tbody>
  ${shown.map(f => { const s = studyStat(f), e = enrolls(f); return `<tr data-go="fam-${esc(f.id)}" tabindex="0"><td><a class="code" href="#fam-${esc(f.id)}">${esc(f.code)}</a></td>${cols.map(fd => `<td${fd.k === 'name' ? ' class="strong"' : ''}>${showVal(fd, f.f?.[fd.k], true)}</td>`).join('')}<td>${num((f.kids || []).length)}</td><td>${stageChip(stageOf(f.stage))}</td><td><span class="mini">${meter(s.pct)}${s.done}/${s.total}</span></td><td>${e.length ? e.map(x => `<span class="tag">${esc(progName(x.pid))}</span>`).join(' ') : '<span class="mute">—</span>'}</td></tr>`; }).join('')}
  </tbody></table></div>${rows.length > shown.length ? `<div class="more"><button class="btn" data-act="more">عرض ${num(Math.min(200, rows.length - shown.length))} أسرة أخرى</button></div>` : ''}`;
}
function pageFamilies() {
  if (!can('fam_view')) return deny();
  const cfg = C(), all = famList(), counts = {};
  all.forEach(f => counts[f.stage] = (counts[f.stage] || 0) + 1);
  const flts = cfg.familyFields.filter(fd => fd.filter && !fd.off && (fd.t === 'select' || fd.t === 'village'));
  const fopts = fd => fd.t === 'village' ? vilList().map(x => [x.id, x.f?.name || '']) : (fd.opts || []).map(o => [o, o]);
  return `<div class="phead"><div><h1>ملفات الأسر</h1><p class="sub">${num(all.length)} أسرة${member()?.govs?.length && !S.owner ? ` في نطاقك (${esc(member().govs.join('، '))})` : ''}</p></div>
    <div class="acts">${can('fam_add') ? '<label class="btn"><input type="file" accept=".json,application/json" id="famImp" hidden>استيراد أسر من ملف</label>' : ''}<button class="btn" data-act="copy-tsv">نسخ الجدول لـ Excel</button>${can('fam_add') ? '<button class="btn pri" data-act="new-fam">+ أسرة جديدة</button>' : ''}</div></div>
  <div class="scroll" role="group" aria-label="فلترة حسب المرحلة">
    <button class="seg ${!S.ui.stage ? 'on' : ''}" data-act="stage-filter" data-stage="">الكل <b>${num(all.length)}</b></button>
    ${cfg.stages.map(s => `<button class="seg ${S.ui.stage === s.id ? 'on' : ''}" data-act="stage-filter" data-stage="${esc(s.id)}" style="--c:${col(s.c)}"><i></i>${esc(s.n)} <b>${num(counts[s.id] || 0)}</b></button>`).join('')}
  </div>
  <div class="filters">
    <input type="search" id="famQ" placeholder="بحث بالاسم أو الرقم القومي أو التليفون أو الكود" value="${esc(S.ui.q)}" aria-label="بحث">
    ${flts.map(fd => `<select data-flt="${esc(fd.k)}" aria-label="${esc(fd.l)}"><option value="">${esc(fd.l)}: الكل</option>${fopts(fd).map(([v, l]) => `<option value="${esc(v)}" ${S.ui.flt[fd.k] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`).join('')}
    <select data-flt="__prog" aria-label="البرنامج"><option value="">البرنامج: الكل</option><option value="__none" ${S.ui.flt.__prog === '__none' ? 'selected' : ''}>غير مرتبطة ببرنامج</option>${progList().map(p => `<option value="${esc(p.id)}" ${S.ui.flt.__prog === p.id ? 'selected' : ''}>${esc(p.f?.name || '')}</option>`).join('')}</select>
  </div>
  <div id="famRes">${famResults()}</div>`;
}

/* ---------- family profile ---------- */
function pageFamily(id) {
  const d = S.fams.get(id);
  if (!can('fam_view')) return deny();
  if (!d || !scopeOk(d)) return `<div class="empty"><h3>ملف الأسرة غير موجود</h3><p><a href="#families">رجوع لملفات الأسر</a></p></div>`;
  if (S.ui.famFor !== id) { S.ui.famFor = id; if (!S.ui.keepTab) S.ui.famTab = 'data'; }
  S.ui.keepTab = false;
  const cfg = C(), f = {id, ...d}, st = stageOf(f.stage), ss = studyStat(f), en = enrolls(f), kids = f.kids || [];
  S.lockCtx = !!st.lock;
  const tabs = [['data', 'بيانات الأسرة'], ['kids', `الأبناء <b>${kids.length}</b>`], ['study', `دراسة الحالة <b>${ss.done}/${ss.total}</b>`], ['progs', `البرامج <b>${en.length}</b>`], ['log', 'السجل']];
  const t = S.ui.famTab;
  const meta = [f.f?.gov, f.f?.marital, kids.length ? `${kids.length} أبناء` : ''].filter(Boolean).map(esc);
  const canStage = can('stage');
  let body = '';
  if (t === 'kids') body = famKids(f);
  else if (t === 'study') body = famStudy(f, ss);
  else if (t === 'progs') body = famProgs(f, st, en);
  else if (t === 'log') body = (f.log || []).length ? `<ul class="log">${f.log.map(l => `<li><time>${esc(fmtTime(l.t))}</time><span>${who(l.u)} — ${esc(l.a)}</span></li>`).join('')}</ul>` : '<p class="mute">لا يوجد سجل.</p>';
  else body = `<div class="secs">${eligHtml(f)}${groupBySec(cfg.familyFields.filter(x => !x.off)).map(([sec, fds]) => `<section class="sec"><h3>${esc(sec)}</h3><dl>${fds.map(fd => `<div><dt>${esc(fd.l)}</dt><dd>${showVal(fd, f.f?.[fd.k])}</dd></div>`).join('')}</dl></section>`).join('')}</div>${extHtml(f)}`;
  return `<a class="back" href="#families">→ ملفات الأسر</a>
  <div class="fhead"><div><div class="fid"><span class="code big">${esc(f.code)}</span>${stageChip(st)}</div><h1>${esc(f.f?.name || 'بدون اسم')}</h1>
    <p class="sub">${meta.join(' · ')}${meta.length ? ' · ' : ''}أنشأه ${who(f.by)} في ${esc(fmtDay(f.at))}</p></div>
    <div class="acts">${can('fam_edit') ? '<button class="btn" data-act="edit-fam">تعديل البيانات</button>' : ''}${can('fam_del') ? '<button class="btn danger" data-act="del-fam">حذف الملف</button>' : ''}</div></div>
  ${S.lockCtx ? `<div class="rec rec-${can('fam_lock') ? 'verify' : 'pending'}"><b>${can('fam_lock') ? `الملف مقفول على باقي الفريق بعد «${esc(st.n)}» — إنت تقدر تعدّل لأن معاك صلاحية تعديل الملفات المقفولة.` : `الملف مقفول بعد «${esc(st.n)}» — تعديل البيانات والأبناء والمرفقات وتغيير المرحلة لمدير النظام بس.`}</b></div>` : ''}
  <p class="tracklab">المرحلة الحالية (Stage)${canStage ? ' — اضغط على مرحلة لنقل الأسرة إليها' : ''}</p>
  <div class="track">${cfg.stages.map(s => `<button class="stp ${s.id === f.stage ? 'on' : ''}" style="--c:${col(s.c)}" ${canStage && s.id !== f.stage ? `data-act="stage-to" data-stage="${esc(s.id)}"` : 'disabled'}><i></i>${esc(s.n)}</button>`).join('')}</div>
  <nav class="tabs" role="tablist">${tabs.map(([k, l]) => `<button class="tab ${k === t ? 'on' : ''}" role="tab" aria-selected="${k === t}" data-act="fam-tab" data-tab="${k}">${l}</button>`).join('')}</nav>
  ${body}`;
}
function eligHtml(f) {
  const cfg = C(), has = k => cfg.familyFields.some(x => x.k === k && !x.off), rows = [], max = incMax();
  const chip = (t, c) => `<span class="chip st" style="--c:${c}"><i></i>${esc(t)}</span>`;
  if (has('income')) { const n = numOf(f.f?.income); rows.push(['الدخل الشهري', n == null ? chip('غير مسجل', '#8a968f') : n < max ? chip(`${num(n)} جنيه — أقل من حد الأهلية (${num(max)})`, '#1f7a4a') : chip(`${num(n)} جنيه — أعلى من حد الأهلية (${num(max)})`, '#b23b3b')]); }
  if (has('income_src') && (f.f?.income_src || []).includes('تكافل وكرامة')) rows.push(['تكافل وكرامة', `${chip('مستفيدة', '#3f6db3')} <small class="nidx">مؤشر أولي لسبق تقييم الأهلية، ولا يغني عن تحقق المؤسسة.</small>`]);
  if (has('vid')) { const v = f.f?.vid ? S.vils.get(f.f.vid) : null; rows.push(['القرية', v ? `${can('vil_view') ? `<a href="#vil-${esc(f.f.vid)}">${esc(v.f?.name || '')}</a>` : esc(v.f?.name || '')} ${stageChip(vilStageOf(v.stage))}` : chip('غير محددة من سجل القرى', '#8a968f')]); }
  if (has('nominated') && f.f?.nominated) rows.push(['مصدر الترشيح', esc(f.f.nominated)]);
  return rows.length ? `<section class="sec elig"><h3>معايير الأهلية</h3><dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>` : '';
}
function famKids(f) {
  const kf = C().childFields.filter(x => !x.off), kids = f.kids || [], ed = can('fam_edit');
  const eduFd = kf.find(x => x.k === 'edu');
  const sum = eduFd ? Object.entries(kids.reduce((m, k) => { if (k.edu) m[k.edu] = (m[k.edu] || 0) + 1; return m; }, {})).map(([k, v]) => `<span class="tag">${esc(k)}: ${v}</span>`).join(' ') : '';
  const cell = (fd, k) => {
    if (fd.k === 'age') { const p = k.nid ? parseNid(k.nid) : null; if (p?.ok) return `<span class="mono">${p.age}</span> <small class="mute">سنة</small>`; }
    return showVal(fd, k[fd.k], true);
  };
  return `<div class="phead" style="align-items:center"><p class="sub" style="margin:0">${kids.length ? `${kids.length} أبناء ${sum}` : 'لم تتم إضافة أبناء بعد'}</p>${ed ? '<button class="btn pri" data-act="kid-add">+ إضافة ابن / ابنة</button>' : ''}</div>
  ${kids.length ? `<div class="tw"><table class="stack"><thead><tr>${kf.map(fd => `<th>${esc(fd.l)}</th>`).join('')}${ed ? '<th>إجراءات</th>' : ''}</tr></thead><tbody>${kids.map(k => `<tr>${kf.map(fd => `<td${fd.k === 'name' ? ' class="strong"' : ''}>${cell(fd, k)}</td>`).join('')}${ed ? `<td><span class="acts"><button class="btn sm" data-act="kid-edit" data-kid="${esc(k.id)}">تعديل</button><button class="btn sm danger" data-act="kid-del" data-kid="${esc(k.id)}">حذف</button></span></td>` : ''}</tr>`).join('')}</tbody></table></div>` : ''}`;
}
function fileThumb(fl, itemId, canDel) {
  if (!okId(fl.id)) return '';
  const src = OE.blobSrc(fl.id);
  const del = canDel ? `<button class="x" title="حذف المرفق" aria-label="حذف المرفق" data-act="file-del" data-item="${esc(itemId)}" data-fid="${esc(fl.id)}">×</button>` : '';
  return /^image\//.test(fl.type || '')
    ? `<figure class="th"><button class="imgbtn" data-act="img-view" data-fid="${esc(fl.id)}" data-name="${esc(fl.name)}" aria-label="عرض ${esc(fl.name)}"><img src="${src}" alt="${esc(fl.name)}" loading="lazy"></button>${del}</figure>`
    : `<figure class="th doc"><a href="${src}" target="_blank" rel="noopener" title="${esc(fl.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h8l5 5v15H6z" fill="currentColor" opacity=".18"/><path d="M6 2h8l5 5v15H6z M14 2v5h5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>${esc(fl.name)}</span></a>${del}</figure>`;
}
function famStudy(f, ss) {
  const items = C().studyItems, canUp = can('study');
  return `<div class="shead">${meter(ss.pct)}<p><b>${ss.done} من ${ss.total}</b> بنود عليها مرفقات${ss.missing.length ? ` — ناقص ${ss.missing.length} بند إجباري` : ' — كل البنود الإجبارية مكتملة'}</p></div>
  ${canUp && !S.assets ? '<p class="note">رفع الملفات غير متاح لحسابك حالياً — اطلب من مالك النظام صلاحية Editor على الرابط، أو أن يكون رفع المرفقات متاح للمساهمين.</p>' : ''}
  <div class="items">${items.map((it, i) => {
    const s = f.study?.[it.id] || {}, files = s.files || [], ok = files.length > 0;
    return `<article class="item ${ok ? 'ok' : ''}"><header><span class="no">${i + 1}</span><div><h4>${esc(it.n)}</h4>${it.d ? `<p class="mute">${esc(it.d)}</p>` : ''}</div><span class="state ${!ok && it.req ? 'need' : ''}">${ok ? `${files.length} مرفق` : it.req ? 'مطلوب' : 'اختياري'}</span></header>
      <div class="files">${files.map(fl => fileThumb(fl, it.id, canUp)).join('')}</div>
      ${canUp && S.assets ? `<label class="btn sm up"><input type="file" multiple accept="image/*,application/pdf" data-upload="${esc(it.id)}" hidden>+ إرفاق ملف</label>` : ''}
      <textarea class="note-in" rows="1" placeholder="${canUp ? 'ملاحظة على هذا البند' : ''}" data-note="${esc(it.id)}" ${canUp ? '' : 'disabled'} aria-label="ملاحظة على ${esc(it.n)}">${esc(s.note || '')}</textarea></article>`;
  }).join('')}</div>`;
}
function famProgs(f, st, en) {
  const ok = st.enroll, ce = can('enroll'), sts = C().enrollStatuses;
  const allowed = C().stages.filter(s => s.enroll).map(s => `«${esc(s.n)}»`).join(' أو ');
  return `<div class="phead" style="align-items:center"><p class="sub" style="margin:0">${en.length ? `مرتبطة بـ ${en.length} برنامج` : 'الأسرة غير مرتبطة بأي برنامج'}</p>${ce && ok ? '<button class="btn pri" data-act="enroll-fam">+ ربط ببرنامج</button>' : ''}</div>
  ${!ok ? `<p class="note">الربط بالبرامج متاح بعد نقل الأسرة لمرحلة ${allowed || 'تسمح بالربط (من الإعدادات)'}.</p>` : ''}
  ${en.length ? `<section class="panel">${en.map(e => `<div class="enr"><span><a href="#prog-${esc(e.pid)}">${esc(progName(e.pid))}</a>${e.n ? `<small class="nidx">${esc(e.n)}</small>` : ''}</span>
    ${ce ? `<select data-enr="${esc(e.pid)}" data-fid="${esc(f.id)}" aria-label="حالة الربط">${[...new Set([...sts, e.s].filter(Boolean))].map(s => `<option value="${esc(s)}" ${s === e.s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>` : `<span class="chip">${esc(e.s)}</span>`}
    <span class="mute">${esc(fmtDay(e.d))}</span>${ce ? `<button class="btn sm danger" data-act="enr-del" data-pid="${esc(e.pid)}" data-fid="${esc(f.id)}">إلغاء الربط</button>` : '<span></span>'}</div>`).join('')}</section>` : ''}`;
}

/* ---------- programs ---------- */
const treeSubs = () => C().progTree.flatMap(t => (t.subs || []).map(s => ({...s, t})));
const subById = id => id ? treeSubs().find(s => s.id === id) : null;
const FOOD_RE = /دواجن|فراخ|دجاج|طيور|داجن|سمان|أرانب|ماعز|أغنام|مواشي|عجول|جاموس|أبقار|حيوان|سمك|أسماك|زراع|خضر|صوب|شتلات|شعير/;
function progCat(p) { if (subById(p.cat)) return p.cat; return FOOD_RE.test(`${p.f?.name || ''} ${p.f?.kind || ''}`) && subById('econ_food') ? 'econ_food' : ''; }
const catPath = id => { const s = subById(id); return s ? `${s.t.n} ← ${s.n}` : ''; };
function progCard(p) {
  const n = progCount(p.id), cap = +p.f?.capacity || 0;
  return `<a class="pcard" href="#prog-${esc(p.id)}"><div class="ptop">${progIcon(p)}<div><h3>${esc(p.f?.name || 'برنامج')}</h3><p class="mute">${[p.f?.kind, p.f?.status].filter(Boolean).map(esc).join(' · ')}</p></div></div>
    ${cap ? meter(n * 100 / cap) : ''}<p><b>${num(n)}</b> أسرة مرتبطة${cap ? ` من ${num(cap)} مستهدفة` : ''}</p>${p.f?.cost ? `<p class="mute">التكلفة للأسرة: ${num(p.f.cost)} جنيه</p>` : ''}</a>`;
}
function pageProgs() {
  if (!can('prog_view')) return deny();
  const ps = progList(), man = can('prog_manage'), by = {};
  ps.forEach(p => { const c = progCat(p); (by[c] = by[c] || []).push(p); });
  const have = new Set(ps.map(p => impKey(p.f?.name))), ORD = ['أولاً', 'ثانياً', 'ثالثاً', 'رابعاً', 'خامساً', 'سادساً', 'سابعاً', 'ثامناً'];
  const sub = (s, j) => {
    const list = by[s.id] || [], sug = (s.items || []).filter(n => n && !have.has(impKey(n))), fams = new Set(list.flatMap(p => [...S.fams].filter(([, d]) => d.enr?.[p.id]).map(([id]) => id))).size;
    return `<section class="panel" style="margin-bottom:14px;display:grid;gap:12px"><div class="setlh"><span class="no">${j + 1}</span><h3 style="font-size:17px">${esc(s.n)}</h3><span class="mute">${list.length ? `${list.length} برنامج · ${num(fams)} أسرة` : 'لسه مفيش برامج'}</span></div>
      ${s.d ? `<p class="mute" style="margin:0;font-size:14px">${esc(s.d).replace(/\n/g, '<br>')}</p>` : ''}
      ${planSubLine(s.id)}
      ${list.length ? `<div class="pgrid">${list.map(progCard).join('')}</div>` : ''}
      ${man ? `<div class="chips">${sug.map(n => `<button class="pick" data-act="prog-new-in" data-cat="${esc(s.id)}" data-name="${esc(n)}">+ ${esc(n)}</button>`).join('')}<button class="btn sm" data-act="prog-new-in" data-cat="${esc(s.id)}">+ برنامج تاني</button>${s.id === 'cul_aware' && !progList().some(p => p.f?.name === LEC_PROGS.q1.name) ? '<button class="btn sm pri" data-act="lec-import">+ المحاضرات التوعوية – الربع الأول (12 محاضرة بالمقياس)</button>' : ''}</div>` : sug.length ? `<div class="chips">${sug.map(n => `<span class="tag">${esc(n)}</span>`).join('')}</div>` : ''}</section>`;
  };
  const none = by[''] || [];
  return `<div class="phead"><div><h1>البرامج</h1><p class="sub">${num(ps.length)} برنامج · ${num(famList().filter(f => enrolls(f).length).length)} أسرة مستفيدة${man ? ' · اضغط على أي برنامج مقترح عشان تنشئه' : ''}</p></div>${planFor(curPrj()) ? '<a class="btn" href="#plan">خطة عمل المشروع</a>' : ''}${man ? '<button class="btn pri" data-act="new-prog">+ برنامج جديد</button>' : ''}</div>
  ${C().progTree.map((t, i) => `<h2 class="gh2">${ORD[i] || i + 1}: ${esc(t.n)}</h2>${(t.subs || []).map(sub).join('') || '<p class="mute">مفيش برامج فرعية تحت المحور ده — أضفها من الإعدادات ← شجرة البرامج.</p>'}`).join('')}
  ${none.length ? `<h2 class="gh2">برامج غير مصنّفة</h2><p class="mute" style="margin:-6px 0 12px">افتح البرنامج واضغط «تعديل البرنامج» واختار التصنيف اللي يتبعه.</p><div class="pgrid">${none.map(progCard).join('')}</div>` : ''}`;
}
function pageProgsOld() {
  if (!can('prog_view')) return deny();
  const ps = progList();
  return `<div class="phead"><div><h1>برامج المشروعات</h1><p class="sub">${num(ps.length)} برنامج · ${num(new Set([...S.fams.values()].filter(f => enrolls(f).length).map(f => f.code)).size)} أسرة مستفيدة</p></div>${can('prog_manage') ? '<button class="btn pri" data-act="new-prog">+ برنامج جديد</button>' : ''}</div>
  ${ps.length ? `<div class="pgrid">${ps.map(p => { const n = progCount(p.id), cap = +p.f?.capacity || 0; return `<a class="pcard" href="#prog-${esc(p.id)}"><div class="ptop">${progIcon(p)}<div><h3>${esc(p.f?.name || 'برنامج')}</h3><p class="mute">${[p.f?.kind, p.f?.status].filter(Boolean).map(esc).join(' · ')}</p></div></div>
    ${cap ? meter(n * 100 / cap) : ''}<p><b>${num(n)}</b> أسرة مرتبطة${cap ? ` من ${num(cap)} مستهدفة` : ''}</p>${p.f?.cost ? `<p class="mute">تكلفة المشروع للأسرة: ${num(p.f.cost)} جنيه</p>` : ''}</a>`; }).join('')}</div>`
    : `<div class="empty"><h3>مفيش برامج لسه</h3><p>أضف البرامج اللي المؤسسة بتشتغل عليها زي تربية الدواجن أو الماعز أو مزرعة الأسماك.</p></div>`}`;
}
function pageProgramFam(id) {
  if (!can('prog_view')) return deny();
  const d = S.progs.get(id);
  if (!d) return `<div class="empty"><h3>البرنامج غير موجود</h3><p><a href="#programs">رجوع للبرامج</a></p></div>`;
  const cfg = C(), p = {id, ...d}, ce = can('enroll'), sts = cfg.enrollStatuses;
  const fams = famList().filter(f => f.enr?.[id]).sort((a, b) => String(a.code).localeCompare(String(b.code)));
  const n = progCount(id), cap = +p.f?.capacity || 0;
  const by = fams.reduce((m, f) => { const s = f.enr[id].s || '—'; m[s] = (m[s] || 0) + 1; return m; }, {});
  const fds = cfg.programFields.filter(x => !x.off && x.k !== 'name');
  return `<a class="back" href="#programs">→ البرامج</a>
  <div class="fhead"><div class="ptop">${progIcon(p)}<div><h1>${esc(p.f?.name || 'برنامج')}</h1><p class="sub">${catPath(progCat(p)) ? esc(catPath(progCat(p))) + ' · ' : ''}${num(n)} أسرة مرتبطة${cap ? ` من ${num(cap)} مستهدفة` : ''}</p></div></div>
    <div class="acts">${ce ? '<button class="btn pri" data-act="prog-enroll">+ ربط أسر بالبرنامج</button>' : ''}${can('prog_manage') ? '<button class="btn" data-act="edit-prog">تعديل البرنامج</button><button class="btn danger" data-act="del-prog">حذف</button>' : ''}</div></div>
  ${cap ? `<div style="margin:16px 0 6px">${meter(n * 100 / cap)}</div>` : ''}
  <div class="stat">${Object.entries(by).map(([s, v]) => `<span class="chip">${esc(s)}: ${v}</span>`).join('')}</div>
  <div class="cols"><section class="panel"><h2>بيانات البرنامج</h2><dl>${fds.map(fd => `<div><dt>${esc(fd.k === 'kind' ? kindOpts(fd, progCat(p)).l : fd.l)}</dt><dd>${showVal(fd, p.f?.[fd.k])}</dd></div>`).join('')}</dl></section></div>
  <h2 style="margin:8px 0 12px">الأسر المرتبطة</h2>
  ${fams.length ? `<div class="tw"><table class="stack"><thead><tr><th>الكود</th><th>اسم رب/ربة الأسرة</th><th>المحافظة</th><th>مرحلة الأسرة</th><th>حالة الربط</th><th>تاريخ الربط</th>${ce ? '<th>إجراء</th>' : ''}</tr></thead><tbody>
  ${fams.map(f => { const e = f.enr[id]; return `<tr><td><a class="code" href="#fam-${esc(f.id)}">${esc(f.code)}</a></td><td class="strong">${esc(f.f?.name || '')}</td><td>${esc(f.f?.gov || '—')}</td><td>${stageChip(stageOf(f.stage))}</td>
    <td>${ce ? `<select data-enr="${esc(id)}" data-fid="${esc(f.id)}" aria-label="حالة الربط">${[...new Set([...sts, e.s].filter(Boolean))].map(s => `<option value="${esc(s)}" ${s === e.s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>` : esc(e.s || '—')}</td><td>${esc(fmtDay(e.d))}</td>${ce ? `<td><button class="btn sm danger" data-act="enr-del" data-pid="${esc(id)}" data-fid="${esc(f.id)}">إلغاء الربط</button></td>` : ''}</tr>`; }).join('')}
  </tbody></table></div>` : `<div class="empty"><h3>مفيش أسر مرتبطة بالبرنامج</h3><p>الأسر في المراحل اللي تسمح بالربط هتظهر لما تضغط «ربط أسر بالبرنامج».</p></div>`}`;
}

/* ---------- villages pages ---------- */
function smpRef() { for (const c of C().villageCriteria) { const fd = (c.fields || []).find(f => f.t === 'sample' && !f.off); if (fd) return {c, fd}; } return null; }
function filteredVils() {
  const q = digits(S.ui.vq).trim().toLowerCase();
  return vilList().filter(v => (!S.ui.vstage || v.stage === S.ui.vstage) && (!S.ui.vgov || v.f?.gov === S.ui.vgov) && (!q || digits(Object.values(v.f || {}).flat().join(' ')).toLowerCase().includes(q)));
}
function vilResults() {
  const cfg = C(), rows = filteredVils(), sr = smpRef(), cols = cfg.villageFields.filter(fd => fd.list && !fd.off && fd.k !== 'name');
  if (!rows.length) return `<div class="empty"><h3>${vilList().length ? 'مفيش نتائج مطابقة' : 'مفيش قرى مسجلة لسه'}</h3><p>${vilList().length ? 'جرّب تغيير البحث أو الفلاتر.' : 'سجّل أول قرية وابدأ تقييم الزيارة الاستكشافية بمعايير الاختيار.'}</p></div>`;
  return `<div class="tw"><table class="stack"><thead><tr><th>القرية</th>${cols.map(fd => `<th>${esc(fd.l)}</th>`).join('')}<th>المرحلة</th><th>التقييم الآلي</th>${sr ? '<th>عينة الأسر</th>' : ''}<th>الأسر المرشحة</th></tr></thead><tbody>
  ${rows.map(v => { const e = vilEval(v), st = sr ? smpStat(sr.fd, v.ev?.[sr.c.id]?.[sr.fd.k]) : null; return `<tr data-go="vil-${esc(v.id)}" tabindex="0"><td class="strong"><a href="#vil-${esc(v.id)}">${esc(v.f?.name || 'قرية')}</a></td>${cols.map(fd => `<td>${showVal(fd, v.f?.[fd.k], true)}</td>`).join('')}<td>${stageChip(vilStageOf(v.stage))}</td><td>${recChip(e)}</td>${sr ? `<td>${st.filled ? `${st.poor} من ${st.filled} فقيرة` : '<span class="mute">—</span>'}</td>` : ''}<td>${num(vilFams(v.id).length)}</td></tr>`; }).join('')}
  </tbody></table></div>`;
}
function pageVillages() {
  if (!can('vil_view')) return deny();
  const cfg = C(), all = vilList(), counts = {}; all.forEach(v => counts[v.stage] = (counts[v.stage] || 0) + 1);
  const govs = [...new Set(all.map(v => v.f?.gov).filter(Boolean))];
  return `<div class="phead"><div><h1>القرى</h1><p class="sub">${num(all.length)} قرية · تقييم الزيارة الاستكشافية بمعايير الاختيار</p></div>
    <div class="acts"><a class="btn" href="#guide">دليل الزيارة الميدانية</a>${can('vil_edit') ? '<button class="btn pri" data-act="new-vil">+ قرية جديدة</button>' : ''}</div></div>
  <div class="scroll" role="group" aria-label="فلترة حسب مرحلة القرية">
    <button class="seg ${!S.ui.vstage ? 'on' : ''}" data-act="vstage-filter" data-stage="">الكل <b>${num(all.length)}</b></button>
    ${cfg.villageStages.map(s => `<button class="seg ${S.ui.vstage === s.id ? 'on' : ''}" data-act="vstage-filter" data-stage="${esc(s.id)}" style="--c:${col(s.c)}"><i></i>${esc(s.n)} <b>${num(counts[s.id] || 0)}</b></button>`).join('')}
  </div>
  <div class="filters"><input type="search" id="vilQ" placeholder="بحث باسم القرية أو المركز أو الدليل" value="${esc(S.ui.vq)}" aria-label="بحث في القرى">
    ${govs.length > 1 ? `<select id="vilGov" aria-label="المحافظة"><option value="">المحافظة: الكل</option>${govs.map(g => `<option value="${esc(g)}" ${S.ui.vgov === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select>` : ''}</div>
  <div id="vilRes">${vilResults()}</div>`;
}
function critCard(v, r, i, ed) {
  const c = r.c, vals = v.ev?.[c.id] || {}, fields = (c.fields || []).filter(f => !f.off);
  const SC = {fail: ['#b23b3b', 'توقف / استبعاد'], warn: ['#c38a0e', 'مستوفي مع تنبيه'], ok: ['#1f7a4a', 'مستوفي'], pending: ['#8a968f', 'لم يُستكمل'], guide: ['#3f6db3', 'إرشادي']}[r.state];
  const shown = fields.filter(fd => filled(fd, vals[fd.k]));
  return `<article class="crit" style="--cc:${SC[0]}"><header><span class="no">${i + 1}</span><div><h3>${esc(c.n)}</h3>${c.sub ? `<p class="tgt">${esc(c.sub)}</p>` : ''}</div><span class="chip st" style="--c:${SC[0]}"><i></i>${SC[1]}</span></header>
    ${shown.length ? `<dl>${shown.map(fd => `<div><dt>${esc(fd.l)}</dt><dd>${showVal(fd, vals[fd.k])}</dd></div>`).join('')}</dl>` : `<p class="mute how">${esc(c.how)}</p>`}
    ${r.hits.length ? `<ul class="hits">${r.hits.map(h => `<li class="hit-${h.lvl}"><span>${esc(h.msg)}</span></li>`).join('')}</ul>` : ''}
    ${r.state === 'guide' && c.note ? `<p class="note" style="margin:0">${esc(c.note)}</p>` : ''}
    ${ed && fields.length ? `<button class="btn sm" data-act="crit-edit" data-i="${i}" style="justify-self:start">${shown.length ? 'تعديل التقييم' : 'تقييم المعيار'}</button>` : ''}</article>`;
}
function vilCaravan(v, n) {
  let teams = null, perday = null;
  for (const c of C().villageCriteria) { const x = v.ev?.[c.id] || {}; if (numOf(x.car_teams) != null) teams = numOf(x.car_teams); if (numOf(x.car_perday) != null) perday = numOf(x.car_perday); }
  if (!teams || !perday) return '';
  const cap = teams * perday;
  return `<span class="chip">طاقة القافلة ≈ ${num(cap)} أسرة يومياً (${teams} فرق × ${perday})${n ? ` · ${Math.ceil(n / cap)} يوم للأسر المرشحة` : ''}</span>`;
}
function pageVillage(id) {
  if (!can('vil_view')) return deny();
  const d = S.vils.get(id);
  if (!d || !scopeOk(d)) return `<div class="empty"><h3>القرية غير موجودة</h3><p><a href="#villages">رجوع للقرى</a></p></div>`;
  if (S.ui.vilFor !== id) { S.ui.vilFor = id; if (!S.ui.keepVTab) S.ui.vilTab = 'eval'; }
  S.ui.keepVTab = false;
  const cfg = C(), v = {id, ...d}, e = vilEval(v), st = vilStageOf(v.stage), fams = vilFams(id).filter(scopeOk), t = S.ui.vilTab, ed = can('vil_edit');
  const meta = [v.f?.gov, v.f?.center, v.f?.guide ? 'الدليل: ' + v.f.guide : '', v.f?.visit_date ? 'الزيارة: ' + fmtDay(v.f.visit_date) : ''].filter(Boolean).map(esc);
  const tabs = [['eval', `تقييم المعايير <b>${e.done}/${e.total}</b>`], ['fams', `الأسر المرشحة <b>${fams.length}</b>`], ['data', 'بيانات القرية'], ['log', 'السجل']];
  let body;
  if (t === 'fams') {
    const max = incMax(), cnt = {}; fams.forEach(f => cnt[f.stage] = (cnt[f.stage] || 0) + 1);
    body = `<div class="phead" style="align-items:center"><div class="stat" style="margin:0">${cfg.stages.filter(s => cnt[s.id]).map(s => `<span class="chip st" style="--c:${col(s.c)}"><i></i>${esc(s.n)}: ${cnt[s.id]}</span>`).join('')}${vilCaravan(v, fams.length)}</div>${can('fam_add') ? '<button class="btn pri" data-act="vil-new-fam">+ أسرة من القرية</button>' : ''}</div>
    ${fams.length ? `<div class="tw"><table class="stack"><thead><tr><th>الكود</th><th>اسم رب/ربة الأسرة</th><th>مصدر الترشيح</th><th>الدخل الشهري</th><th>المرحلة</th><th>دراسة الحالة</th></tr></thead><tbody>
    ${fams.map(f => { const s2 = studyStat(f), n = numOf(f.f?.income); return `<tr data-go="fam-${esc(f.id)}" tabindex="0"><td><a class="code" href="#fam-${esc(f.id)}">${esc(f.code)}</a></td><td class="strong">${esc(f.f?.name || '')}</td><td>${esc(f.f?.nominated || '—')}</td><td>${n == null ? '<span class="mute">—</span>' : `<span class="chip st" style="--c:${n < max ? '#1f7a4a' : '#b23b3b'}"><i></i>${num(n)}</span>`}</td><td>${stageChip(stageOf(f.stage))}</td><td><span class="mini">${meter(s2.pct)}${s2.done}/${s2.total}</span></td></tr>`; }).join('')}
    </tbody></table></div>` : `<div class="empty"><h3>مفيش أسر مرشحة من القرية لسه</h3><p>الدليل يرشّح، والفريق يتحقق ويسجّل ملف كل أسرة من هنا.</p></div>`}`;
  } else if (t === 'data') body = `<div class="secs"><section class="sec"><dl>${cfg.villageFields.filter(x => !x.off).map(fd => `<div><dt>${esc(fd.l)}</dt><dd>${showVal(fd, v.f?.[fd.k])}</dd></div>`).join('')}</dl></section></div>`;
  else if (t === 'log') body = (v.log || []).length ? `<ul class="log">${v.log.map(l => `<li><time>${esc(fmtTime(l.t))}</time><span>${who(l.u)} — ${esc(l.a)}</span></li>`).join('')}</ul>` : '<p class="mute">لا يوجد سجل.</p>';
  else {
    const first = e.res.findIndex(r => r.state === 'pending' && !r.c.later), start = first >= 0 ? first : Math.max(0, e.res.findIndex(r => r.state === 'pending'));
    body = `<div class="shead">${meter(e.total ? e.done * 100 / e.total : 0)}<p><b>${e.done} من ${e.total}</b> معايير متقيّمة</p>${ed && e.done < e.total ? `<button class="btn pri" data-act="crit-edit" data-i="${start}">${e.done ? 'استكمال التقييم' : 'ابدأ تقييم الزيارة'}</button>` : ''}<a class="btn" href="#guide">دليل الزيارة</a></div>
    <div class="crits">${e.res.map((r, i) => critCard(v, r, i, ed)).join('')}</div>`;
  }
  return `<a class="back" href="#villages">→ القرى</a>
  <div class="fhead"><div><div class="fid">${stageChip(st)}${recChip(e)}</div><h1>${esc(v.f?.name || 'قرية')}</h1><p class="sub">${meta.join(' · ')}</p></div>
    <div class="acts">${can('att_self') ? (myOpen() ? '<button class="btn pri" data-act="att-out">تسجيل انصراف</button>' : `<button class="btn pri" data-act="att-in" data-vid="${esc(id)}">تسجيل حضور في القرية</button>`) : ''}${ed ? '<button class="btn" data-act="edit-vil">تعديل البيانات</button>' : ''}${can('fam_del') ? '<button class="btn danger" data-act="del-vil">حذف</button>' : ''}</div></div>
  ${recBox(e)}
  <p class="tracklab">مرحلة القرية${can('vil_decide') ? ' — اضغط على مرحلة لنقل القرية إليها (القرار النهائي للمؤسسة)' : ''}</p>
  <div class="track">${cfg.villageStages.map(s => `<button class="stp ${s.id === v.stage ? 'on' : ''}" style="--c:${col(s.c)}" ${can('vil_decide') && s.id !== v.stage ? `data-act="vil-stage-to" data-stage="${esc(s.id)}"` : 'disabled'}><i></i>${esc(s.n)}</button>`).join('')}</div>
  <nav class="tabs" role="tablist">${tabs.map(([k, l]) => `<button class="tab ${k === t ? 'on' : ''}" role="tab" aria-selected="${k === t}" data-act="vil-tab" data-tab="${k}">${l}</button>`).join('')}</nav>
  ${body}`;
}
function pageGuide() {
  if (!can('vil_view') && !can('fam_view')) return deny();
  const cfg = C(), cs = cfg.villageCriteria, idx = c => cs.indexOf(c) + 1;
  const visit = cs.filter(c => !c.later && (c.fields || []).length), later = cs.filter(c => c.later);
  const steps = [
    ['الزيارة الاستكشافية', `سجّل حضورك بالموقع أول ما توصل، وقابل دليل القرية وقيّمها بالمعايير ${visit.map(idx).join(' و')}، وسجّل كل معيار في صفحة القرية.`],
    ['قرار الاستكمال', 'التوصية الآلية بتوضح إذا كانت القرية تكمل أو تتوقف، والمؤسسة هي اللي بتقرر.'],
    ['التحقق والقافلة', `زيارة عينة عشوائية للتحقق من ترشيحات الدليل، ثم القافلة للأسر المرشحة${later.length ? ` (معيار ${later.map(idx).join(' و')})` : ''}.`],
    ['دراسة حالة كل أسرة', `سجّل ملف الأسرة واربطه بالقرية، وارفع مرفقات البنود الـ${cfg.studyItems.length}.`],
    ['القرار والربط بالبرامج', 'قبول الأسرة بعد اعتماد قريتها واكتمال مرفقاتها، ثم ربطها بالبرنامج المناسب.']];
  const L = {fail: 'توقف / استبعاد', warn: 'تنبيه', plus: 'أولوية', info: 'معلومة'};
  return `<div class="ghero"><div><h1>دليل الزيارة الميدانية</h1><p class="sub">معايير اختيار القرى والأسر في ${esc(cfg.org?.name || '')}. نفس المعايير دي هي اللي بتتسجل في تقييم كل قرية، عشان الفريق كله يشتغل بنفس الطريقة.</p>${can('vil_edit') ? '<p style="margin:14px 0 0"><a class="btn pri" href="#villages">ابدأ تقييم قرية</a></p>' : ''}</div>${plateHtml('sm')}</div>
  ${cfg.guideNotes.length ? `<div class="principles">${cfg.guideNotes.map(n => `<p>${esc(n)}</p>`).join('')}</div>` : ''}
  <h2 class="gh2">خطوات العمل</h2><ol class="flow">${steps.map(([a, b], i) => `<li><span class="no">${i + 1}</span><b>${a}</b><p>${esc(b)}</p></li>`).join('')}</ol>
  <h2 class="gh2">المعايير (${cs.length})</h2>
  <div class="gcards">${cs.map((c, i) => { const fl = (c.fields || []).filter(f => !f.off); return `<article class="gcard"><header><span class="gno">${i + 1}</span><div><h3>${esc(c.n)}</h3>${c.sub ? `<p class="tgt">${esc(c.sub)}</p>` : ''}</div>${c.later ? '<span class="chip">بعد الزيارة الأولى</span>' : '<span></span>'}</header>
    <p><b>إزاي تسأل / تقيس:</b> ${esc(c.how)}</p>
    ${fl.length ? `<p class="gf"><b>بيتسجل في السيستم:</b> ${fl.map(f => `<span class="tag">${esc(f.l)}</span>`).join(' ')}</p>` : ''}
    ${(c.rules || []).length ? `<ul class="hits">${c.rules.filter(r => fl.some(f => f.k === r.f)).map(r => `<li class="hit-${esc(r.lvl)}"><span><b>${L[r.lvl] || 'تنبيه'}:</b> ${esc(r.msg || '')}</span></li>`).join('')}</ul>` : ''}
    ${c.note ? `<p class="note" style="margin:0">${esc(c.note)}</p>` : ''}</article>`; }).join('')}</div>`;
}
function openVilForm(id) {
  const cfg = C(), d = id ? S.vils.get(id) : null, vals = d?.f || {};
  openModal(`<form id="vilForm" novalidate>${mh(id ? 'تعديل بيانات القرية' : 'قرية جديدة')}<div class="grid">${cfg.villageFields.filter(x => !x.off).map(fd => fieldInput(fd, vals[fd.k], 'v_' + fd.k)).join('')}</div>
    ${id ? '' : `<p class="mute" style="font-size:14px;margin:12px 0 0">القرية هتبدأ في مرحلة «${esc(cfg.villageStages[0]?.n || '')}»، وبعد الحفظ هيفتح لك تقييم المعايير معيار معيار.</p>`}<p class="formerr" id="formErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">${id ? 'حفظ التعديلات' : 'حفظ وابدأ التقييم'}</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`, true);
  $('#vilForm').onsubmit = async e => {
    e.preventDefault(); const form = e.target, btn = $('[type=submit]', form);
    const {out, ok} = collect(form, cfg.villageFields, 'v_'); if (!ok) return;
    const dup = [...S.vils].find(([vid, x]) => vid !== id && inPrj(x) && String(x.f?.name || '').trim() === String(out.name || '').trim() && (x.f?.gov || '') === (out.gov || ''));
    if (dup) { $('#formErr').textContent = `القرية «${out.name}» مسجلة بالفعل في ${out.gov || 'نفس المحافظة'}.`; return; }
    btn.disabled = true;
    try {
      if (id) { await vilUpdate(id, {f: out}, 'تعديل بيانات القرية'); closeModal(); toast('تم حفظ التعديلات'); }
      else {
        const vid = uid('v'), now = Date.now();
        await enqueue('villages/' + vid, () => S.db.doc('villages/' + vid).set({prj: curPrj(), f: out, ev: {}, stage: cfg.villageStages[0]?.id || '', stageAt: now, stageBy: S.uid, log: [{t: now, u: S.uid, a: 'تم تسجيل القرية'}], by: S.uid, at: now, up: now}));
        closeModal(); S.ui.vilTab = 'eval'; S.ui.keepVTab = true; S.ui.vilFor = ''; location.hash = 'vil-' + vid;
        const first = C().villageCriteria.findIndex(c => (c.fields || []).some(f => !f.off));
        if (first >= 0) setTimeout(() => { if (route() === 'vil-' + vid && S.vils.has(vid)) openCritForm(vid, first); }, 250);
      }
    } catch (err) { $('#formErr').textContent = errMsg(err); btn.disabled = false; }
  };
}
function openCritForm(vid, idx) {
  const cs = C().villageCriteria, c = cs[idx], d = S.vils.get(vid); if (!c || !d) return;
  const vals = d.ev?.[c.id] || {}, fields = (c.fields || []).filter(f => !f.off), nx = nextCritIdx(idx);
  openModal(`<form id="critForm" novalidate>${mh(`معيار ${idx + 1} من ${cs.length} — ${esc(c.n)}`)}
    <div class="guidebox">${c.sub ? `<p class="tgt">${esc(c.sub)}</p>` : ''}<p><b>إزاي تسأل / تقيس:</b> ${esc(c.how)}</p>${c.note ? `<p class="mute">${esc(c.note)}</p>` : ''}</div>
    ${fields.length ? `<div class="grid">${fields.map(fd => fieldInput(fd, vals[fd.k], 'c_' + fd.k)).join('')}</div>` : '<p class="mute">المعيار ده إرشادي ومفيهوش حقول للتسجيل.</p>'}
    <div id="critLive" aria-live="polite"></div><p class="formerr" id="cErr"></p>
    <footer class="mf">${nx >= 0 ? '<button class="btn pri" type="submit" value="next">حفظ والمعيار التالي</button><button class="btn" type="submit" value="close">حفظ وإغلاق</button>' : '<button class="btn pri" type="submit" value="close">حفظ</button>'}<button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`, true);
  const form = $('#critForm');
  const live = () => { updateSamples(form); const r = critEval(c, collect(form, fields, 'c_', true, true).out); $('#critLive').innerHTML = r.hits.length ? `<ul class="hits">${r.hits.map(h => `<li class="hit-${h.lvl}"><span>${esc(h.msg)}</span></li>`).join('')}</ul>` : ''; };
  live(); form.addEventListener('input', live); form.addEventListener('change', live);
  form.onsubmit = async ev => {
    ev.preventDefault(); const go = ev.submitter?.value || 'close';
    const {out, ok} = collect(form, fields, 'c_', true); if (!ok) return;
    $$('[type=submit]', form).forEach(b => b.disabled = true);
    try { await vilUpdate(vid, {ev: {[c.id]: out}}, `تسجيل تقييم معيار «${c.n}»`); toast('تم حفظ تقييم المعيار'); if (go === 'next' && nx >= 0) openCritForm(vid, nx); else closeModal(); }
    catch (err) { $('#cErr').textContent = errMsg(err); $$('[type=submit]', form).forEach(b => b.disabled = false); }
  };
}
function openVilStage(vid, sid) {
  const d = S.vils.get(vid); if (!d) return;
  const to = vilStageOf(sid), from = vilStageOf(d.stage), e = vilEval({id: vid, ...d}), need = !!to.approve && e.rec.t !== 'ready';
  openModal(`<form id="vsF">${mh(`نقل القرية إلى «${esc(to.n)}»`)}<p>${stageChip(from)} ← ${stageChip(to)}</p>
    ${to.approve ? recBox(e) : ''}${need ? '<p class="note">التوصية الآلية مش «جاهزة لقرار المؤسسة». لو المؤسسة قررت الاعتماد، اكتب سبب القرار.</p>' : ''}
    <label class="fld"><span class="lab">سبب القرار / ملاحظة${need ? ' <b class="req">*</b>' : ' (اختياري)'}</span><textarea name="note" rows="3"></textarea></label><p class="formerr" id="vsErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">تأكيد النقل</button><button class="btn ghost" type="button" data-act="modal-close">إلغاء</button></footer></form>`, !!to.approve);
  $('#vsF').onsubmit = async ev => {
    ev.preventDefault(); const note = fv(ev.target, 'note').trim();
    if (need && !note) { $('#vsErr').textContent = 'اكتب سبب القرار'; return; }
    $('[type=submit]', ev.target).disabled = true;
    try { await vilUpdate(vid, {stage: sid, stageAt: Date.now(), stageBy: S.uid}, `نقل القرية من «${from.n}» إلى «${to.n}»${note ? ' — ' + note : ''}`); closeModal(); toast(`تم نقل القرية إلى «${to.n}»`); }
    catch (err) { $('#vsErr').textContent = errMsg(err); $('[type=submit]', ev.target).disabled = false; }
  };
}

/* ---------- attendance ---------- */
function ensureAttMonth() {
  const key = /^\d{4}-\d{2}$/.test(S.ui.attMonth) ? S.ui.attMonth : dayKey().slice(0, 7);
  if (!S.db || S.attMonthKey === key) return;
  S.attMonthKey = key; S.attMonth = new Map(); S.attMonthLoaded = false; if (S.attUnsub) S.attUnsub();
  S.attUnsub = S.db.collection('attendance').where('day', '>=', key + '-01').where('day', '<=', key + '-31').onSnapshot(sn => { S.attMonth = new Map(sn.docs.map(d => [d.id, d.data()])); S.attMonthLoaded = true; soon(); }, e => toast(errMsg(e), 'bad'));
}
const uName = id => S.names[id] || (id === S.uid ? (S.me?.name || 'أنا') : 'مستخدم');
function myCard() {
  const d = myToday(), open = myOpen(), ss = sessions(d);
  const status = open ? `حاضر منذ ${hm(open.in.t)} — ${placeName(open.in)}` : ss.length ? `انصرفت ${hm(ss.at(-1).out?.t)} — ${placeName(ss.at(-1).out || ss.at(-1).in)}` : 'لم تسجّل حضور النهارده';
  return `<section class="panel attme"><div class="attst"><span class="adot ${open ? 'on' : ''}"></span><div><b>${esc(status)}</b><p class="mute">${esc(fmtDay(Date.now()))}</p></div>
    ${open ? '<button class="btn pri big" data-act="att-out">تسجيل انصراف</button>' : '<button class="btn pri big" data-act="att-in">تسجيل حضور</button>'}</div>
    ${ss.length ? `<div class="sesss">${ss.map(x => `<div class="sess">${evCell(x.in, 'حضور')}${evCell(x.out, 'انصراف')}<span class="sdur">${x.in && x.out ? dur(x.out.t - x.in.t) : x.in ? 'لسه حاضر' : ''}</span></div>`).join('')}</div>` : ''}</section>`;
}
function attRows(onlyMe) {
  const docs = [...S.attMonth.values()].filter(attInScope).filter(d => !onlyMe || d.u === S.uid).filter(d => !S.ui.attUser || d.u === S.ui.attUser);
  return docs.flatMap(d => sessions(attIn(d)).map(x => ({d, x}))).filter(({x}) => !S.ui.attVil || (x.in || x.out)?.vid === S.ui.attVil).sort((a, b) => ((b.x.in || b.x.out).t) - ((a.x.in || a.x.out).t));
}
function attTable(rows, withUser) {
  if (!rows.length) return `<div class="empty"><h3>${S.attMonthLoaded ? 'مفيش تسجيلات في الفترة دي' : 'جاري التحميل…'}</h3></div>`;
  return `<div class="tw"><table class="stack att"><thead><tr><th>التاريخ</th>${withUser ? '<th>الموظف</th>' : ''}<th>الحضور</th><th>الانصراف</th><th>المدة</th></tr></thead><tbody>
  ${rows.slice(0, 400).map(({d, x}) => `<tr><td class="nowrap">${esc(fmtDay(d.day))}</td>${withUser ? `<td class="strong">${who(d.u)}</td>` : ''}<td>${evCell(x.in, 'حضور')}</td><td>${evCell(x.out, 'انصراف')}</td><td class="nowrap">${x.in && x.out ? dur(x.out.t - x.in.t) : x.in ? '<span class="chip st" style="--c:#b8893c"><i></i>بدون انصراف</span>' : ''}</td></tr>`).join('')}
  </tbody></table></div>`;
}
function pageAttendance() {
  if (!can('att_self') && !can('att_view')) return deny();
  ensureAttMonth();
  const key = S.attMonthKey, team = can('att_view');
  const rows = attRows(!team);
  let summary = '';
  if (team) {
    const by = {};
    attRows(false).forEach(({d, x}) => { const b = by[d.u] = by[d.u] || {days: new Set(), ms: 0, open: 0, flags: 0, vils: new Set()}; if (x.in) b.days.add(d.day); if (x.in && x.out) b.ms += x.out.t - x.in.t; else if (x.in) b.open++; b.flags += evFlags(x.in).length + evFlags(x.out).length; const v = (x.in || x.out)?.vid; if (v) b.vils.add(v); });
    const us = Object.keys(by);
    summary = us.length ? `<h2 class="gh2" style="margin-top:6px">ملخص الشهر</h2><div class="tw" style="margin-bottom:22px"><table class="stack"><thead><tr><th>الموظف</th><th>أيام حضور</th><th>إجمالي الساعات</th><th>قرى زارها</th><th>بدون انصراف</th><th>تنبيهات موقع</th></tr></thead><tbody>${us.map(u => { const b = by[u]; return `<tr><td class="strong">${who(u)}</td><td>${b.days.size}</td><td>${dur(b.ms)}</td><td>${b.vils.size}</td><td>${b.open || '—'}</td><td>${b.flags ? `<span class="chip st" style="--c:#b23b3b"><i></i>${b.flags}</span>` : '—'}</td></tr>`; }).join('')}</tbody></table></div>` : '';
  }
  const users = [...new Set([...S.attMonth.values()].filter(attInScope).map(d => d.u))];
  return `<div class="phead"><div><h1>الحضور الميداني</h1><p class="sub">تسجيل حضور وانصراف الفريق أثناء الزيارات الميدانية مع إثبات الموقع والمسافة من القرية.</p></div>${team ? '<button class="btn" data-act="copy-att">نسخ لـ Excel</button>' : ''}</div>
  ${window.OE && can('att_self') ? OE.outboxHtml() : ''}
  ${can('att_self') ? myCard() : ''}
  ${team ? todayPanel() : ''}
  <div class="filters" style="margin-top:22px"><label class="fld" style="flex:1 1 170px"><span class="lab">الشهر</span><input type="month" id="attMonth" value="${esc(key)}"></label>
    ${team ? `<label class="fld" style="flex:1 1 170px"><span class="lab">الموظف</span><select id="attUser"><option value="">كل الفريق</option>${users.map(u => `<option value="${esc(u)}" ${S.ui.attUser === u ? 'selected' : ''}>${esc(uName(u))}</option>`).join('')}</select></label>` : ''}
    <label class="fld" style="flex:1 1 170px"><span class="lab">القرية</span><select id="attVil"><option value="">كل الأماكن</option>${vilList().map(v => `<option value="${esc(v.id)}" ${S.ui.attVil === v.id ? 'selected' : ''}>${esc(v.f?.name || '')}</option>`).join('')}</select></label></div>
  ${summary}<h2 class="gh2" style="margin-top:6px">${team ? 'كل التسجيلات' : 'تسجيلاتي'}</h2>${attTable(rows, team)}`;
}
function todayPanel() {
  const docs = [...S.attToday.values()].filter(attInScope);
  const items = docs.map(d => { const ss = sessions(attIn(d)), last = ss.at(-1); return {d, last, open: last?.in && !last.out}; }).filter(x => x.last).sort((a, b) => b.open - a.open);
  return `<section class="panel" style="margin-top:16px"><h2>الفريق النهارده</h2>${items.length ? `<div class="list">${items.map(({d, last, open}) => `<div class="li"><span><span class="adot ${open ? 'on' : ''}"></span> <b>${who(d.u)}</b> — ${esc(placeName((last.in || last.out)))}</span><span class="mute">${open ? `حاضر من ${esc(hm(last.in.t))}` : `انصرف ${esc(hm(last.out?.t))}`}${flagHtml([...evFlags(last.in), ...evFlags(last.out)]) ? ' ' + flagHtml([...evFlags(last.in), ...evFlags(last.out)]) : ''}</span></div>`).join('')}</div>` : '<p class="mute">محدش سجّل حضور النهارده لسه.</p>'}</section>`;
}
function attResolve() {
  const form = $('#attF'); if (!form || !S.att) return null;
  const vid = fv(form, 'vid'), place = fv(form, 'place').trim(), geoTxt = fv(form, 'geo').trim(), lg = parseGeo(geoTxt);
  let loc = null, src = '';
  if (S.att.gps) { loc = S.att.gps; src = 'gps'; } else if (S.att.exif?.lat != null) { loc = {lat: S.att.exif.lat, lng: S.att.exif.lng}; src = 'photo'; } else if (lg) { loc = lg; src = 'link'; }
  const vg = vid ? parseGeo(S.vils.get(vid)?.f?.loc) : null;
  return {vid, place, geoTxt, loc, src, dist: loc && vg ? kmBetween(loc, vg) : null, vg, link: /^https:\/\//i.test(geoTxt) ? geoTxt.slice(0, 500) : ''};
}
function attRefresh() {
  const r = attResolve(); if (!r) return;
  const pw = $('#attPlaceW'); if (pw) pw.hidden = !!r.vid;
  const max = numOf(C().att?.maxKm) || 3, box = $('#attSum');
  let h;
  if (r.loc) h = `<b>الموقع المسجّل:</b> <a href="${mapUrl(r.loc)}" target="_blank" rel="noopener">${r.loc.lat.toFixed(5)}, ${r.loc.lng.toFixed(5)}</a> <span class="tag">${SRC[r.src]}</span>${r.dist != null ? ` · <b class="${r.dist > max ? 'hit-fail' : 'hit-plus'}">${r.dist.toFixed(1)} كم من القرية</b>${r.dist > max ? ` (أبعد من ${max} كم — هيتسجل مع تنبيه)` : ''}` : r.vid && !r.vg ? ' · <span class="mute">موقع القرية مش متسجل، فمش هتتحسب المسافة</span>' : ''}`;
  else if (r.link) h = '<b>هيتسجل الرابط بس</b> <span class="mute">— الرابط المختصر مفيهوش إحداثيات، فالمسافة من القرية مش هتتحسب.</span>';
  else if (S.att.file) h = '<span class="mute">هتتسجل الصورة بدون موقع — يُفضّل تلصق رابط موقعك كمان.</span>';
  else h = '<span class="mute">لسه مفيش إثبات موقع.</span>';
  if (box) box.innerHTML = h;
}
function openAttOld(kind, presetVid) {
  if (!S.uid) { toast('تعذّر التعرف على حسابك', 'bad'); return; }
  const open = myOpen(), cfg = C(), vid0 = presetVid || (kind === 'out' ? open?.in?.vid : '') || '', tok = uid('a');
  S.att = {tok, kind, gps: null, acc: null, exif: null, file: null};
  openModal(`<form id="attF" novalidate>${mh(kind === 'in' ? 'تسجيل حضور ميداني' : 'تسجيل انصراف')}
    <p class="mute" style="margin:0 0 12px">${esc(fmtTime(Date.now()))}${kind === 'out' && open ? ` · حاضر من ${esc(hm(open.in.t))}` : ''}</p>
    <div class="grid"><label class="fld"><span class="lab">المكان</span><select name="vid"><option value="">— مكان آخر —</option>${vilList().map(v => `<option value="${esc(v.id)}" ${v.id === vid0 ? 'selected' : ''}>${esc(v.f?.name || '')}${v.f?.gov ? ' — ' + esc(v.f.gov) : ''}</option>`).join('')}</select></label>
      <label class="fld" id="attPlaceW"><span class="lab">اسم المكان (لو مش قرية مسجلة)</span><input name="place" value="${esc(kind === 'out' && open && !open.in.vid ? open.in.place || '' : '')}"></label></div>
    <h3 class="atth">إثبات الموقع</h3>
    <p class="attgps" id="attGps">جاري محاولة تحديد موقعك تلقائياً…</p>
    <div class="grid">
      ${S.assets ? `<div class="fld"><span class="lab">صورة من المكان${cfg.att?.photoReq ? ' <b class="req">*</b>' : ''}</span><label class="btn" style="justify-self:start"><input type="file" accept="image/*" capture="environment" id="attPhoto" hidden>التقط صورة</label><div id="attPrev" class="attprev"></div></div>` : ''}
      <label class="fld"><span class="lab">رابط موقعك أو الإحداثيات من خرائط جوجل</span><input name="geo" dir="ltr" placeholder="https://maps.google.com/… أو 27.18, 31.18" autocomplete="off"><small class="mute">افتح <a href="https://www.google.com/maps" target="_blank" rel="noopener">خرائط جوجل</a> ← اضغط على النقطة الزرقا ← مشاركة ← انسخ الرابط والصقه هنا. أو اضغط مطوّلاً على مكانك وانسخ الإحداثيات.</small></label>
    </div>
    <div class="attsum" id="attSum"></div>
    <label class="fld"><span class="lab">ملاحظة (اختياري)</span><textarea name="note" rows="2"></textarea></label>
    <p class="formerr" id="attErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">${kind === 'in' ? 'تأكيد الحضور' : 'تأكيد الانصراف'}</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`);
  attRefresh();
  const setGps = okGps => { if (S.att?.tok !== tok) return; const el = $('#attGps'); if (!el) return; el.className = 'attgps ' + (okGps ? 'gok' : 'goff'); el.textContent = okGps ? `✓ تم تحديد موقعك تلقائياً (دقة ± ${num(S.att.acc)} م)` : 'تحديد الموقع التلقائي مش متاح من الصفحة دي — صوّر المكان (لو الموبايل بيحفظ الموقع في الصور) أو الصق رابط موقعك من خرائط جوجل.'; attRefresh(); };
  if (navigator.geolocation) {
    let done = false; const fail = () => { if (!done) { done = true; setGps(false); } }, tm = setTimeout(fail, 9000);
    try { navigator.geolocation.getCurrentPosition(p => { if (done) return; done = true; clearTimeout(tm); if (S.att?.tok !== tok) return; S.att.gps = {lat: p.coords.latitude, lng: p.coords.longitude}; S.att.acc = Math.round(p.coords.accuracy || 0); setGps(true); }, () => { clearTimeout(tm); fail(); }, {enableHighAccuracy: true, timeout: 8000, maximumAge: 60000}); }
    catch { clearTimeout(tm); fail(); }
  } else setGps(false);
  $('#attF').onsubmit = async e => {
    e.preventDefault(); const fm = e.target, r = attResolve(), err = $('#attErr'), btn = $('[type=submit]', fm);
    if (!r.vid && !r.place) { err.textContent = 'اختار القرية أو اكتب اسم المكان.'; return; }
    if (r.geoTxt && !parseGeo(r.geoTxt) && !r.link) { err.textContent = 'الرابط أو الإحداثيات مش مفهومة — الصق رابط من خرائط جوجل أو إحداثيات زي 27.18, 31.18'; return; }
    if (cfg.att?.photoReq && S.assets && !S.att.file) { err.textContent = 'صورة المكان إجبارية.'; return; }
    if (!r.loc && !r.link && !S.att.file) { err.textContent = 'سجّل إثبات موقع واحد على الأقل: صورة من المكان أو رابط/إحداثيات من خرائط جوجل.'; return; }
    btn.disabled = true; btn.textContent = 'جاري التسجيل…';
    try {
      let photo = null, photoAge = null;
      if (S.att.file) {
        try { const pf = await prepFile(S.att.file), up = await S.assets.upload(pf.blob, {type: pf.type}); photo = {id: up.id, name: String(S.att.file.name || 'صورة').slice(0, 120), type: up.contentType}; }
        catch (x) { err.textContent = assetErr(x, S.att.file.name || 'الصورة'); btn.disabled = false; btn.textContent = kind === 'in' ? 'تأكيد الحضور' : 'تأكيد الانصراف'; return; }
        if (S.att.exif?.taken) photoAge = Math.max(0, Math.round((Date.now() - S.att.exif.taken) / 60000));
      }
      const now = Date.now(), day = dayKey(now), id = `${S.uid}_${day}`;
      const rec = {k: kind, prj: curPrj(), t: now, vid: r.vid, place: r.vid ? '' : r.place, lat: r.loc?.lat ?? null, lng: r.loc?.lng ?? null, acc: r.src === 'gps' ? S.att.acc : null, src: r.src, link: r.link, dist: r.dist != null ? Math.round(r.dist * 100) / 100 : null, photo, photoAge, note: fv(fm, 'note').trim()};
      await enqueue('attendance/' + id, async () => { const ref = S.db.doc('attendance/' + id), sn = await ref.get(); if (sn.exists) await ref.update({ev: [...(sn.data().ev || []), rec], up: now}); else await ref.set({u: S.uid, day, ev: [rec], up: now}); });
      closeModal(); toast(kind === 'in' ? `تم تسجيل حضورك ${hm(now)}` : `تم تسجيل انصرافك ${hm(now)}${open ? ' — المدة ' + dur(now - open.in.t) : ''}`);
    } catch (x) { err.textContent = errMsg(x); btn.disabled = false; btn.textContent = kind === 'in' ? 'تأكيد الحضور' : 'تأكيد الانصراف'; }
  };
}
async function attPhotoPicked(file) {
  if (!file || !S.att) return; const tok = S.att.tok;
  S.att.file = file; S.att.exif = await exifInfo(file); if (S.att?.tok !== tok) return;
  const pv = $('#attPrev'); if (pv) {
    const url = URL.createObjectURL ? URL.createObjectURL(file) : '';
    const g = S.att.exif?.lat != null, age = S.att.exif?.taken ? Math.round((Date.now() - S.att.exif.taken) / 60000) : null;
    pv.innerHTML = `${url ? `<img src="${url}" alt="">` : ''}<span class="${g ? 'hit-plus' : 'mute'}">${g ? '✓ الصورة فيها الموقع' : 'الصورة مفيهاش موقع — الصق رابط موقعك كمان'}${age != null && age > 30 ? ` · متصوّرة من ${age} دقيقة` : ''}</span>`;
  }
  attRefresh();
}

/* ---------- custody (العُهد) ---------- */
const money = n => `${(Math.round((+n || 0) * 100) / 100).toLocaleString('en-US')} جنيه`;
const amt = v => numOf(String(v ?? '').replace(/[,،\s]/g, '').replace('٫', '.'));
const mgrOf = u => S.members.get(u)?.mgr || '';
const allUsers = () => [...new Set([...S.members.keys(), S.ownerId].filter(Boolean))];
const isMgr = () => isPM() && !!S.uid && [...S.members.values()].some(m => m.mgr === S.uid);
const cusSeeAll = () => S.owner || isPM();
const cusVisible = c => S.owner || (isPM() && (c.u === S.uid || ((cusSeeAll() || mgrOf(c.u) === S.uid) && userInScope(c.u))));
const cusCanApprove = c => !!S.uid && (c.u === S.uid ? S.owner : S.owner || can('cus_manage') || mgrOf(c.u) === S.uid);
const cusList = () => [...S.cus].map(([id, d]) => ({id, ...d})).filter(c => cusVisible(c) && inPrj(c)).sort((a, b) => (b.up || b.at || 0) - (a.up || a.at || 0));
const curCus = () => { const h = route(); return h.startsWith('cus-') ? h.slice(4) : ''; };
function cusCalc(c) {
  const amount = +(c.iss?.amount ?? c.req?.amount ?? 0) || 0, ss = c.setl || [], sum = (arr, f) => arr.reduce((a, x) => a + (+f(x) || 0), 0);
  const ok = ss.filter(x => x.st === 'ok'), rv = ss.filter(x => x.st === 'review');
  const spent = sum(ok, x => x.total), ret = sum(ok, x => x.ret);
  return {amount, spent, ret, pend: sum(rv, x => (+x.total || 0) + (+x.ret || 0)), remain: Math.round((amount - spent - ret) * 100) / 100, review: rv.length > 0};
}
const poReq = c => c.type === 'cash' && C().cus?.poReq !== false;
const poUsed = (c, pid, okOnly) => (c.setl || []).filter(x => x.st === 'ok' || (!okOnly && x.st === 'review')).flatMap(x => x.lines || []).filter(l => l.po === pid).reduce((a, l) => a + (+l.amount || 0), 0);
const poAmt = p => +(p.rv?.amount ?? p.amount) || 0;
const poLeft = (c, p) => Math.round((poAmt(p) - poUsed(c, p.id)) * 100) / 100;
const poOpen = c => (c.po || []).filter(p => p.st === 'ok' && poLeft(c, p) > 0);
const poPend = c => (c.po || []).filter(p => p.st === 'review');
function poAvail(c) { const k = cusCalc(c), held = (c.po || []).reduce((a, p) => a + (p.st === 'review' ? +p.amount || 0 : p.st === 'ok' ? Math.max(0, poAmt(p) - poUsed(c, p.id, true)) : 0), 0); return Math.round((k.remain - held) * 100) / 100; }
const CUS_ST = {requested: ['#b8893c', 'طلب تحت المراجعة'], rejected: ['#b23b3b', 'طلب مرفوض'], cancelled: ['#8a968f', 'ملغاة'], return_review: ['#b8893c', 'تسليم تحت المراجعة']};
function cusState(c) {
  if (CUS_ST[c.st]) return {k: c.st, c: CUS_ST[c.st][0], n: CUS_ST[c.st][1]};
  if (c.st === 'closed') return {k: 'closed', c: '#2f7350', n: c.type === 'cash' ? 'مُسوّاة' : 'تم الاسترداد'};
  if (c.type === 'cash' && cusCalc(c).review) return {k: 'settle_review', c: '#b8893c', n: 'تسوية تحت المراجعة'};
  if (c.type === 'cash' && poPend(c).length) return {k: 'po_review', c: '#b8893c', n: 'طلب شراء تحت المراجعة'};
  return {k: 'active', c: '#3f6db3', n: c.type === 'cash' ? 'عهدة قائمة' : 'في عهدة الموظف'};
}
const cusChip = c => { const x = cusState(c); return `<span class="chip st" style="--c:${x.c}"><i></i>${x.n}</span>`; };
const cusTitle = c => c.type === 'cash' ? `عهدة مالية ${money(c.iss?.amount ?? c.req?.amount)}` : `${c.item?.cat || 'عهدة عينية'}${c.item?.name ? ' — ' + c.item.name : ''}`;
function cusPending(c) {
  if (c.st === 'requested') return c.type === 'cash' ? `طلب عهدة مالية ${money(c.req?.amount)}` : `طلب عهدة عينية: ${c.item?.cat || ''}`;
  if (c.st === 'return_review') return `طلب تسليم ${c.item?.cat || 'العهدة'}`;
  if (c.st !== 'active') return '';
  const r = (c.setl || []).find(x => x.st === 'review'), pp = poPend(c), out = [];
  if (r) out.push(`تسوية بمبلغ ${money((+r.total || 0) + (+r.ret || 0))}`);
  if (pp.length) out.push(pp.length === 1 ? `طلب شراء: ${pp[0].desc} — ${money(pp[0].amount)}` : `${pp.length} طلبات شراء بإجمالي ${money(pp.reduce((a, p) => a + (+p.amount || 0), 0))}`);
  return out.join(' · ');
}
const myApprovals = () => cusList().filter(c => cusCanApprove(c) && cusPending(c));
const CUS_ICO = {cash: '<rect x="2.5" y="6" width="19" height="12" rx="2" fill="currentColor"/><circle cx="12" cy="12" r="3" style="fill:var(--brand)"/>', item: '<rect x="7" y="2.5" width="10" height="19" rx="2.5" fill="currentColor"/><rect x="9" y="5" width="6" height="11" rx="1" style="fill:var(--brand)"/>'};
const cusIco = c => `<span class="pico"><svg viewBox="0 0 24 24" aria-hidden="true">${CUS_ICO[c.type === 'cash' ? 'cash' : 'item']}</svg></span>`;
async function warmNames(ids) { if (!S.user || !ids.length) return; try { const ps = await S.user.profiles(ids); for (const [k, p] of Object.entries(ps)) if (p?.name) S.names[k] = p.name; } catch {} }
const fileLink = f => f && okId(f.id) ? (/^image\//.test(f.type || '') ? `<button class="linkbtn" data-act="img-view" data-fid="${esc(f.id)}" data-name="${esc(f.name || 'مستند')}">${esc(f.name || 'صورة')}</button>` : `<a href="${OE.blobSrc(f.id)}" target="_blank" rel="noopener">${esc(f.name || 'مستند')}</a>`) : '<span class="mute">—</span>';
async function upFile(file) { const pf = await prepFile(file), up = await S.assets.upload(pf.blob, {type: pf.type}); return {id: up.id, name: String(file.name || 'مستند').slice(0, 120), type: up.contentType}; }
const opts = (arr, sel) => arr.map(x => `<option value="${esc(x)}" ${x === sel ? 'selected' : ''}>${esc(x)}</option>`).join('');
const docPick = (name, lab) => S.assets ? `<div class="fld"><span class="lab">${lab}</span><label class="btn sm" style="justify-self:start"><input type="file" accept="image/*,application/pdf" name="${name}" hidden>إرفاق مستند</label><small class="mute fname"></small></div>` : '';

function pageCustody() {
  const self = can('cus_self'), team = cusSeeAll() || isMgr();
  if (!self && !team) return deny();
  const all = cusList(), mine = all.filter(c => c.u === S.uid), others = all.filter(c => c.u !== S.uid), appr = myApprovals();
  const cashOut = all.filter(c => c.type === 'cash' && c.st === 'active').reduce((a, c) => a + Math.max(0, cusCalc(c).remain), 0);
  const items = all.filter(c => c.type === 'item' && (c.st === 'active' || c.st === 'return_review')).length, review = all.filter(c => cusPending(c)).length;
  return `<div class="phead"><div><h1>العُهد</h1><p class="sub">طلب وصرف العُهد المالية والعينية، وتسويتها بالفواتير والمستندات لحد اعتماد المدير.</p></div>
    <div class="acts">${team && others.length ? '<button class="btn" data-act="copy-cus">نسخ لـ Excel</button>' : ''}${can('cus_manage') ? '<button class="btn" data-act="cus-assign">+ إضافة عهدة لموظف</button>' : ''}${self ? '<button class="btn pri" data-act="cus-req">+ طلب عهدة</button>' : ''}</div></div>
  ${team ? `<div class="kpis"><div class="kpi"><b>${(Math.round(cashOut * 100) / 100).toLocaleString('en-US')}</b><span>جنيه عُهد مالية قائمة على الموظفين</span></div><div class="kpi"><b>${num(items)}</b><span>عُهد عينية مع الموظفين</span></div><div class="kpi"><b style="color:${review ? '#b8893c' : 'inherit'}">${num(review)}</b><span>طلبات وتسويات تحت المراجعة</span></div></div>` : ''}
  ${appr.length ? `<section class="panel" style="margin-bottom:18px"><h2>تنتظر اعتمادك (${appr.length})</h2><div class="list">${appr.map(c => `<a class="li" href="#cus-${esc(c.id)}"><span><span class="code">${esc(c.code)}</span> · <b>${who(c.u)}</b> — ${esc(cusPending(c))}</span><span class="btn sm pri">مراجعة</span></a>`).join('')}</div></section>` : ''}
  ${self || mine.length ? `<h2 class="gh2" style="margin-top:4px">عُهدي</h2>${mine.length ? `<div class="pgrid">${mine.map(cusCard).join('')}</div>` : '<div class="empty"><h3>مفيش عُهد باسمك</h3><p>لو محتاج عهدة مالية لمصروفات الزيارة أو عهدة عينية زي موبايل، اضغط «طلب عهدة».</p></div>'}` : ''}
  ${team ? cusTeam(others) : ''}`;
}
function cusCard(c) {
  const k = cusCalc(c);
  return `<a class="pcard" href="#cus-${esc(c.id)}"><div class="ptop">${cusIco(c)}<div><h3>${esc(cusTitle(c))}</h3><p class="mute"><span class="code">${esc(c.code)}</span> · ${esc(fmtDay(c.iss?.date || c.at))}</p></div></div><div>${cusChip(c)}</div>
    ${c.type === 'cash' && c.iss ? `${meter(k.amount ? (k.spent + k.ret) * 100 / k.amount : 0)}<p>المتبقي عليك <b>${money(k.remain)}</b> من ${money(k.amount)}${k.pend ? ` · <span class="hit-warn">${money(k.pend)} تحت المراجعة</span>` : ''}</p>` : ''}
    ${c.type !== 'cash' && c.item?.serial ? `<p class="mute">رقم مسلسل / IMEI: <span class="mono">${esc(c.item.serial)}</span></p>` : ''}</a>`;
}
function cusTeam(list) {
  const users = [...new Set(list.map(c => c.u))];
  const rows = list.filter(c => (!S.ui.cusSt || cusState(c).k === S.ui.cusSt) && (!S.ui.cusType || c.type === S.ui.cusType) && (!S.ui.cusUser || c.u === S.ui.cusUser));
  const sts = [['requested', 'طلب تحت المراجعة'], ['po_review', 'طلب شراء تحت المراجعة'], ['settle_review', 'تسوية تحت المراجعة'], ['return_review', 'تسليم تحت المراجعة'], ['active', 'قائمة / في العهدة'], ['closed', 'مُسوّاة / مستردة'], ['rejected', 'مرفوضة'], ['cancelled', 'ملغاة']];
  return `<h2 class="gh2">عُهد الفريق</h2>
  <div class="filters"><select id="cusSt" aria-label="الحالة"><option value="">الحالة: الكل</option>${sts.map(([v, l]) => `<option value="${v}" ${S.ui.cusSt === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <select id="cusType" aria-label="النوع"><option value="">النوع: الكل</option><option value="cash" ${S.ui.cusType === 'cash' ? 'selected' : ''}>مالية</option><option value="item" ${S.ui.cusType === 'item' ? 'selected' : ''}>عينية</option></select>
    <select id="cusUser" aria-label="الموظف"><option value="">الموظف: الكل</option>${users.map(u => `<option value="${esc(u)}" ${S.ui.cusUser === u ? 'selected' : ''}>${esc(uName(u))}</option>`).join('')}</select></div>
  ${rows.length ? `<div class="tw"><table class="stack"><thead><tr><th>الكود</th><th>الموظف</th><th>العهدة</th><th>تاريخ الصرف</th><th>المصروف المعتمد</th><th>المتبقي</th><th>الحالة</th></tr></thead><tbody>
  ${rows.map(c => { const k = cusCalc(c), on = c.type === 'cash' && c.iss; return `<tr data-go="cus-${esc(c.id)}" tabindex="0"><td><a class="code" href="#cus-${esc(c.id)}">${esc(c.code)}</a></td><td class="strong">${who(c.u)}</td><td>${esc(cusTitle(c))}</td><td class="nowrap">${esc(fmtDay(c.iss?.date || '')) || '—'}</td><td class="nowrap">${on ? money(k.spent + k.ret) : '—'}</td><td class="nowrap">${on ? `<b>${money(k.remain)}</b>` : '—'}</td><td>${cusChip(c)}</td></tr>`; }).join('')}
  </tbody></table></div>` : `<div class="empty"><h3>${S.cusLoaded ? 'مفيش عُهد مطابقة' : 'جاري التحميل…'}</h3></div>`}`;
}
function setlHtml(c, x, i, ap) {
  const ST = {review: ['#b8893c', 'تحت المراجعة'], ok: ['#2f7350', 'معتمدة'], rej: ['#b23b3b', 'مرفوضة']}[x.st] || ['#8a968f', x.st];
  return `<section class="panel setl"><div class="setlh"><h3>تسوية ${i + 1}</h3><span class="chip st" style="--c:${ST[0]}"><i></i>${ST[1]}</span><span class="mute">${who(x.by)} · ${esc(fmtTime(x.at))}</span></div>
    ${(x.lines || []).length ? `<div class="tw"><table class="stack"><thead><tr><th>البيان</th><th>النوع</th><th>التاريخ</th><th>المبلغ</th><th>الفاتورة / المستند</th></tr></thead><tbody>${x.lines.map(l => `<tr><td>${esc(l.desc)}${l.po ? `<small class="nidx">طلب شراء: ${esc((c.po || []).find(p => p.id === l.po)?.desc || '—')}</small>` : ''}</td><td>${esc(l.cat || '—')}</td><td class="nowrap">${esc(fmtDay(l.date)) || '—'}</td><td class="nowrap"><b>${money(l.amount)}</b></td><td>${fileLink(l.file)}</td></tr>`).join('')}</tbody></table></div>` : ''}
    <p class="setlt">المصروفات: <b>${money(x.total)}</b>${+x.ret ? ` · نقدية مُرتجعة: <b>${money(x.ret)}</b>` : ''}</p>
    ${x.note ? `<p class="mute" style="margin:0">ملاحظة الموظف: ${esc(x.note)}</p>` : ''}
    ${x.rv ? `<p class="${x.st === 'rej' ? 'hit-fail' : 'mute'}" style="margin:0">${x.st === 'ok' ? 'اعتمدها' : 'رفضها'} ${who(x.rv.by)} في ${esc(fmtTime(x.rv.at))}${x.rv.note ? ' — ' + esc(x.rv.note) : ''}</p>` : ''}
    ${ap && x.st === 'review' ? `<div class="acts"><button class="btn pri" data-act="setl-ok" data-sid="${esc(x.id)}">اعتماد التسوية</button><button class="btn danger" data-act="setl-no" data-sid="${esc(x.id)}">رفض وإرجاع للتعديل</button></div>` : ''}</section>`;
}
function poHtml(c, p, i, ap, mine) {
  const ST = {review: ['#b8893c', 'في انتظار موافقة المدير'], ok: ['#2f7350', 'موافق عليه — مسموح الصرف'], rej: ['#b23b3b', 'مرفوض'], cancel: ['#8a968f', 'ملغي']}[p.st] || ['#8a968f', p.st];
  const used = poUsed(c, p.id), done = p.st === 'ok' && poLeft(c, p) <= 0;
  return `<section class="panel setl"><div class="setlh"><h3>طلب شراء ${i + 1}: ${esc(p.desc)}</h3><span class="chip st" style="--c:${done ? '#8a968f' : ST[0]}"><i></i>${done ? 'تم الصرف بالكامل' : ST[1]}</span><span class="mute">${who(p.by)} · ${esc(fmtTime(p.at))}</span></div>
    <dl>${[['النوع', esc(p.cat || '')], ['المبلغ المطلوب', money(p.amount)], ['المبلغ المعتمد', p.st === 'ok' ? `<b>${money(poAmt(p))}</b>` : ''], ['المصروف عليه', p.st === 'ok' ? `${money(used)} · المتبقي ${money(poLeft(c, p))}` : ''], ['المورد / المكان', esc(p.vendor || '')], ['سبب الشراء', esc(p.note || '')], ['عرض سعر / مستند', p.doc ? fileLink(p.doc) : '']].filter(r => r[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
    ${p.rv ? `<p class="${p.st === 'rej' ? 'hit-fail' : 'mute'}" style="margin:0">${p.st === 'ok' ? 'وافق عليه' : 'رفضه'} ${who(p.rv.by)} في ${esc(fmtTime(p.rv.at))}${p.rv.note ? ' — ' + esc(p.rv.note) : ''}</p>` : ''}
    ${p.st === 'review' && (ap || mine) ? `<div class="acts">${ap ? `<button class="btn pri" data-act="po-ok" data-pid="${esc(p.id)}">موافقة على الشراء</button><button class="btn danger" data-act="po-no" data-pid="${esc(p.id)}">رفض</button>` : ''}${mine ? `<button class="btn" data-act="po-cancel" data-pid="${esc(p.id)}">إلغاء الطلب</button>` : ''}</div>` : ''}</section>`;
}
function pageCus(id) {
  const d = S.cus.get(id);
  if (!d || !cusVisible({id, ...d})) return `<div class="empty"><h3>العهدة غير موجودة</h3><p><a href="#custody">رجوع للعُهد</a></p></div>`;
  const c = {id, ...d}, k = cusCalc(c), st = cusState(c), mine = c.u === S.uid, ap = cusCanApprove(c), cash = c.type === 'cash';
  const mgr = mgrOf(c.u), mgrTxt = mgr ? who(mgr) : 'المدير / مسؤول العُهد', acts = [];
  if (mine && c.st === 'requested') acts.push('<button class="btn" data-act="cus-cancel">إلغاء الطلب</button>');
  if (ap && c.st === 'requested') acts.push('<button class="btn pri" data-act="cus-approve">اعتماد وصرف</button>', '<button class="btn danger" data-act="cus-reject">رفض الطلب</button>');
  if (mine && cash && c.st === 'active' && poReq(c)) acts.push('<button class="btn pri" data-act="po-new">+ طلب شراء</button>');
  if (mine && cash && c.st === 'active' && !k.review) acts.push(`<button class="btn ${poReq(c) ? '' : 'pri'}" data-act="cus-settle">+ تسوية بالمستندات</button>`);
  if (mine && !cash && c.st === 'active') acts.push('<button class="btn pri" data-act="cus-return">طلب تسليم العهدة</button>');
  if (ap && !cash && c.st === 'return_review') acts.push('<button class="btn pri" data-act="cus-recv">تأكيد الاستلام</button>', '<button class="btn danger" data-act="cus-recv-no">رفض التسليم</button>');
  if (ap && !mine && !cash && c.st === 'active') acts.push('<button class="btn" data-act="cus-recv">استلام العهدة</button>');
  if (can('cus_manage') && !(c.setl || []).some(x => x.st === 'ok') && c.st !== 'closed') acts.push('<button class="btn danger" data-act="cus-del">حذف</button>');
  const ban = {requested: ['pending', `الطلب تحت المراجعة — في انتظار اعتماد ${mgrTxt}`], po_review: ['pending', `${poPend(c).length === 1 ? 'طلب شراء' : poPend(c).length + ' طلبات شراء'} تحت المراجعة — ممنوع الصرف لحد ما ${mgrTxt} يوافق`], settle_review: ['pending', `تسوية بمبلغ ${money(k.pend)} تحت المراجعة — في انتظار اعتماد ${mgrTxt}`], return_review: ['pending', `طلب التسليم تحت المراجعة — في انتظار تأكيد ${mgrTxt}`], rejected: ['stop', `الطلب مرفوض${c.rej?.note ? ': ' + esc(c.rej.note) : ''}`], cancelled: ['pending', 'الطلب اتلغى'], closed: ['ready', cash ? `تمت تسوية العهدة بالكامل${k.remain < 0 ? ` — الفرق لصالح الموظف: ${money(-k.remain)}` : ''}` : `تم استرداد العهدة${c.recv?.cond ? ' بحالة: ' + esc(c.recv.cond) : ''}`], active: ['verify', cash ? (poReq(c) ? `المتبقي على الموظف ${money(k.remain)} — قبل أي صرف لازم طلب شراء يوافق عليه المدير · المتاح لطلبات جديدة ${money(Math.max(0, poAvail(c)))}` : `المتبقي على الموظف ${money(k.remain)} — يتسوّى بالفواتير والمستندات`) : 'العهدة في يد الموظف']}[st.k];
  const dl = rows => `<dl>${rows.filter(r => r[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  return `<a class="back" href="#custody">→ العُهد</a>
  <div class="fhead"><div><div class="fid"><span class="code big">${esc(c.code)}</span><span class="chip">${cash ? 'عهدة مالية' : 'عهدة عينية'}</span>${cusChip(c)}</div><h1>${esc(cusTitle(c))}</h1>
    <p class="sub">الموظف: ${who(c.u)} · المدير المباشر: ${mgr ? who(mgr) : '<span class="mute">مش محدد</span>'}</p></div><div class="acts">${acts.join('')}</div></div>
  <div class="rec rec-${ban[0]}"><b>${ban[1]}</b></div>
  ${cash && c.iss ? `<div class="kpis"><div class="kpi"><b>${money(k.amount).replace(' جنيه', '')}</b><span>المبلغ المصروف (جنيه)</span></div><div class="kpi"><b>${(k.spent).toLocaleString('en-US')}</b><span>مصروفات معتمدة</span></div><div class="kpi"><b>${(k.ret).toLocaleString('en-US')}</b><span>نقدية مُرتجعة</span></div><div class="kpi"><b style="color:${k.remain > 0 ? '#3f6db3' : '#2f7350'}">${k.remain.toLocaleString('en-US')}</b><span>المتبقي على الموظف</span></div>${k.pend ? `<div class="kpi"><b style="color:#b8893c">${k.pend.toLocaleString('en-US')}</b><span>تحت المراجعة</span></div>` : ''}</div>` : ''}
  <div class="cols">
    <section class="panel"><h2>الطلب</h2>${dl([['قدّمه', `${who(c.req?.by)} · ${esc(fmtTime(c.req?.at))}`], ['المبلغ المطلوب', c.req?.amount != null ? money(c.req.amount) : ''], ['الغرض', esc(c.req?.purpose || '')], ['محتاجها في', esc(fmtDay(c.req?.need || ''))]])}</section>
    ${c.iss || c.item ? `<section class="panel"><h2>${cash ? 'الصرف' : 'بيانات العهدة'}</h2>${dl([
      ['اعتمد وصرف', c.iss ? `${who(c.iss.by)} · ${esc(fmtTime(c.iss.at))}` : ''], ['تاريخ الصرف / التسليم', esc(fmtDay(c.iss?.date || ''))],
      ['المبلغ المصروف', cash && c.iss ? money(c.iss.amount) : ''], ['طريقة الصرف', cash ? esc(c.iss?.method || '') : ''],
      ['النوع', !cash ? esc(c.item?.cat || '') : ''], ['الوصف / الموديل', !cash ? esc(c.item?.name || '') : ''], ['الكمية', !cash && c.item?.qty ? num(c.item.qty) : ''],
      ['الرقم المسلسل / IMEI', !cash && c.item?.serial ? `<span class="mono">${esc(c.item.serial)}</span>` : ''], ['الحالة عند التسليم', !cash ? esc(c.item?.cond || '') : ''],
      ['القيمة التقديرية', !cash && c.item?.value ? money(c.item.value) : ''], ['مستند الاستلام', (c.iss?.doc || c.item?.doc) ? fileLink(c.iss?.doc || c.item?.doc) : ''], ['ملاحظة', esc(c.iss?.note || '')]])}</section>` : ''}
    ${c.ret ? `<section class="panel"><h2>تسليم العهدة</h2>${dl([['طلب التسليم', `${who(c.ret.by)} · ${esc(fmtTime(c.ret.at))}`], ['الحالة حسب الموظف', esc(c.ret.cond || '')], ['ملاحظة الموظف', esc(c.ret.note || '')], ['صورة / مستند', c.ret.doc ? fileLink(c.ret.doc) : ''], ['استلمها', c.recv ? `${who(c.recv.by)} · ${esc(fmtTime(c.recv.at))}` : ''], ['الحالة عند الاستلام', esc(c.recv?.cond || '')], ['ملاحظة الاستلام', esc(c.recv?.note || '')], ['سبب رفض التسليم', esc(c.ret.rej || '')]])}</section>` : ''}
  </div>
  ${cash && (c.po || []).length ? `<h2 class="gh2">طلبات الشراء</h2>${c.po.map((p, i) => poHtml(c, p, i, ap, mine)).join('')}` : ''}
  ${cash && (c.setl || []).length ? `<h2 class="gh2">التسويات</h2>${c.setl.map((x, i) => setlHtml(c, x, i, ap)).join('')}` : ''}
  <h2 class="gh2">السجل</h2>${(c.log || []).length ? `<ul class="log">${c.log.map(l => `<li><time>${esc(fmtTime(l.t))}</time><span>${who(l.u)} — ${esc(l.a)}</span></li>`).join('')}</ul>` : '<p class="mute">لا يوجد سجل.</p>'}`;
}
async function openCusForm(assign) {
  const cfg = C().cus, users = assign ? allUsers() : [];
  if (assign) await warmNames(users);
  openModal(`<form id="cusF" novalidate>${mh(assign ? 'إضافة عهدة لموظف' : 'طلب عهدة')}
    <div class="chips" role="radiogroup" aria-label="نوع العهدة" style="margin-bottom:14px"><label class="pick"><input type="radio" name="type" value="cash" checked><span>عهدة مالية</span></label><label class="pick"><input type="radio" name="type" value="item"><span>عهدة عينية (موبايل، لابتوب…)</span></label></div>
    <div class="grid">
      ${assign ? `<label class="fld"><span class="lab">الموظف <b class="req">*</b></span><select name="u"><option value="">— اختر الموظف —</option>${users.map(u => `<option value="${esc(u)}">${esc(uName(u))}</option>`).join('')}</select></label>` : ''}
      <label class="fld" data-for="cash"><span class="lab">المبلغ (جنيه) <b class="req">*</b></span><input name="amount" inputmode="decimal" dir="ltr"></label>
      ${assign ? `<label class="fld" data-for="cash"><span class="lab">طريقة الصرف</span><select name="method">${opts(cfg.methods)}</select></label>` : ''}
      <label class="fld" data-for="item"><span class="lab">نوع العهدة <b class="req">*</b></span><select name="cat"><option value="">— اختر —</option>${opts(cfg.itemCats)}</select></label>
      <label class="fld" data-for="item"><span class="lab">الوصف / الموديل</span><input name="name" placeholder="مثال: Samsung A15"></label>
      <label class="fld" data-for="item"><span class="lab">الكمية</span><input name="qty" inputmode="numeric" dir="ltr" value="1"></label>
      ${assign ? `<label class="fld" data-for="item"><span class="lab">الرقم المسلسل / IMEI</span><input name="serial" dir="ltr"></label>
      <label class="fld" data-for="item"><span class="lab">الحالة عند التسليم</span><select name="cond">${opts(cfg.conds)}</select></label>
      <label class="fld" data-for="item"><span class="lab">القيمة التقديرية (جنيه)</span><input name="value" inputmode="decimal" dir="ltr"></label>
      <label class="fld"><span class="lab">تاريخ الصرف / التسليم</span><input type="date" name="date" value="${today()}"></label>${docPick('doc', 'مستند الصرف / الاستلام (اختياري)')}`
      : '<label class="fld"><span class="lab">محتاجها إمتى</span><input type="date" name="need"></label>'}
      <label class="fld w"><span class="lab">الغرض${assign ? '' : ' <b class="req">*</b>'}</span><textarea name="purpose" rows="2" placeholder="مثال: مصروفات زيارة قرية العوامر والقافلة"></textarea></label>
    </div><p class="formerr" id="cusErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">${assign ? 'حفظ وصرف العهدة' : 'إرسال الطلب للمراجعة'}</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`);
  const form = $('#cusF'), sync = () => { const t = $('[name=type]:checked', form).value; $$('[data-for]', form).forEach(el => el.hidden = el.dataset.for !== t); };
  sync(); form.addEventListener('change', e => { if (e.target.name === 'type') sync(); });
  form.onsubmit = async e => {
    e.preventDefault(); const fm = e.target, type = $('[name=type]:checked', fm).value, err = $('#cusErr'), btn = $('[type=submit]', fm), g = n => fv(fm, n).trim();
    const u = assign ? g('u') : S.uid, amount = amt(g('amount'));
    if (!u) { err.textContent = assign ? 'اختار الموظف.' : 'تعذّر التعرف على حسابك.'; return; }
    if (type === 'cash' && !(amount > 0)) { err.textContent = 'اكتب مبلغ صحيح.'; return; }
    if (type === 'item' && !g('cat')) { err.textContent = 'اختار نوع العهدة.'; return; }
    if (!assign && !g('purpose')) { err.textContent = 'اكتب الغرض من العهدة.'; return; }
    btn.disabled = true;
    let doc = null; const f = $('[name=doc]', fm)?.files?.[0];
    if (f) { try { doc = await upFile(f); } catch (x) { err.textContent = assetErr(x, f.name); btn.disabled = false; return; } }
    try {
      const now = Date.now(), cid = uid('c'), n = await nextCode('cfg/cuscounter', S.cus), code = (C().cus.prefix || 'CU-') + String(n).padStart(4, '0');
      const rec = {prj: curPrj(), code, u, type, st: assign ? 'active' : 'requested', req: {by: S.uid, at: now, amount: type === 'cash' ? amount : null, purpose: g('purpose'), need: g('need')},
        item: type === 'item' ? {cat: g('cat'), name: g('name'), qty: numOf(g('qty')) || 1, serial: g('serial'), cond: g('cond'), value: amt(g('value')), doc} : null,
        setl: [], log: [{t: now, u: S.uid, a: assign ? `صرف ${type === 'cash' ? 'عهدة مالية ' + money(amount) : 'عهدة عينية: ' + g('cat')}` : 'تقديم طلب العهدة'}], by: S.uid, at: now, up: now};
      if (assign) rec.iss = {by: S.uid, at: now, amount: type === 'cash' ? amount : null, method: type === 'cash' ? g('method') : '', date: g('date') || today(), doc: type === 'cash' ? doc : null, note: ''};
      await enqueue('custody/' + cid, () => S.db.doc('custody/' + cid).set(rec));
      closeModal(); location.hash = 'cus-' + cid; toast(assign ? 'تم صرف العهدة' : 'تم إرسال طلب العهدة — تحت المراجعة لحد ما مديرك يعتمده');
    } catch (x) { err.textContent = errMsg(x); btn.disabled = false; }
  };
}
function openCusApprove(id) {
  const c = S.cus.get(id); if (!c) return; const cash = c.type === 'cash', cfg = C().cus;
  openModal(`<form id="caF" novalidate>${mh(`اعتماد وصرف ${esc(c.code)}`)}<p>${who(c.u)} — ${esc(cusPending(c))}</p>${c.req?.purpose ? `<p class="mute">الغرض: ${esc(c.req.purpose)}</p>` : ''}
    <div class="grid">${cash ? `<label class="fld"><span class="lab">المبلغ المصروف (جنيه)</span><input name="amount" inputmode="decimal" dir="ltr" value="${esc(c.req?.amount ?? '')}"></label><label class="fld"><span class="lab">طريقة الصرف</span><select name="method">${opts(cfg.methods)}</select></label>`
      : `<label class="fld"><span class="lab">الوصف / الموديل</span><input name="name" value="${esc(c.item?.name || '')}"></label><label class="fld"><span class="lab">الرقم المسلسل / IMEI</span><input name="serial" dir="ltr"></label><label class="fld"><span class="lab">الحالة عند التسليم</span><select name="cond">${opts(cfg.conds)}</select></label><label class="fld"><span class="lab">القيمة التقديرية (جنيه)</span><input name="value" inputmode="decimal" dir="ltr"></label>`}
      <label class="fld"><span class="lab">تاريخ الصرف / التسليم</span><input type="date" name="date" value="${today()}"></label>${docPick('doc', 'مستند الصرف / الاستلام (اختياري)')}
      <label class="fld w"><span class="lab">ملاحظة (اختياري)</span><textarea name="note" rows="2"></textarea></label></div><p class="formerr" id="caErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">اعتماد وصرف</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`);
  fillNames();
  $('#caF').onsubmit = async e => {
    e.preventDefault(); const fm = e.target, err = $('#caErr'), btn = $('[type=submit]', fm), g = n => fv(fm, n).trim(), amount = amt(g('amount'));
    if (cash && !(amount > 0)) { err.textContent = 'اكتب المبلغ المصروف.'; return; }
    btn.disabled = true; let doc = null; const f = $('[name=doc]', fm)?.files?.[0];
    if (f) { try { doc = await upFile(f); } catch (x) { err.textContent = assetErr(x, f.name); btn.disabled = false; return; } }
    try {
      await cusUpdate(id, cur => { if (cur.st !== 'requested') throw {code: 'gone', message: 'الطلب اتراجع بالفعل'}; return {st: 'active', iss: {by: S.uid, at: Date.now(), amount: cash ? amount : null, method: cash ? g('method') : '', date: g('date') || today(), doc: cash ? doc : null, note: g('note')}, ...(cash ? {} : {item: {...(cur.item || {}), name: g('name'), serial: g('serial'), cond: g('cond'), value: amt(g('value')), doc}})}; }, `اعتماد الطلب وصرف ${cash ? money(amount) : 'العهدة'}`);
      closeModal(); toast('تم اعتماد الطلب وصرف العهدة');
    } catch (x) { err.textContent = errMsg(x); btn.disabled = false; }
  };
}
function askNote(title, body, okLabel, required, danger) {
  return new Promise(res => {
    openModal(`<form id="anF">${mh(esc(title))}${body ? `<p>${body}</p>` : ''}<label class="fld"><span class="lab">${required ? 'السبب <b class="req">*</b>' : 'ملاحظة (اختياري)'}</span><textarea name="note" rows="3"></textarea></label><p class="formerr" id="anErr"></p>
      <footer class="mf"><button class="btn ${danger ? 'danger' : 'pri'}" type="submit">${esc(okLabel)}</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`);
    S.modalCancel = () => res(null);
    $('#anF').onsubmit = e => { e.preventDefault(); const n = fv(e.target, 'note').trim(); if (required && !n) { $('#anErr').textContent = 'اكتب السبب.'; return; } S.modalCancel = null; closeModal(); res(n); };
  });
}
function openPoForm(id) {
  const c = S.cus.get(id); if (!c) return; const cfg = C().cus, av = poAvail(c);
  openModal(`<form id="poF" novalidate>${mh(`طلب شراء — ${esc(c.code)}`)}
    <p class="note">الطلب هيفضل معلّق لحد ما ${mgrOf(c.u) ? who(mgrOf(c.u)) : 'المدير'} يوافق عليه، وبعد الموافقة بس تقدر تصرف وتسوّي عليه. المتاح في العهدة لطلبات جديدة: <b>${money(Math.max(0, av))}</b>.</p>
    <div class="grid"><label class="fld w"><span class="lab">المطلوب شراؤه <b class="req">*</b></span><input name="desc" placeholder="مثال: علف دواجن لأسر القرية"></label>
      <label class="fld"><span class="lab">النوع</span><select name="cat">${opts(cfg.expCats)}</select></label>
      <label class="fld"><span class="lab">المبلغ التقديري (جنيه) <b class="req">*</b></span><input name="amount" inputmode="decimal" dir="ltr"></label>
      <label class="fld"><span class="lab">المورد / مكان الشراء</span><input name="vendor"></label>${docPick('doc', 'عرض سعر أو مستند (اختياري)')}
      <label class="fld w"><span class="lab">سبب الشراء</span><textarea name="note" rows="2"></textarea></label></div><p class="formerr" id="poErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">إرسال الطلب للمدير</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`);
  fillNames();
  $('#poF').onsubmit = async e => {
    e.preventDefault(); const fm = e.target, err = $('#poErr'), btn = $('[type=submit]', fm), g = n => fv(fm, n).trim(), amount = amt(g('amount'));
    if (!g('desc')) { err.textContent = 'اكتب المطلوب شراؤه.'; return; }
    if (!(amount > 0)) { err.textContent = 'اكتب مبلغ صحيح.'; return; }
    const avNow = poAvail(S.cus.get(id) || {});
    if (amount > avNow) { err.textContent = `المبلغ أكبر من المتاح في العهدة (${money(Math.max(0, avNow))}).`; return; }
    btn.disabled = true; let doc = null; const f = $('[name=doc]', fm)?.files?.[0];
    if (f) { try { doc = await upFile(f); } catch (x) { err.textContent = assetErr(x, f.name); btn.disabled = false; return; } }
    const p = {id: uid('o'), at: Date.now(), by: S.uid, desc: g('desc'), cat: g('cat'), amount, vendor: g('vendor'), note: g('note'), doc, st: 'review'};
    try {
      await cusUpdate(id, cur => { if (cur.st !== 'active') throw {code: 'gone', message: 'العهدة مش قائمة'}; if (amount > poAvail(cur)) throw {code: 'gone', message: 'المبلغ أكبر من المتاح في العهدة'}; return {po: [...(cur.po || []), p]}; }, `تقديم طلب شراء «${p.desc}» بمبلغ ${money(amount)}`);
      closeModal(); toast('تم إرسال طلب الشراء — معلّق لحد موافقة المدير');
    } catch (x) { err.textContent = errMsg(x); btn.disabled = false; }
  };
}
function openPoReview(id, pid, ok) {
  const c = S.cus.get(id), p = (c?.po || []).find(x => x.id === pid); if (!p) return;
  openModal(`<form id="prF" novalidate>${mh(ok ? 'موافقة على طلب الشراء' : 'رفض طلب الشراء')}<p>${who(c.u)} — ${esc(p.desc)} · ${money(p.amount)}</p>
    <div class="grid">${ok ? `<label class="fld"><span class="lab">المبلغ المعتمد (جنيه)</span><input name="amount" inputmode="decimal" dir="ltr" value="${esc(p.amount)}"></label>` : ''}
    <label class="fld w"><span class="lab">${ok ? 'ملاحظة (اختياري)' : 'سبب الرفض <b class="req">*</b>'}</span><textarea name="note" rows="2"></textarea></label></div><p class="formerr" id="prErr"></p>
    <footer class="mf"><button class="btn ${ok ? 'pri' : 'danger'}" type="submit">${ok ? 'موافقة' : 'رفض الطلب'}</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`);
  fillNames();
  $('#prF').onsubmit = async e => {
    e.preventDefault(); const fm = e.target, err = $('#prErr'), note = fv(fm, 'note').trim(), a = ok ? amt(fv(fm, 'amount')) : null;
    if (!ok && !note) { err.textContent = 'اكتب سبب الرفض.'; return; }
    if (ok && !(a > 0)) { err.textContent = 'اكتب المبلغ المعتمد.'; return; }
    $('[type=submit]', fm).disabled = true;
    try {
      await cusUpdate(id, cur => { const x = (cur.po || []).find(y => y.id === pid); if (!x || x.st !== 'review') throw {code: 'gone', message: 'الطلب اتراجع بالفعل'}; return {po: cur.po.map(y => y.id === pid ? {...y, st: ok ? 'ok' : 'rej', rv: {by: S.uid, at: Date.now(), note, amount: ok ? a : null}} : y)}; }, `${ok ? 'الموافقة على' : 'رفض'} طلب الشراء «${p.desc}»${ok ? ' بمبلغ ' + money(a) : ''}${note ? ' — ' + note : ''}`);
      closeModal(); toast(ok ? 'تمت الموافقة — الموظف يقدر يصرف دلوقتي' : 'تم رفض طلب الشراء');
    } catch (x) { err.textContent = errMsg(x); $('[type=submit]', fm).disabled = false; }
  };
}
function openSettle(id) {
  const c = S.cus.get(id); if (!c) return; const k = cusCalc(c), cfg = C().cus;
  S.setl = {id, n: 0};
  openModal(`<form id="stlF" novalidate>${mh(`تسوية العهدة ${esc(c.code)}`)}
    <p class="note">المتبقي عليك حالياً: <b>${money(k.remain)}</b> من ${money(k.amount)}. سجّل كل مصروف${poReq(c) ? ' على طلب الشراء المعتمد بتاعه' : ''}${cfg.receiptReq ? ' وأرفق فاتورته أو المستند (إجباري لكل بند)' : ' وأرفق فاتورته لو موجودة'}، ولو فاضل معاك نقدية رجّعتها اكتبها تحت.</p>
    ${!S.assets ? '<p class="note">رفع المستندات غير متاح لحسابك — اطلب من مالك النظام صلاحية رفع الملفات.</p>' : ''}
    <div id="stlRows"></div><button type="button" class="btn sm" data-act="stl-add" style="margin-top:8px">+ إضافة مصروف</button>
    <div class="grid" style="margin-top:14px"><label class="fld"><span class="lab">نقدية مُرتجعة للخزنة (جنيه)</span><input name="ret" inputmode="decimal" dir="ltr" placeholder="0"></label><label class="fld w"><span class="lab">ملاحظة (اختياري)</span><textarea name="note" rows="2"></textarea></label></div>
    <div class="attsum" id="stlSum"></div><p class="formerr" id="stlErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">إرسال التسوية للمراجعة</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`, true);
  stlAddRow(); stlSum();
  const form = $('#stlF');
  form.addEventListener('input', stlSum);
  form.addEventListener('change', e => { if (e.target.type === 'file') { const s2 = e.target.closest('.fld')?.querySelector('.fname'); if (s2) s2.textContent = e.target.files?.[0]?.name || ''; } stlSum(); });
  form.onsubmit = async e => {
    e.preventDefault(); const err = $('#stlErr'), btn = $('[type=submit]', form), {lines, ret} = stlRead();
    const used = lines.filter(l => l.desc || l.amount != null || l.file);
    if (!used.length && !(ret > 0)) { err.textContent = 'سجّل مصروف واحد على الأقل أو النقدية المرتجعة.'; return; }
    for (const l of used) {
      if (!l.desc) { err.textContent = 'اكتب بيان كل مصروف.'; return; }
      if (!(l.amount > 0)) { err.textContent = `اكتب مبلغ صحيح لمصروف «${l.desc}».`; return; }
      if (cfg.receiptReq && !l.file) { err.textContent = S.assets ? `أرفق فاتورة أو مستند لمصروف «${l.desc}».` : 'الفواتير إجبارية ورفع الملفات غير متاح لحسابك.'; return; }
    }
    const cc = S.cus.get(id) || {};
    if (poReq(cc)) {
      if (used.some(l => !l.po)) { err.textContent = 'كل مصروف لازم يكون على طلب شراء وافق عليه المدير.'; return; }
      const per = {}; used.forEach(l => per[l.po] = (per[l.po] || 0) + l.amount);
      for (const [pid, s] of Object.entries(per)) { const p = (cc.po || []).find(x => x.id === pid); if (!p || p.st !== 'ok') { err.textContent = 'طلب الشراء ده مش معتمد.'; return; } if (s > poLeft(cc, p) + 0.001) { err.textContent = `مصروفات «${p.desc}» (${money(s)}) أكبر من المتبقي المعتمد (${money(poLeft(cc, p))}).`; return; } }
    }
    btn.disabled = true; const out = [];
    for (let i = 0; i < used.length; i++) {
      const l = used[i]; let file = null;
      if (l.file) { btn.textContent = `جاري رفع المستندات ${i + 1}/${used.length}…`; try { file = await upFile(l.file); } catch (x) { err.textContent = assetErr(x, l.file.name); btn.disabled = false; btn.textContent = 'إرسال التسوية للمراجعة'; return; } }
      out.push({desc: l.desc, cat: l.cat, date: l.date, amount: l.amount, file, ...(l.po ? {po: l.po} : {})});
    }
    const total = Math.round(out.reduce((a, l) => a + l.amount, 0) * 100) / 100, x = {id: uid('s'), at: Date.now(), by: S.uid, lines: out, total, ret: ret || 0, note: fv(form, 'note').trim(), st: 'review'};
    try {
      await cusUpdate(id, cur => { if ((cur.setl || []).some(y => y.st === 'review')) throw {code: 'gone', message: 'فيه تسوية تانية لسه تحت المراجعة'}; return {setl: [...(cur.setl || []), x]}; }, `تقديم تسوية بمبلغ ${money(total + (ret || 0))} للمراجعة`);
      closeModal(); toast('تم إرسال التسوية — تحت المراجعة لحد ما مديرك يعتمدها');
    } catch (y) { err.textContent = errMsg(y); btn.disabled = false; btn.textContent = 'إرسال التسوية للمراجعة'; }
  };
}
function stlAddRow() {
  const r = 'r' + (++S.setl.n), cfg = C().cus, box = $('#stlRows'); if (!box) return;
  const c0 = S.cus.get(S.setl.id), pos = c0 && poReq(c0) ? poOpen(c0) : null;
  const div = document.createElement('div'); div.className = 'sline'; div.dataset.row = r;
  div.innerHTML = `${pos ? (pos.length ? `<label class="fld" style="grid-column:1/-1"><span class="lab">طلب الشراء المعتمد</span><select name="${r}_p">${pos.map(p => `<option value="${esc(p.id)}">${esc(p.desc)} — متبقي ${money(poLeft(c0, p))}</option>`).join('')}</select></label>` : '<p class="hit-fail" style="grid-column:1/-1;margin:0">مفيش طلب شراء معتمد — مينفعش تسجّل مصروف قبل موافقة المدير على طلب شراء.</p>') : ''}<label class="fld"><span class="lab">البيان</span><input name="${r}_d" placeholder="مثال: أجرة مواصلات للقرية"></label>
    <label class="fld"><span class="lab">النوع</span><select name="${r}_c">${opts(cfg.expCats)}</select></label>
    <label class="fld"><span class="lab">التاريخ</span><input type="date" name="${r}_t" value="${today()}"></label>
    <label class="fld"><span class="lab">المبلغ</span><input name="${r}_a" inputmode="decimal" dir="ltr"></label>
    <div class="fld"><span class="lab">الفاتورة / المستند</span>${S.assets ? `<label class="btn sm" style="justify-self:start"><input type="file" accept="image/*,application/pdf" name="${r}_f" hidden>إرفاق</label><small class="mute fname"></small>` : '<small class="mute">غير متاح</small>'}</div>
    <button type="button" class="ib" data-act="stl-del" data-row="${r}" aria-label="حذف المصروف">×</button>`;
  box.append(div);
}
function stlRead() {
  const fm = $('#stlF');
  const lines = $$('.sline', fm).map(el => { const r = el.dataset.row, g = n => ($(`[name="${r}_${n}"]`, fm)?.value || '').trim(); return {po: g('p'), desc: g('d'), cat: g('c'), date: g('t'), amount: amt(g('a')), file: $(`[name="${r}_f"]`, fm)?.files?.[0] || null}; });
  return {lines, ret: amt(fv(fm, 'ret')) || 0};
}
function stlSum() {
  const box = $('#stlSum'), c = S.cus.get(S.setl?.id); if (!box || !c) return;
  const {lines, ret} = stlRead(), k = cusCalc(c), tot = lines.reduce((a, l) => a + (l.amount || 0), 0), after = Math.round((k.remain - tot - ret) * 100) / 100;
  box.innerHTML = `إجمالي المصروفات: <b>${money(tot)}</b> · نقدية مُرتجعة: <b>${money(ret)}</b> · المتبقي بعد التسوية: <b class="${after < 0 ? 'hit-fail' : ''}">${money(after)}</b>${after < 0 ? ` — الفرق ${money(-after)} لصالحك` : after === 0 ? ' — العهدة هتتقفل بعد الاعتماد' : ''}`;
}
function openCusReturn(id, mode) {
  const c = S.cus.get(id); if (!c) return; const cfg = C().cus, recv = mode === 'recv';
  openModal(`<form id="crF" novalidate>${mh(recv ? `استلام العهدة ${esc(c.code)}` : `طلب تسليم العهدة ${esc(c.code)}`)}<p>${esc(cusTitle(c))}${c.item?.serial ? ` · <span class="mono">${esc(c.item.serial)}</span>` : ''}</p>
    <div class="grid"><label class="fld"><span class="lab">حالة العهدة ${recv ? 'عند الاستلام' : 'وقت التسليم'}</span><select name="cond">${opts(cfg.conds, c.ret?.cond || c.item?.cond)}</select></label>${recv ? '' : docPick('doc', 'صورة العهدة (اختياري)')}
      <label class="fld w"><span class="lab">ملاحظة (اختياري)</span><textarea name="note" rows="2"></textarea></label></div><p class="formerr" id="crErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">${recv ? 'تأكيد الاستلام' : 'إرسال طلب التسليم'}</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`);
  $('#crF').onsubmit = async e => {
    e.preventDefault(); const fm = e.target, err = $('#crErr'), btn = $('[type=submit]', fm), cond = fv(fm, 'cond'), note = fv(fm, 'note').trim();
    btn.disabled = true; let doc = null; const f = $('[name=doc]', fm)?.files?.[0];
    if (f) { try { doc = await upFile(f); } catch (x) { err.textContent = assetErr(x, f.name); btn.disabled = false; return; } }
    try {
      if (recv) await cusUpdate(id, {st: 'closed', closedAt: Date.now(), recv: {by: S.uid, at: Date.now(), cond, note}}, `استلام العهدة بحالة «${cond}»`);
      else await cusUpdate(id, {st: 'return_review', ret: {by: S.uid, at: Date.now(), cond, note, doc, rej: ''}}, 'تقديم طلب تسليم العهدة');
      closeModal(); toast(recv ? 'تم استلام العهدة وإغلاقها' : 'تم إرسال طلب التسليم — تحت المراجعة لحد ما مديرك يأكد الاستلام');
    } catch (x) { err.textContent = errMsg(x); btn.disabled = false; }
  };
}

/* ---------- view as (عرض كـ) ---------- */
function realCan(p) {
  const u = S.va ? S.va.uid : S.uid, ow = S.va ? S.va.owner : S.owner;
  if (ow) return true; const m = u ? S.members.get(u) : null; if (!m || m.active === false) return false;
  const r = C().roles.find(x => x.id === m.role); return !!(r && r.p && r.p[p]);
}
const canViewAs = () => realCan('users');
function roDb(db) {
  const no = () => Promise.reject({code: 'viewas'});
  const q = x => ({where: (...a) => q(x.where(...a)), orderBy: (...a) => q(x.orderBy(...a)), limit: n => q(x.limit(n)), get: () => x.get(), onSnapshot: (...a) => x.onSnapshot(...a)});
  const col = c => ({...q(c), path: c.path, doc: id => dref(c.doc(id)), add: no});
  const dref = r => ({id: r.id, path: r.path, get: () => r.get(), onSnapshot: (...a) => r.onSnapshot(...a), set: no, update: no, delete: no, acquire: no, collection: p => col(r.collection(p))});
  return {doc: p => dref(db.doc(p)), collection: p => col(db.collection(p))};
}
const roAssets = {upload: () => Promise.reject({code: 'viewas'}), delete: () => Promise.reject({code: 'viewas'}), list: () => Promise.reject({code: 'viewas'})};
async function viewAs(id) {
  if (!canViewAs() || !id) return;
  const real = S.va || {uid: S.uid, owner: S.owner, me: S.me, db: S.db, assets: S.assets};
  if (id === real.uid) { exitViewAs(); return; }
  await warmNames([id]);
  let p = null; try { p = (await S.user?.profiles([id]))?.[id]; } catch {}
  S.va = real; S.uid = id; S.owner = !!S.ownerId && id === S.ownerId;
  S.me = {id, name: S.names[id] || p?.name || 'مستخدم', avatarUrl: p?.avatarUrl || ''};
  S.db = roDb(real.db); S.assets = real.assets ? roAssets : null;
  closeModal(); S.draft = null; S.dirty = false; S.ui.famFor = ''; S.ui.vilFor = '';
  decide(); if (location.hash === '#home') render(); else location.hash = 'home';
  toast(`بتشوف السيستم دلوقتي زي ${S.me.name}`);
}
function exitViewAs() {
  if (!S.va) return; const v = S.va; S.va = null;
  S.uid = v.uid; S.owner = v.owner; S.me = v.me; S.db = v.db; S.assets = v.assets; S.draft = null; S.dirty = false;
  closeModal(); decide(); render(); toast('رجعت لحسابك');
}
async function openViewAs() {
  if (!canViewAs()) return;
  const self = S.va ? S.va.uid : S.uid, ids = allUsers().filter(x => x && x !== self);
  await warmNames(ids);
  const rows = ids.map(id => { const m = S.members.get(id), r = m ? C().roles.find(x => x.id === m.role) : null; return {id, name: S.names[id] || 'مستخدم', role: id === S.ownerId ? 'مالك النظام' : (r?.n || 'بدون دور'), off: m?.active === false}; }).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  openModal(`${mh('عرض النظام كمستخدم آخر')}<p class="mute" style="margin:0 0 12px">اختار موظف وهتشوف السيستم بالظبط زي ما بيشوفه: نفس الصفحات والصلاحيات والبيانات ونطاق المحافظات. الوضع ده للعرض فقط ومفيش أي تعديل بيتحفظ.</p>
    ${rows.length ? `<input type="search" id="vaQ" placeholder="ابحث بالاسم أو الدور" autocomplete="off"><div class="pelist" id="vaList">${rows.map(x => `<button type="button" class="varow" data-act="va-as" data-id="${esc(x.id)}" data-q="${esc(norm(x.name + ' ' + x.role))}"><b>${esc(x.name)}</b><span class="mute">${esc(x.role)}${x.off ? ' · حساب متوقف' : ''}</span></button>`).join('')}</div>` : '<p class="empty">مفيش مستخدمين تانيين — أضفهم من الإعدادات ← المستخدمين.</p>'}`);
}

/* ---------- config ---------- */
function cfgTabs() {
  const t = [];
  if (can('settings')) t.push(['general', 'عام'], ['custodyCfg', 'العُهد'], ['villageCriteria', 'معايير اختيار القرى'], ['villageFields', 'حقول القرية'], ['villageStages', 'مراحل القرية'], ['familyFields', 'حقول ملف الأسرة'], ['childFields', 'حقول الأبناء'], ['progTree', 'شجرة البرامج'], ['programFields', 'حقول البرامج'], ['stages', 'مراحل الأسرة (Stage)'], ['studyItems', 'بنود دراسة الحالة'], ['enrollStatuses', 'حالات الربط بالبرامج']);
  if (can('users')) t.push(['roles', 'الأدوار والصلاحيات'], ['users', 'المستخدمين']);
  return t;
}
function pageConfig() {
  const tabs = cfgTabs(); if (!tabs.length) return deny();
  if (!S.draft) { S.draft = clone(C()); S.dirty = false; }
  if (!tabs.some(x => x[0] === S.ui.cfgTab)) S.ui.cfgTab = tabs[0][0];
  const t = S.ui.cfgTab;
  const body = t === 'progTree' ? cfgTree() : t === 'general' ? cfgGeneral() : t === 'custodyCfg' ? cfgCustody() : /Fields$/.test(t) ? cfgFields(t) : /tages$/.test(t) ? cfgStages(t) : t === 'villageCriteria' ? cfgCriteria() : t === 'studyItems' ? cfgItems() : t === 'enrollStatuses' ? cfgStatuses() : t === 'roles' ? cfgRoles() : cfgUsers();
  return `<div class="phead"><div><h1>الإعدادات</h1><p class="sub">كل الحقول والمراحل والبنود والمعايير والصلاحيات قابلة للإضافة والتعديل من هنا.</p></div></div>
  <div class="cfg"><nav class="cnav" aria-label="أقسام الإعدادات">${tabs.map(([k, l]) => `<button class="${k === t ? 'on' : ''}" data-act="cfg-tab" data-tab="${k}">${l}</button>`).join('')}</nav>
  <div>${body}${t !== 'users' ? `<div class="savebar ${S.dirty ? 'on' : ''}" id="saveBar"><span>عندك تغييرات غير محفوظة</span><span class="acts"><button class="btn pri" data-act="cfg-save">حفظ الإعدادات</button><button class="btn ghost" data-act="cfg-cancel">تراجع عن التغييرات</button></span></div>` : ''}</div></div>`;
}
const arrAt = L => L.split('.').reduce((o, k) => o?.[k], S.draft);
const rowBtns = (list, i, n, del = true) => `<span class="sp"></span><button class="ib" title="لأعلى" aria-label="لأعلى" data-act="l-up" data-list="${list}" data-i="${i}" ${i === 0 ? 'disabled' : ''}>↑</button><button class="ib" title="لأسفل" aria-label="لأسفل" data-act="l-down" data-list="${list}" data-i="${i}" ${i === n - 1 ? 'disabled' : ''}>↓</button>${del ? `<button class="btn sm danger" data-act="l-del" data-list="${list}" data-i="${i}">حذف</button>` : ''}`;
function cfgCustody() {
  const d = S.draft.cus || {}, ta = (k, l) => `<label class="fld"><span class="lab">${l} — كل اختيار في سطر</span><textarea rows="5" data-bind="cus.${k}" data-kind="lines">${esc((d[k] || []).join('\n'))}</textarea></label>`;
  return `<p class="sub" style="margin:0 0 14px">إعدادات العُهد المالية والعينية. اعتماد الطلبات والتسويات بيكون للمدير المباشر للموظف (من تبويب «المستخدمين») أو لأي حد عنده صلاحية «إدارة واعتماد كل العُهد».</p>
  <section class="panel"><div class="grid">
    <label class="fld"><span class="lab">بادئة كود العهدة</span><input data-bind="cus.prefix" dir="ltr" value="${esc(d.prefix || '')}"><small class="mute">مثال: ${esc(d.prefix || '')}0001</small></label>
    <label class="pick" style="align-self:end"><input type="checkbox" data-bind="cus.receiptReq" ${d.receiptReq ? 'checked' : ''}><span>الفاتورة أو المستند إجباري لكل مصروف في التسوية</span></label>
    <label class="pick" style="align-self:end"><input type="checkbox" data-bind="cus.poReq" ${d.poReq !== false ? 'checked' : ''}><span>طلب شراء يوافق عليه المدير إجباري قبل أي صرف من العهدة المالية</span></label>
    ${ta('itemCats', 'أنواع العُهد العينية')}${ta('expCats', 'أنواع المصروفات في التسوية')}${ta('methods', 'طرق صرف العهدة المالية')}${ta('conds', 'حالات العهدة العينية')}
  </div></section>`;
}
function cfgTree() {
  const a = S.draft.progTree || [];
  return `<p class="sub" style="margin:0 0 14px">محاور البرامج والبرامج الفرعية اللي تحت كل محور. «البرامج المقترحة» بتظهر في صفحة البرامج كاختصارات لإنشاء البرنامج بضغطة. لو حذفت برنامج فرعي، البرامج اللي تحته هتظهر «غير مصنّفة».</p>
  ${a.map((t, i) => `<section class="panel" style="margin-bottom:14px"><label class="fld"><span class="lab">المحور ${i + 1}</span><input data-bind="progTree.${i}.n" value="${esc(t.n)}"></label>
    ${(t.subs || []).map((s, j) => `<div class="frow" style="margin-top:10px"><label class="fld"><span class="lab">البرنامج الفرعي ${j + 1}</span><input data-bind="progTree.${i}.subs.${j}.n" value="${esc(s.n)}"></label>
      <label class="fld"><span class="lab">الوصف</span><textarea rows="2" data-bind="progTree.${i}.subs.${j}.d">${esc(s.d || '')}</textarea></label>
      <label class="fld"><span class="lab">برامج مقترحة — كل برنامج في سطر</span><textarea rows="3" data-bind="progTree.${i}.subs.${j}.items" data-kind="lines">${esc((s.items || []).join('\n'))}</textarea></label>
      <div class="fopts">${rowBtns(`progTree.${i}.subs`, j, t.subs.length)}</div></div>`).join('')}
    <div class="fopts" style="margin-top:10px"><button class="btn sm" data-act="l-add" data-list="progTree.${i}.subs">+ برنامج فرعي</button>${rowBtns('progTree', i, a.length)}</div></section>`).join('')}
  <button class="btn" data-act="l-add" data-list="progTree">+ محور جديد</button>`;
}
function cfgGeneral() {
  const d = S.draft;
  return `<section class="panel"><h2>بيانات المؤسسة</h2><div class="grid">
    <label class="fld"><span class="lab">اسم المؤسسة</span><input data-bind="org.name" value="${esc(d.org?.name)}"></label>
    <label class="fld"><span class="lab">الاسم بالإنجليزي</span><input data-bind="org.en" dir="ltr" value="${esc(d.org?.en)}"></label>
    <label class="fld"><span class="lab">الشعار المكتوب تحت اللوجو</span><input data-bind="org.tagline" value="${esc(d.org?.tagline)}"></label>
    <label class="fld"><span class="lab">بادئة كود الأسرة</span><input data-bind="codePrefix" dir="ltr" value="${esc(d.codePrefix)}"><small class="mute">الأكواد بتتولد تلقائياً بالترتيب، مثال: ${esc(d.codePrefix)}0001</small></label>
    <label class="fld"><span class="lab">أقصى مسافة مقبولة من القرية عند تسجيل الحضور (كم)</span><input data-bind="att.maxKm" inputmode="decimal" dir="ltr" value="${esc(d.att?.maxKm)}"><small class="mute">أي تسجيل أبعد من كده بيظهر عليه تنبيه.</small></label>
    <label class="pick" style="align-self:end"><input type="checkbox" data-bind="att.photoReq" ${d.att?.photoReq ? 'checked' : ''}><span>صورة المكان إجبارية عند تسجيل الحضور والانصراف</span></label>
    <label class="fld"><span class="lab">حد دخل الأسرة الفقيرة (جنيه شهرياً)</span><input data-bind="elig.incomeMax" inputmode="numeric" dir="ltr" value="${esc(d.elig?.incomeMax)}"><small class="mute">الأسرة اللي دخلها أقل من الرقم ده بتتحسب فقيرة في عينة القرية وفي ملف الأسرة.</small></label>
  </div></section>`;
}
function fieldRowsHtml(list, arr) {
  const fam = list === 'familyFields', vil = list === 'villageFields', crit = /\.fields$/.test(list);
  const types = TYPES.filter(([v]) => (v !== 'village' || fam) && (v !== 'sample' || crit));
  return arr.map((fd, i) => {
    const p = `${list}.${i}`, hasOpts = fd.t === 'select' || fd.t === 'multiselect';
    return `<div class="frow ${fd.off ? 'off' : ''}"><div class="fmain">
      <label class="fld"><span class="lab">اسم الحقل ${fd.sys ? '<span class="sys">أساسي</span>' : ''}</span><input data-bind="${p}.l" value="${esc(fd.l)}"></label>
      <label class="fld"><span class="lab">النوع</span><select data-bind="${p}.t" data-rerender ${fd.sys ? 'disabled' : ''}>${types.concat(types.some(x => x[0] === fd.t) ? [] : TYPES.filter(x => x[0] === fd.t)).map(([v, l]) => `<option value="${v}" ${v === fd.t ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      ${fam ? `<label class="fld"><span class="lab">القسم في ملف الأسرة</span><input data-bind="${p}.sec" list="secList" value="${esc(fd.sec || '')}"></label>` : ''}
      ${fd.t === 'sample' ? `<label class="fld"><span class="lab">عدد الأسر في العينة</span><input data-bind="${p}.rows" inputmode="numeric" dir="ltr" value="${esc(fd.rows || 10)}"></label>` : ''}
    </div>
    ${hasOpts ? `<label class="fld"><span class="lab">الاختيارات — كل اختيار في سطر</span><textarea rows="4" data-bind="${p}.opts" data-kind="lines">${esc((fd.opts || []).join('\n'))}</textarea></label>` : ''}
    <div class="fopts"><label class="pick"><input type="checkbox" data-bind="${p}.req" ${fd.req ? 'checked' : ''}><span>إجباري</span></label>
      ${fam || vil ? `<label class="pick"><input type="checkbox" data-bind="${p}.list" ${fd.list ? 'checked' : ''}><span>عمود في الجدول</span></label>` : ''}
      ${fam && (fd.t === 'select' || fd.t === 'village') ? `<label class="pick"><input type="checkbox" data-bind="${p}.filter" ${fd.filter ? 'checked' : ''}><span>فلتر في البحث</span></label>` : ''}
      ${fd.sys ? '' : `<label class="pick"><input type="checkbox" data-bind="${p}.off" data-rerender ${fd.off ? 'checked' : ''}><span>إخفاء</span></label>`}
      ${rowBtns(list, i, arr.length, !fd.sys)}</div></div>`;
  }).join('');
}
function cfgFields(list) {
  const arr = S.draft[list], fam = list === 'familyFields';
  const ent = {familyFields: 'ملف الأسرة', childFields: 'بيانات كل ابن / ابنة', programFields: 'البرنامج', villageFields: 'بيانات القرية الأساسية'}[list];
  return `<p class="sub" style="margin:0 0 14px">حقول ${ent}: غيّر الاسم أو النوع أو الاختيارات، رتّب الحقول، أو أضف حقول جديدة. الحقول المعلّمة «أساسي» يعتمد عليها النظام فمش بتتحذف.${list === 'villageFields' ? ' أسئلة التقييم نفسها في تبويب «معايير اختيار القرى».' : ''}</p>
  ${fam ? `<datalist id="secList">${[...new Set(arr.map(x => x.sec).filter(Boolean))].map(s => `<option value="${esc(s)}">`).join('')}</datalist>` : ''}
  ${fieldRowsHtml(list, arr)}
  <button class="btn" data-act="l-add" data-list="${list}">+ إضافة حقل</button>`;
}
function cfgStages(list) {
  const a = S.draft[list], fam = list === 'stages';
  return `<p class="sub" style="margin:0 0 14px">${fam ? 'المراحل اللي بتمر بيها الأسرة. أول مرحلة هي اللي بتبدأ بيها أي أسرة جديدة. حدد شروط كل مرحلة: اكتمال مرفقات دراسة الحالة، اعتماد قرية الأسرة، والسماح بالربط بالبرامج.' : 'المراحل اللي بتمر بيها القرية. أول مرحلة هي اللي بتبدأ بيها أي قرية جديدة. «مرحلة اعتماد» معناها إن أسر القرية تقدر تتقبل، والنقل ليها من غير توصية «جاهزة للقرار» محتاج سبب مكتوب.'}</p>
  ${a.map((s, i) => `<div class="frow"><div class="fmain">
    <label class="fld"><span class="lab">اسم المرحلة</span><input data-bind="${list}.${i}.n" value="${esc(s.n)}"></label>
    <label class="fld"><span class="lab">اللون</span><input type="color" data-bind="${list}.${i}.c" value="${col(s.c)}"></label></div>
    <div class="fopts">${fam ? `<label class="pick"><input type="checkbox" data-bind="stages.${i}.reqStudy" ${s.reqStudy ? 'checked' : ''}><span>تتطلب اكتمال المرفقات الإجبارية</span></label>
      <label class="pick"><input type="checkbox" data-bind="stages.${i}.reqVillage" ${s.reqVillage ? 'checked' : ''}><span>تتطلب أن تكون قرية الأسرة معتمدة</span></label>
      <label class="pick"><input type="checkbox" data-bind="stages.${i}.enroll" ${s.enroll ? 'checked' : ''}><span>تسمح بالربط بالبرامج</span></label>
      <label class="pick"><input type="checkbox" data-bind="stages.${i}.lock" ${s.lock ? 'checked' : ''}><span>قفل تعديل بيانات الأسرة (لمدير النظام بس)</span></label>`
      : `<label class="pick"><input type="checkbox" data-bind="${list}.${i}.approve" ${s.approve ? 'checked' : ''}><span>مرحلة اعتماد</span></label>`}
      ${i === 0 ? '<span class="sys">مرحلة البداية</span>' : ''}${rowBtns(list, i, a.length)}</div></div>`).join('')}
  <button class="btn" data-act="l-add" data-list="${list}">+ إضافة مرحلة</button>`;
}
const RT = [['opt', 'لو الاختيار كان'], ['range', 'لو الرقم خارج نطاق'], ['min', 'لو الرقم أقل من'], ['max', 'لو الرقم أكبر من'], ['ratio', 'نسبة حقل إلى حقل']];
const LV = [['fail', 'توقف / استبعاد'], ['warn', 'تنبيه'], ['plus', 'مؤشر أولوية'], ['info', 'معلومة للعرض']];
function ruleRow(i, j, c, r) {
  const p = `villageCriteria.${i}.rules.${j}`, fd = c.fields.find(f => f.k === r.f);
  const fopt = sel => c.fields.map(f => `<option value="${esc(f.k)}" ${f.k === sel ? 'selected' : ''}>${esc(f.l)}</option>`).join('');
  const sel = (key, list, val, rr) => `<select data-bind="${p}.${key}" ${rr ? 'data-rerender' : ''}>${list.map(([v, l]) => `<option value="${v}" ${v === val ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const numIn = (key, lab) => `<label class="fld"><span class="lab">${lab}</span><input data-bind="${p}.${key}" inputmode="decimal" dir="ltr" value="${esc(r[key] ?? '')}"></label>`;
  const optsList = fd && (fd.t === 'select' || fd.t === 'multiselect') ? fd.opts || [] : null;
  return `<div class="frow rule"><div class="fmain">
    <label class="fld"><span class="lab">الحقل</span><select data-bind="${p}.f" data-rerender>${fopt(r.f)}</select></label>
    <label class="fld"><span class="lab">الشرط</span>${sel('t', RT, r.t, true)}</label>
    ${r.t === 'range' || r.t === 'min' ? numIn('min', fd?.t === 'sample' ? 'أقل عدد أسر فقيرة' : 'من') : ''}${r.t === 'range' || r.t === 'max' ? numIn('max', 'إلى') : ''}
    ${r.t === 'ratio' ? `<label class="fld"><span class="lab">مقسوم على</span><select data-bind="${p}.of">${fopt(r.of)}</select></label>${numIn('min', 'أقل نسبة مقبولة ٪ (اختياري)')}` : ''}
    <label class="fld"><span class="lab">النتيجة</span>${sel('lvl', LV, r.lvl)}</label></div>
    ${r.t === 'opt' ? (optsList ? `<div class="fld"><span class="lab">الاختيارات اللي بتشغّل القاعدة</span><div class="chips">${optsList.map(o => `<label class="pick"><input type="checkbox" data-bind-arr="${p}.vals" value="${esc(o)}" ${(r.vals || []).includes(o) ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div></div>` : `<label class="fld"><span class="lab">القيم اللي بتشغّل القاعدة — كل قيمة في سطر</span><textarea rows="2" data-bind="${p}.vals" data-kind="lines">${esc((r.vals || []).join('\n'))}</textarea></label>`) : ''}
    <label class="fld"><span class="lab">الرسالة اللي بتظهر</span><input data-bind="${p}.msg" value="${esc(r.msg || '')}"></label>
    <div class="fopts">${rowBtns(`villageCriteria.${i}.rules`, j, c.rules.length)}</div></div>`;
}
function cfgCriteria() {
  const d = S.draft, a = d.villageCriteria;
  return `<p class="sub" style="margin:0 0 14px">معايير الزيارة الاستكشافية للقرى. لكل معيار: الهدف، إزاي الفريق يسأل أو يقيس، الحقول اللي بتتسجل، وقواعد التقييم الآلي اللي بتطلع التوصية. نفس المحتوى ده بيظهر في «دليل الزيارة».</p>
  <section class="panel" style="margin-bottom:14px"><h2>مبادئ الدليل</h2><label class="fld"><span class="lab">كل مبدأ في سطر — بيظهر أعلى دليل الزيارة</span><textarea data-bind="guideNotes" data-kind="lines" rows="3">${esc((d.guideNotes || []).join('\n'))}</textarea></label>
    <p class="mute" style="margin:8px 0 0;font-size:14px">حد دخل الأسرة الفقيرة (${esc(d.elig?.incomeMax)} جنيه) بيتعدل من تبويب «عام».</p></section>
  ${a.map((c, i) => `<details class="crit-ed" data-cid="${esc(c.id)}" ${S.ui.critOpen.has(c.id) ? 'open' : ''}><summary><span class="no">${i + 1}</span><b>${esc(c.n)}</b><span class="mute">${(c.fields || []).length} حقول · ${(c.rules || []).length} قواعد${c.later ? ' · بعد الزيارة الأولى' : ''}</span></summary>
    <div class="crit-in"><div class="grid">
      <label class="fld"><span class="lab">اسم المعيار</span><input data-bind="villageCriteria.${i}.n" value="${esc(c.n)}"></label>
      <label class="fld"><span class="lab">الهدف / الحد المطلوب</span><input data-bind="villageCriteria.${i}.sub" value="${esc(c.sub || '')}"></label>
      <label class="fld w"><span class="lab">إزاي الفريق يسأل أو يقيس</span><textarea rows="3" data-bind="villageCriteria.${i}.how">${esc(c.how || '')}</textarea></label>
      <label class="fld w"><span class="lab">ملاحظة / قاعدة القرار</span><textarea rows="2" data-bind="villageCriteria.${i}.note">${esc(c.note || '')}</textarea></label></div>
      <label class="pick" style="justify-self:start"><input type="checkbox" data-bind="villageCriteria.${i}.later" ${c.later ? 'checked' : ''}><span>بيتسجل بعد الزيارة الأولى (مرحلة التحقق والقافلة)</span></label>
      <h4>الحقول اللي بيملاها الفريق</h4>
      ${fieldRowsHtml(`villageCriteria.${i}.fields`, c.fields || [])}
      <button class="btn sm" style="justify-self:start" data-act="l-add" data-list="villageCriteria.${i}.fields">+ إضافة حقل</button>
      <h4>قواعد التقييم الآلي</h4>
      ${(c.rules || []).map((r, j) => ruleRow(i, j, c, r)).join('') || '<p class="mute" style="margin:0">مفيش قواعد — المعيار بيتسجل للمعلومة بس.</p>'}
      ${(c.fields || []).length ? `<button class="btn sm" style="justify-self:start" data-act="l-add" data-list="villageCriteria.${i}.rules">+ إضافة قاعدة</button>` : ''}
      <div class="fopts">${rowBtns('villageCriteria', i, a.length)}</div></div></details>`).join('')}
  <button class="btn" data-act="l-add" data-list="villageCriteria">+ إضافة معيار</button>`;
}
function cfgItems() {
  const a = S.draft.studyItems;
  return `<p class="sub" style="margin:0 0 14px">البنود اللي لازم يتعمل لها إرفاق في دراسة حالة كل أسرة (حالياً ${a.length} بنود). البند الإجباري لازم يكون عليه مرفق قبل نقل الأسرة لمرحلة «تتطلب اكتمال المرفقات».</p>
  ${a.map((it, i) => `<div class="frow"><div class="fmain">
    <label class="fld"><span class="lab">بند ${i + 1}</span><input data-bind="studyItems.${i}.n" value="${esc(it.n)}"></label>
    <label class="fld"><span class="lab">توضيح (اختياري)</span><input data-bind="studyItems.${i}.d" value="${esc(it.d || '')}"></label></div>
    <div class="fopts"><label class="pick"><input type="checkbox" data-bind="studyItems.${i}.req" ${it.req ? 'checked' : ''}><span>إجباري</span></label>${rowBtns('studyItems', i, a.length)}</div></div>`).join('')}
  <button class="btn" data-act="l-add" data-list="studyItems">+ إضافة بند</button>`;
}
function cfgStatuses() {
  const a = S.draft.enrollStatuses;
  return `<p class="sub" style="margin:0 0 14px">حالة الأسرة داخل البرنامج بعد ربطها بيه.</p>
  ${a.map((s, i) => `<div class="frow"><div class="fopts"><input data-bind="enrollStatuses.${i}" value="${esc(s)}" style="flex:1 1 220px;width:auto" aria-label="حالة ${i + 1}">${rowBtns('enrollStatuses', i, a.length)}</div></div>`).join('')}
  <button class="btn" data-act="l-add" data-list="enrollStatuses">+ إضافة حالة</button>`;
}
function cfgRoles() {
  const a = S.draft.roles, used = id => [...S.members.values()].filter(m => m.role === id).length;
  return `<p class="sub" style="margin:0 0 14px">كل دور عبارة عن مجموعة صلاحيات. بعد كده تحدد دور كل مستخدم من تبويب «المستخدمين». مالك النظام عنده كل الصلاحيات دايماً.</p>
  <div class="roles">${a.map((r, i) => `<section class="panel role"><label class="fld"><span class="lab">اسم الدور</span><input data-bind="roles.${i}.n" value="${esc(r.n)}"></label>
    <div>${PERMS.map(([k, l]) => `<label class="perm"><input type="checkbox" data-bind="roles.${i}.p.${k}" ${r.p?.[k] ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>
    <div class="fopts"><span class="mute" style="font-size:14px">${used(r.id)} مستخدم</span><span class="sp"></span><button class="btn sm danger" data-act="l-del" data-list="roles" data-i="${i}">حذف الدور</button></div></section>`).join('')}</div>
  <button class="btn" data-act="l-add" data-list="roles">+ إضافة دور</button>`;
}
const roleOpts = sel => C().roles.map(r => `<option value="${esc(r.id)}" ${r.id === sel ? 'selected' : ''}>${esc(r.n)}</option>`).join('');
function cfgUsers() {
  const ms = [...S.members.entries()], reqs = [...S.reqs.entries()].filter(([id]) => !S.members.has(id));
  return `<section class="panel" style="margin-bottom:16px"><h2>إضافة مستخدم</h2>
    <p class="mute" style="margin:0 0 10px;font-size:14px">ابحث باسم أو إيميل زميل في المؤسسة، اختار دوره واضغط إضافة. لازم كمان يكون الرابط متشارك معاه بصلاحية Contributor عشان يقدر يحفظ.</p>
    <input type="search" id="userQ" placeholder="ابحث بالاسم أو الإيميل" autocomplete="off"><div id="userHits" style="margin-top:8px"></div></section>
  ${reqs.length ? `<section class="panel" style="margin-bottom:16px"><h2>طلبات انضمام (${reqs.length})</h2>${reqs.map(([id, r]) => `<div class="hit"><span></span><div><b>${who(id)}</b><small class="mute">${esc(fmtTime(r.at))}</small></div><select data-req-role="${esc(id)}" aria-label="الدور">${roleOpts(C().roles[1]?.id || '')}</select><span class="acts"><button class="btn sm pri" data-act="req-ok" data-id="${esc(id)}">قبول</button><button class="btn sm ghost" data-act="req-no" data-id="${esc(id)}">رفض</button></span></div>`).join('')}</section>` : ''}
  <section class="panel"><h2>مستخدمي النظام (${ms.length})</h2>
    <p class="mute" style="margin:0 0 6px;font-size:14px">مالك النظام عنده كل الصلاحيات ومش محتاج يتضاف هنا. «المدير المباشر» هو اللي بيعتمد طلبات العُهد وتسوياتها للموظف.</p>
    ${ms.length ? ms.map(([id, m]) => `<div class="mem"><div><b>${who(id)}</b><small class="mute" data-uid="${esc(id)}" data-email></small><small class="mute">${m.govs?.length ? 'النطاق: ' + esc(m.govs.join('، ')) : 'كل المحافظات'}</small></div>
      <select data-mem-role="${esc(id)}" aria-label="الدور">${roleOpts(m.role)}</select>
      <select data-mem-mgr="${esc(id)}" aria-label="المدير المباشر"><option value="">بدون مدير مباشر</option>${allUsers().filter(x => x !== id).map(x => `<option value="${esc(x)}" ${m.mgr === x ? 'selected' : ''}>المدير: ${esc(uName(x))}</option>`).join('')}</select>
      <button class="btn sm" data-act="mem-govs" data-id="${esc(id)}">نطاق المحافظات</button>
      <label class="pick"><input type="checkbox" data-mem-active="${esc(id)}" ${m.active !== false ? 'checked' : ''}><span>مفعّل</span></label>
      ${canViewAs() && !S.va ? `<button class="btn sm" data-act="va-as" data-id="${esc(id)}">عرض كـ</button>` : ''}<button class="btn sm danger" data-act="mem-del" data-id="${esc(id)}">إزالة</button></div>`).join('') : '<p class="mute">لم تتم إضافة مستخدمين بعد.</p>'}</section>`;
}
function setPath(o, path, v) { const ks = path.split('.'); let c = o; for (let i = 0; i < ks.length - 1; i++) { if (c[ks[i]] == null || typeof c[ks[i]] !== 'object') c[ks[i]] = {}; c = c[ks[i]]; } c[ks.at(-1)] = v; }
const bindVal = t => t.type === 'checkbox' ? t.checked : t.dataset.kind === 'lines' ? t.value.split('\n').map(s => s.trim()).filter(Boolean) : t.value;
function markDirty() { S.dirty = true; $('#saveBar')?.classList.add('on'); }
async function doSearch(q) {
  const box = $('#userHits'); if (!box) return;
  if (!S.user) { box.innerHTML = '<p class="mute">البحث غير متاح.</p>'; return; }
  const hits = await S.user.search(q); const b = $('#userHits'); if (!b) return;
  b.innerHTML = hits.length ? hits.map(h => `<div class="hit"><img src="${esc(h.avatarUrl)}" alt=""><div><b>${esc(h.name)}</b>${h.email ? `<small class="mute">${esc(h.email)}</small>` : ''}</div>${S.members.has(h.id) ? '<span class="chip">مضاف بالفعل</span><span></span>' : `<select data-hit-role="${esc(h.id)}" aria-label="الدور">${roleOpts(C().roles[1]?.id || '')}</select><button class="btn sm pri" data-act="mem-add" data-id="${esc(h.id)}">إضافة</button>`}</div>`).join('') : `<p class="mute">${q ? 'لا توجد نتائج' : 'اكتب اسم أو إيميل للبحث'}</p>`;
}

/* ---------- forms ---------- */
function openFamForm(id, preset) {
  const cfg = C(), d = id ? S.fams.get(id) : null, vals = d?.f || preset || {};
  openModal(`<form id="famForm" novalidate>${mh(id ? 'تعديل بيانات الأسرة' : 'تسجيل أسرة جديدة')}
    ${groupBySec(cfg.familyFields.filter(x => !x.off)).map(([sec, fds]) => `<fieldset class="grp"><legend>${esc(sec)}</legend><div class="grid">${fds.map(fd => fieldInput(fd, vals[fd.k], 'f_' + fd.k)).join('')}</div></fieldset>`).join('')}
    ${id ? '' : `<p class="mute" style="font-size:14px;margin:0">الأسرة هتبدأ في مرحلة «${esc(cfg.stages[0]?.n || '')}»، وبعد الحفظ تقدر تضيف الأبناء ومرفقات دراسة الحالة.</p>`}
    <p class="formerr" id="formErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">${id ? 'حفظ التعديلات' : 'حفظ الأسرة'}</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`, true);
  $('#famForm').onsubmit = async e => {
    e.preventDefault(); const form = e.target, btn = $('[type=submit]', form);
    const {out, ok} = collect(form, cfg.familyFields, 'f_'); if (!ok) return;
    const dup = findDup(cfg.familyFields.filter(x => x.t === 'nid').map(x => out[x.k]), id || '__new', undefined);
    if (dup) { $('#formErr').textContent = `الرقم القومي ${dup.v} مسجّل بالفعل في ملف ${dup.code}${dup.name ? ' (' + dup.name + ')' : ''}.`; return; }
    btn.disabled = true; btn.textContent = 'جاري الحفظ…';
    try {
      if (id) { await famUpdate(id, {f: out}, 'تعديل بيانات الأسرة'); closeModal(); toast('تم حفظ التعديلات'); }
      else {
        const n = await nextCode(), fid = uid('f'), now = Date.now();
        await enqueue('families/' + fid, () => S.db.doc('families/' + fid).set({code: (cfg.codePrefix || '') + String(n).padStart(4, '0'), prj: curPrj(), f: out, kids: [], stage: cfg.stages[0]?.id || '', stageAt: now, stageBy: S.uid, study: {}, enr: {}, log: [{t: now, u: S.uid, a: 'تم إنشاء ملف الأسرة'}], by: S.uid, at: now, up: now}));
        closeModal(); S.ui.famTab = 'kids'; S.ui.keepTab = true; S.ui.famFor = ''; location.hash = 'fam-' + fid;
        toast('تم حفظ الأسرة — أضف الأبناء ومرفقات دراسة الحالة');
      }
    } catch (err) { $('#formErr').textContent = errMsg(err); btn.disabled = false; btn.textContent = id ? 'حفظ التعديلات' : 'حفظ الأسرة'; }
  };
}
function openKidForm(fid, kidId) {
  const cfg = C(), d = S.fams.get(fid), kid = kidId ? (d.kids || []).find(k => k.id === kidId) || {} : {};
  const fields = cfg.childFields.filter(x => !x.off);
  openModal(`<form id="kidForm" novalidate>${mh(kidId ? 'تعديل بيانات ابن / ابنة' : 'إضافة ابن / ابنة')}
    <div class="grid">${fields.map(fd => fieldInput(fd, kid[fd.k], 'k_' + fd.k)).join('')}</div><p class="formerr" id="formErr"></p>
    <footer class="mf"><button class="btn pri" type="submit" name="go" value="close">حفظ</button>${kidId ? '' : '<button class="btn" type="submit" name="go" value="again">حفظ وإضافة آخر</button>'}<button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`);
  const form = $('#kidForm');
  form.onsubmit = async e => {
    e.preventDefault(); const again = e.submitter?.value === 'again';
    const {out, ok} = collect(form, cfg.childFields, 'k_'); if (!ok) return;
    if (out.age === '' && out.nid) { const p = parseNid(out.nid); if (p.ok) out.age = p.age; }
    const kId = kidId || uid('k');
    const dup = findDup(cfg.childFields.filter(x => x.t === 'nid').map(x => out[x.k]), fid, kId);
    if (dup) { $('#formErr').textContent = `الرقم القومي ${dup.v} مسجّل بالفعل في ملف ${dup.code}${dup.name ? ' (' + dup.name + ')' : ''}.`; return; }
    $$('[type=submit]', form).forEach(b => b.disabled = true);
    try {
      await famUpdate(fid, cur => { const kids = [...(cur.kids || [])], i = kids.findIndex(k => k.id === kId), rec = {...out, id: kId}; if (i >= 0) kids[i] = rec; else kids.push(rec); return {kids}; }, kidId ? `تعديل بيانات «${out.name}»` : `إضافة «${out.name}» إلى الأبناء`);
      toast(kidId ? 'تم حفظ التعديل' : `تمت إضافة «${out.name}»`);
      if (again) openKidForm(fid); else closeModal();
    } catch (err) { $('#formErr').textContent = errMsg(err); $$('[type=submit]', form).forEach(b => b.disabled = false); }
  };
}
function openStageChange(fid, sid) {
  const d = S.fams.get(fid); if (!d) return;
  const to = stageOf(sid), from = stageOf(d.stage), ss = studyStat(d);
  if (to.reqStudy && ss.missing.length) {
    openModal(`${mh(`لا يمكن النقل إلى «${esc(to.n)}» حالياً`)}<p>المرحلة دي تتطلب اكتمال مرفقات البنود الإجبارية. البنود الناقصة (${ss.missing.length}):</p><ol class="miss">${ss.missing.map(i => `<li>${esc(i.n)}</li>`).join('')}</ol><footer class="mf"><button class="btn pri" data-act="go-study">فتح دراسة الحالة</button><button class="btn ghost" data-act="modal-close">إغلاق</button></footer>`);
    return;
  }
  if (to.reqVillage && !vilApproved(d.f?.vid)) {
    const v = d.f?.vid ? S.vils.get(d.f.vid) : null;
    openModal(`${mh(`لا يمكن النقل إلى «${esc(to.n)}» حالياً`)}<p>${v ? `قرية الأسرة «${esc(v.f?.name || '')}» لسه مش معتمدة (${esc(vilStageOf(v.stage).n)}). المرحلة دي تتطلب أن تكون القرية معتمدة من المؤسسة.` : 'المرحلة دي تتطلب ربط الأسرة بقرية معتمدة من سجل القرى. حدد القرية من «تعديل البيانات».'}</p><footer class="mf">${v && can('vil_view') ? `<a class="btn pri" href="#vil-${esc(d.f.vid)}">فتح صفحة القرية</a>` : (!v && can('fam_edit') ? '<button class="btn pri" data-act="edit-fam">تحديد القرية</button>' : '')}<button class="btn ghost" data-act="modal-close">إغلاق</button></footer>`);
    return;
  }
  const inc = numOf(d.f?.income), incWarn = (to.enroll || to.reqVillage || to.reqStudy) && inc != null && inc >= incMax();
  const hasEn = enrolls(d).length && !to.enroll;
  openModal(`<form id="stForm">${mh(`نقل الأسرة إلى «${esc(to.n)}»`)}<p>${stageChip(from)} ← ${stageChip(to)}</p>
    ${incWarn ? `<p class="note">تنبيه: دخل الأسرة المسجل (${num(inc)} جنيه) أعلى من حد الأهلية (${num(incMax())} جنيه).</p>` : ''}
    ${hasEn ? '<p class="note">الأسرة مرتبطة ببرامج حالياً، والربط هيفضل زي ما هو — تقدر تلغيه من تبويب البرامج.</p>' : ''}
    <label class="fld"><span class="lab">سبب القرار / ملاحظة (اختياري)</span><textarea name="note" rows="3"></textarea></label>
    <footer class="mf"><button class="btn pri" type="submit">تأكيد النقل</button><button class="btn ghost" type="button" data-act="modal-close">إلغاء</button></footer></form>`);
  $('#stForm').onsubmit = async e => {
    e.preventDefault(); const note = fv(e.target, 'note').trim(); $('[type=submit]', e.target).disabled = true;
    try { await famUpdate(fid, {stage: sid, stageAt: Date.now(), stageBy: S.uid}, `نقل المرحلة من «${from.n}» إلى «${to.n}»${note ? ' — ' + note : ''}`); closeModal(); toast(`تم نقل الأسرة إلى «${to.n}»`); }
    catch (err) { toast(errMsg(err), 'bad'); $('[type=submit]', e.target).disabled = false; }
  };
}
function enrollFields() {
  return `<label class="fld"><span class="lab">حالة الربط</span><select name="s">${C().enrollStatuses.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}</select></label>
    <label class="fld"><span class="lab">تاريخ الربط</span><input type="date" name="d" value="${today()}"></label>
    <label class="fld w"><span class="lab">ملاحظات (اختياري)</span><textarea name="n" rows="2"></textarea></label>`;
}
function openEnrollFam(fid) {
  const d = S.fams.get(fid), have = new Set(enrolls(d).map(e => e.pid)), ps = progList().filter(p => !have.has(p.id));
  if (!ps.length) { toast(S.progs.size ? 'الأسرة مرتبطة بكل البرامج المتاحة' : 'مفيش برامج — أضف برنامج من صفحة برامج المشروعات', 'bad'); return; }
  openModal(`<form id="enF">${mh(`ربط «${esc(d.f?.name || '')}» ببرنامج`)}<div class="grid">
    <label class="fld w"><span class="lab">البرنامج</span><select name="pid">${ps.map(p => { const n = progCount(p.id), cap = +p.f?.capacity || 0; return `<option value="${esc(p.id)}">${esc(p.f?.name || 'برنامج')} — ${n}${cap ? '/' + cap : ''} أسرة${p.f?.status && p.f.status !== 'نشط' ? ' (' + esc(p.f.status) + ')' : ''}</option>`; }).join('')}</select></label>
    ${enrollFields()}</div><p class="formerr" id="enErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">حفظ الربط</button><button class="btn ghost" type="button" data-act="modal-close">إلغاء</button></footer></form>`);
  let warned = false;
  $('#enF').onsubmit = async e => {
    e.preventDefault(); const fm = e.target, pid = fv(fm, 'pid'), p = S.progs.get(pid), cap = +p?.f?.capacity || 0;
    if (!warned && cap && progCount(pid) >= cap) { warned = true; $('#enErr').textContent = `البرنامج وصل للعدد المستهدف (${cap} أسرة). اضغط «حفظ الربط» مرة تانية لو عايز تكمل.`; return; }
    $('[type=submit]', fm).disabled = true;
    const rec = {s: fv(fm, 's'), d: fv(fm, 'd'), n: fv(fm, 'n').trim(), by: S.uid, at: Date.now()};
    try { await famUpdate(fid, {enr: {[pid]: rec}}, `ربط ببرنامج «${progName(pid)}» — ${rec.s}`); closeModal(); toast('تم الربط بالبرنامج'); }
    catch (err) { $('#enErr').textContent = errMsg(err); $('[type=submit]', fm).disabled = false; }
  };
}
function peEligible() { const pid = S.pe.pid, allow = new Set(C().stages.filter(s => s.enroll).map(s => s.id)); return famList().filter(f => allow.has(f.stage) && !f.enr?.[pid]); }
function peListHtml() {
  const q = digits($('#peQ')?.value || '').trim().toLowerCase();
  let rows = peEligible(); if (q) rows = rows.filter(f => digits([f.code, f.f?.name, f.f?.nid, f.f?.gov].join(' ')).toLowerCase().includes(q));
  if (!rows.length) return '<p class="mute" style="padding:14px;margin:0">مفيش أسر مؤهلة للربط بالبرنامج ده.</p>';
  return rows.slice(0, 300).map(f => `<label class="perow"><input type="checkbox" name="fam" value="${esc(f.id)}" ${S.pe.sel.has(f.id) ? 'checked' : ''}><span class="code">${esc(f.code)}</span><span>${esc(f.f?.name || '')}</span><span class="mute">${esc(f.f?.gov || '')}</span></label>`).join('');
}
function openProgEnroll(pid) {
  S.pe = {pid, sel: new Set()};
  const allowed = C().stages.filter(s => s.enroll).map(s => `«${esc(s.n)}»`).join(' و');
  openModal(`<form id="peF">${mh(`ربط أسر ببرنامج «${esc(progName(pid))}»`)}
    <p class="mute" style="margin:0 0 10px;font-size:14px">بتظهر هنا الأسر في مرحلة ${allowed || '(مفيش مرحلة تسمح بالربط — عدّلها من الإعدادات)'} وغير المرتبطة بالبرنامج.</p>
    <input type="search" id="peQ" placeholder="بحث بالاسم أو الكود أو الرقم القومي أو المحافظة" autocomplete="off">
    <div class="pelist" id="peList">${peListHtml()}</div><div class="grid">${enrollFields()}</div><p class="formerr" id="peErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">ربط الأسر المختارة</button><button class="btn ghost" type="button" data-act="modal-close">إلغاء</button></footer></form>`, true);
  $('#peF').onsubmit = async e => {
    e.preventDefault(); const fm = e.target, ids = [...S.pe.sel];
    if (!ids.length) { $('#peErr').textContent = 'اختار أسرة واحدة على الأقل'; return; }
    $('[type=submit]', fm).disabled = true;
    const rec = {s: fv(fm, 's'), d: fv(fm, 'd'), n: fv(fm, 'n').trim(), by: S.uid, at: Date.now()};
    const res = await Promise.allSettled(ids.map(fid => famUpdate(fid, {enr: {[pid]: rec}}, `ربط ببرنامج «${progName(pid)}» — ${rec.s}`)));
    const bad = res.filter(r => r.status === 'rejected');
    if (bad.length) { $('#peErr').textContent = errMsg(bad[0].reason); $('[type=submit]', fm).disabled = false; }
    else { closeModal(); toast(`تم ربط ${ids.length} أسرة بالبرنامج`); }
  };
}
function openProgForm(pid, preset) {
  const cfg = C(), d = pid ? S.progs.get(pid) : null, vals = d?.f || {status: 'نشط', ...(curPrj() === BASE_PRJ ? {govs: ['أسوان']} : {}), ...(preset?.name ? {name: preset.name} : {})};
  const curCat = d ? progCat({id: pid, ...d}) : (preset?.cat || '');
  const catSel = `<label class="fld"><span class="lab">التصنيف (المحور والبرنامج الفرعي)</span><select name="p__cat"><option value="">— غير مصنّف —</option>${C().progTree.map(t => `<optgroup label="${esc(t.n)}">${(t.subs || []).map(s => `<option value="${esc(s.id)}" ${s.id === curCat ? 'selected' : ''}>${esc(s.n)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
  openModal(`<form id="pgF" novalidate>${mh(pid ? 'تعديل البرنامج' : 'برنامج جديد')}<div class="grid">${catSel}${audSel(d ? {id: pid, ...d} : {cat: preset?.cat || ''})}${cfg.programFields.filter(x => !x.off).map(fd => fd.k === 'kind' ? kindFld(fd, vals.kind, curCat) : fieldInput(fd, vals[fd.k], 'p_' + fd.k)).join('')}</div>
    <p class="formerr" id="pgErr"></p><footer class="mf"><button class="btn pri" type="submit">حفظ البرنامج</button><button class="btn ghost" type="button" data-act="modal-close">إلغاء</button></footer></form>`, true);
  $('#pgF').onsubmit = async e => {
    e.preventDefault(); const fm = e.target, {out, ok} = collect(fm, cfg.programFields, 'p_'); if (!ok) return; const cat = fv(fm, 'p__cat'), aud = fv(fm, 'p__aud'), aMin = numOf(fv(fm, 'p__amin')), aMax = numOf(fv(fm, 'p__amax'));
    $('[type=submit]', fm).disabled = true;
    try {
      if (pid) await enqueue('programs/' + pid, () => S.db.doc('programs/' + pid).update({f: out, cat, aud, aMin, aMax, up: Date.now()}));
      else { const id = uid('p'); await enqueue('programs/' + id, () => S.db.doc('programs/' + id).set({prj: curPrj(), f: out, cat, aud, aMin, aMax, by: S.uid, at: Date.now(), up: Date.now()})); location.hash = 'prog-' + id; }
      closeModal(); toast('تم حفظ البرنامج');
    } catch (err) { $('#pgErr').textContent = errMsg(err); $('[type=submit]', fm).disabled = false; }
  };
}
async function uploadFiles(fid, itemId, files) {
  if (!files.length || !fid) return;
  if (!S.assets) { toast('رفع الملفات غير متاح لحسابك', 'bad'); return; }
  const it = C().studyItems.find(x => x.id === itemId), done = [];
  for (const file of files) {
    try {
      toast(`جاري رفع «${file.name}»…`);
      const p = await prepFile(file); let r;
      try { r = await S.assets.upload(p.blob, {type: p.type}); }
      catch (e) { if (e?.code === 'store_unavailable') { await sleep(900); r = await S.assets.upload(p.blob, {type: p.type}); } else throw e; }
      done.push({id: r.id, name: String(file.name).slice(0, 120), type: r.contentType, size: r.sizeBytes, at: Date.now(), u: S.uid});
    } catch (e) { toast(assetErr(e, file.name), 'bad'); await sleep(1500); }
  }
  if (!done.length) return;
  try { await famUpdate(fid, cur => ({study: {[itemId]: {files: [...(cur.study?.[itemId]?.files || []), ...done]}}}), `إرفاق ${done.length} ملف في بند «${it?.n || ''}»`); toast(`تم رفع ${done.length} ملف`); }
  catch (e) { toast(errMsg(e), 'bad'); }
}

/* ---------- live attendance capture: صورة + موقع ---------- */
const polAllows = f => { try { const p = document.permissionsPolicy || document.featurePolicy; return p && typeof p.allowsFeature === 'function' ? p.allowsFeature(f) : null; } catch { return null; } };
function capStop() { const s = S.cap?.stream; if (s) { try { s.getTracks().forEach(t => t.stop()); } catch {} } if (S.cap) S.cap.stream = null; }
const LOC_ERR = {nogeo: 'الجهاز أو المتصفح ده مش بيدعم تحديد الموقع.', policy: 'الصفحة مفتوحة جوه Claude، والمنصة مش سامحة للصفحة باستخدام خدمة الموقع في الجهاز، فمش هنقدر ناخد موقعك الحالي من هنا.', denied: 'تم رفض إذن الموقع. فعّل إذن الموقع للمتصفح أو للتطبيق من إعدادات الجهاز، وبعدين اضغط «إعادة المحاولة».', timeout: 'ما قدرناش نحدد موقعك في الوقت المحدد. اتأكد إن خدمة الموقع (GPS) شغالة، وجرّب في مكان مفتوح، وبعدين اضغط «إعادة المحاولة».', unavail: 'خدمة الموقع مش متاحة دلوقتي. اتأكد إن الـ GPS شغال، وبعدين اضغط «إعادة المحاولة».'};
const CAM_ERR = {nocam: 'الجهاز أو المتصفح ده مش بيدعم فتح الكاميرا من الصفحة.', policy: 'الصفحة مفتوحة جوه Claude، والمنصة مش سامحة للصفحة بفتح الكاميرا مباشرة.', denied: 'تم رفض إذن الكاميرا. فعّل إذن الكاميرا من إعدادات المتصفح أو الجهاز، وبعدين اضغط «إعادة المحاولة».', busy: 'الكاميرا مش متاحة دلوقتي — ممكن تكون مفتوحة في تطبيق تاني.'};
function capLocate() {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej({code: 'nogeo'});
    if (polAllows('geolocation') === false) return rej({code: 'policy'});
    try { navigator.geolocation.getCurrentPosition(p => res({lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy || 0), ts: p.timestamp || Date.now()}), e => rej({code: e && e.code === 1 ? 'denied' : e && e.code === 3 ? 'timeout' : 'unavail'}), {enableHighAccuracy: true, maximumAge: 0, timeout: 20000}); }
    catch { rej({code: 'unavail'}); }
  });
}
function siteCheck(loc, vid) {
  const v = vid ? S.vils.get(vid) : null, g = v ? parseGeo(v.f?.loc) : null, max = numOf(C().att?.maxKm);
  if (!loc || !g || !max) return {st: 'none'};
  const d = kmBetween(loc, g), a = (+loc.acc || 0) / 1000;
  return {st: d - a > max ? 'out' : d + a <= max ? 'ok' : 'imprecise', dist: Math.round(d * 100) / 100, max};
}
function capStatus(c) {
  const p = c.photo, reasons = [], livePhoto = !!p && (p.src === 'live' || p.src === 'camera');
  if (!p) reasons.push('بدون صورة');
  else if (p.src === 'gallery') reasons.push('صورة مرفوعة — تحتاج إلى مراجعة');
  if (!c.loc) reasons.push('بدون موقع حالي من الجهاز');
  return {live: livePhoto && !!c.loc, review: !(livePhoto && c.loc), reasons, sc: siteCheck(c.loc, c.vid)};
}
function capFlags(e) {
  const f = [];
  if (e.live) f.push(['ok', 'تم التقاط الصورة والموقع مباشرة']);
  if (e.photoSrc === 'gallery') f.push(['warn', 'صورة مرفوعة — تحتاج إلى مراجعة']);
  if (e.review) f.push(['bad', 'يحتاج إلى مراجعة']);
  if (e.lat == null) f.push(['bad', 'بدون موقع حالي من الجهاز']);
  if (e.site === 'out') f.push(['bad', `خارج النطاق المسموح (${(+e.dist).toFixed(1)} كم — المسموح ${e.maxKm} كم)`]);
  else if (e.site === 'imprecise') f.push(['warn', `دقة الموقع (± ${num(e.acc)} م) مش كافية للتأكد من التواجد في الموقع`]);
  else if (e.site === 'ok') f.push(['ok', `داخل نطاق موقع العمل (${(+e.dist).toFixed(1)} كم)`]);
  else f.push(['info', 'التحقق من موقع العمل: غير محدد']);
  if (e.exif && e.exif.lat != null) f.push(['info', `الموقع المسجّل في ملف الصورة: ${(+e.exif.lat).toFixed(5)}, ${(+e.exif.lng).toFixed(5)} (معلومة مساندة)`]);
  return f;
}
function openAtt(kind, presetVid) {
  if (!S.uid) { toast('تعذّر التعرف على حسابك', 'bad'); return; }
  capStop();
  const open = myOpen(), vid0 = presetVid || (kind === 'out' ? open?.in?.vid : '') || '';
  S.cap = {kind, vid: vid0, place: kind === 'out' && open && !open.in.vid ? open.in.place || '' : '', note: '', photo: null, loc: null, locErr: null, sid: uid('e'), up: null, stage: 'intro', err: null};
  openModal(`<form id="attF2" novalidate>${mh(kind === 'in' ? 'تسجيل الحضور الميداني' : 'تسجيل الانصراف')}<div id="capBody"></div></form>`, true);
  S.modalCancel = () => { capStop(); S.cap = null; };
  $('#attF2').onsubmit = e => e.preventDefault();
  capRender();
}
function capRender() {
  const c = S.cap, b = $('#capBody'); if (!c || !b) return;
  const isIn = c.kind === 'in', vs = vilList(), word = isIn ? 'الحضور' : 'الانصراف';
  const place = `<div class="grid" style="margin-bottom:10px"><label class="fld"><span class="lab">المكان</span><select data-cap="vid" aria-label="المكان"><option value="">— مكان آخر —</option>${vs.map(v => `<option value="${esc(v.id)}" ${v.id === c.vid ? 'selected' : ''}>${esc(v.f?.name || '')}${v.f?.gov ? ' — ' + esc(v.f.gov) : ''}</option>`).join('')}</select></label>${c.vid ? '' : `<label class="fld"><span class="lab">اسم المكان</span><input data-cap="place" value="${esc(c.place || '')}"></label>`}</div>`;
  const pickers = ``;
  let h = '';
  if (c.stage === 'intro') h = `<p class="note" style="margin:0 0 14px">علشان نثبت ${word}، التطبيق هيسجّل <b>موقعك الحالي من الجهاز</b> مع الصورة اللي هتلتقطها، ويحفظهم مع بعض في سجل واحد لـ ${word} ده. لما تضغط الزرار هيطلب منك المتصفح إذن <b>الكاميرا</b> وإذن <b>الموقع</b>.</p>${place}
    <div style="display:grid;gap:12px;justify-items:center;margin:18px 0 8px"><button type="button" class="btn pri big" data-act="cap-start">التقاط صورة وتسجيل ${word}</button></div>`;
  else if (c.stage === 'opening') h = `<p class="mute" style="text-align:center;margin:34px 0">جاري فتح الكاميرا… لو ظهر طلب إذن، اضغط «سماح».</p>`;
  else if (c.stage === 'camera') h = `<div style="display:grid;gap:12px;justify-items:center"><video id="capVid" autoplay playsinline muted style="width:100%;max-height:60vh;border-radius:12px;background:#000"></video><div class="acts"><button type="button" class="btn pri big" data-act="cap-shot">التقاط</button><button type="button" class="btn ghost" data-act="cap-back">رجوع</button></div></div>`;
  else if (c.stage === 'locating') h = `${c.photo ? `<img src="${c.photo.url}" alt="الصورة الملتقطة" style="display:block;margin:0 auto 12px;width:min(100%,220px);aspect-ratio:1;object-fit:cover;border-radius:12px">` : ''}<p class="mute" style="text-align:center">جاري تحديد موقعك الحالي بدقة عالية… ممكن ياخد لحد 20 ثانية.</p>`;
  else if (c.stage === 'error') h = `${place}<div class="rec rec-stop"><b>${esc(CAM_ERR[c.err] || CAM_ERR.busy)}</b><small>اضغط «إعادة المحاولة». الصورة لازم تتلقط مباشرة من الكاميرا جوه التطبيق، ولو الإذن مقفول افتحه من إعدادات الموبايل.</small></div><div class="acts" style="margin-top:12px"><button type="button" class="btn pri" data-act="cap-start">إعادة المحاولة</button>${pickers}</div>`;
  else {
    const st = capStatus(c), p = c.photo, l = c.loc, gl = p.src === 'gallery', sc = st.sc;
    const srcLab = {live: 'الكاميرا المباشرة', camera: 'كاميرا الموبايل', gallery: 'صورة مرفوعة من المعرض'}[p.src] || '';
    const rows = [['مصدر الصورة', esc(srcLab)], ['وقت التقاط الصورة', p.at ? esc(fmtTime(p.at)) + (gl ? ' <small class="mute">(حسب ملف الصورة)</small>' : '') : '<span class="mute">غير معروف</span>'],
      [gl ? 'موقع الموبايل وقت الرفع' : 'الموقع الحالي', l ? `<bdi class="mono">${l.lat.toFixed(6)}, ${l.lng.toFixed(6)}</bdi>` : '<span class="hit-fail">مش متسجل</span>'],
      ['دقة الموقع', l ? `± ${num(l.acc)} متر` : '—'], ['وقت قراءة الموقع', l ? esc(fmtTime(l.ts)) : '—'],
      ['الخريطة', l ? `<a href="${mapUrl(l)}" target="_blank" rel="noopener">عرض الموقع على خرائط Google</a>` : '—']];
    if (p.exif) rows.push(['الموقع المسجّل في ملف الصورة', `<bdi class="mono">${(+p.exif.lat).toFixed(6)}, ${(+p.exif.lng).toFixed(6)}</bdi> · <a href="${mapUrl(p.exif)}" target="_blank" rel="noopener">عرض على خرائط Google</a><small class="nidx">معلومة مساندة فقط، ومش بتُستخدم لإثبات الحضور.</small>`]);
    const site = sc.st === 'ok' ? ['ready', `داخل نطاق موقع العمل: ${sc.dist.toFixed(2)} كم (المسموح ${sc.max} كم)`] : sc.st === 'out' ? ['stop', `خارج النطاق المسموح: ${sc.dist.toFixed(2)} كم من موقع المكان (المسموح ${sc.max} كم)`] : sc.st === 'imprecise' ? ['pending', `دقة الموقع (± ${num(l.acc)} م) مش كافية للتأكد إنك في الموقع (${sc.dist.toFixed(2)} كم — المسموح ${sc.max} كم)`] : null;
    h = `${place}<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start"><img src="${p.url}" alt="الصورة الملتقطة" style="width:min(100%,220px);aspect-ratio:1;object-fit:cover;border-radius:12px;border:1px solid var(--line)"><dl style="flex:1 1 260px">${rows.map(([a, v]) => `<div><dt>${a}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
    ${c.locErr ? `<div class="rec rec-stop"><b>${esc(LOC_ERR[c.locErr] || LOC_ERR.unavail)}</b><div class="acts"><button type="button" class="btn" data-act="cap-loc">إعادة المحاولة</button></div></div>` : ''}
    ${gl && l ? '<p class="note" style="margin:12px 0 0">موقع الموبايل وقت الرفع ممكن يختلف عن المكان اللي اتصورت فيه الصورة.</p>' : ''}
    <div class="rec rec-${st.live ? 'ready' : 'pending'}"><b>${st.live ? 'تم التقاط الصورة والموقع مباشرة' : 'يحتاج إلى مراجعة'}</b>${st.reasons.length ? `<ul class="hits">${st.reasons.map(r => `<li class="hit-warn"><span>${esc(r)}</span></li>`).join('')}</ul>` : ''}</div>
    ${site ? `<div class="rec rec-${site[0]}"><b>${esc(site[1])}</b></div>` : `<p class="mute" style="font-size:14px;margin:12px 0 0">التحقق من موقع العمل: غير محدد — ${l ? 'المكان ده مالوش موقع مسجّل أو نطاق مسموح' : 'مفيش موقع حالي للمقارنة'}.</p>`}
    <label class="fld" style="margin-top:12px"><span class="lab">ملاحظة (اختياري)</span><textarea data-cap="note" rows="2">${esc(c.note || '')}</textarea></label>
    <p class="formerr" id="capErr"></p>
    <footer class="mf"><button type="button" class="btn pri" data-act="cap-save">تأكيد وتسجيل ${word}</button>${gl ? '<label class="btn"><input type="file" accept="image/*" data-capfile="gallery" hidden>اختيار صورة تانية</label>' : '<button type="button" class="btn" data-act="cap-start">إعادة التقاط</button>'}<button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer>`;
  }
  b.innerHTML = h;
  if (c.stage === 'camera') { const v = $('#capVid'); if (v && c.stream) { v.srcObject = c.stream; try { v.play().catch(() => {}); } catch {} } }
}
async function capStart() {
  const c = S.cap; if (!c) return; capStop();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { c.stage = 'error'; c.err = 'nocam'; return capRender(); }
  if (polAllows('camera') === false) { c.stage = 'error'; c.err = 'policy'; return capRender(); }
  if (navigator.geolocation && polAllows('geolocation') !== false) { try { navigator.geolocation.getCurrentPosition(() => {}, () => {}, {maximumAge: 0, timeout: 20000}); } catch {} }
  c.stage = 'opening'; capRender();
  try {
    const s = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: 'environment'}}, audio: false});
    if (S.cap !== c) { s.getTracks().forEach(t => t.stop()); return; }
    c.stream = s; c.stage = 'camera'; capRender();
  } catch (e) {
    if (S.cap !== c) return;
    c.stage = 'error'; c.err = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? (polAllows('camera') === false ? 'policy' : 'denied') : e && e.name === 'NotFoundError' ? 'nocam' : 'busy'; capRender();
  }
}
function capSetPhoto(p) {
  const c = S.cap; if (!c) return;
  if (c.photo?.url) { try { URL.revokeObjectURL(c.photo.url); } catch {} }
  c.photo = {...p, url: URL.createObjectURL(p.blob)}; c.loc = null; c.locErr = null; c.up = null; c.sid = uid('e');
}
async function capShot() {
  const c = S.cap, v = $('#capVid'); if (!c || !v || !v.videoWidth) return;
  const k = Math.min(1, 1600 / Math.max(v.videoWidth, v.videoHeight)), cv = document.createElement('canvas');
  cv.width = Math.round(v.videoWidth * k); cv.height = Math.round(v.videoHeight * k); cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
  const at = Date.now(), blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.85)); capStop();
  if (!blob) { c.stage = 'error'; c.err = 'busy'; return capRender(); }
  capSetPhoto({blob, type: 'image/jpeg', name: `attendance-${at}.jpg`, src: 'live', at});
  capLoc();
}
async function capFile(file, how) {
  const c = S.cap; if (!c || !file) return;
  if (!/^image\//.test(file.type || '') && !/\.(jpe?g|png|heic|heif|webp)$/i.test(file.name || '')) { toast('اختار ملف صورة', 'bad'); return; }
  const fresh = how === 'camera' && file.lastModified && Math.abs(Date.now() - file.lastModified) < 3 * 60000;
  let ex = null; try { ex = await exifInfo(file); } catch {}
  if (S.cap !== c) return;
  capSetPhoto({blob: file, type: file.type || 'image/jpeg', name: String(file.name || 'صورة').slice(0, 120), src: fresh ? 'camera' : 'gallery', at: fresh ? file.lastModified : (ex && ex.taken) || null, exif: ex && ex.lat != null ? {lat: ex.lat, lng: ex.lng, taken: ex.taken || null} : null});
  capLoc();
}
async function capLoc() {
  const c = S.cap; if (!c || !c.photo) return;
  c.stage = 'locating'; capRender();
  try { const l = await capLocate(); if (S.cap !== c) return; c.loc = l; c.locErr = null; }
  catch (e) { if (S.cap !== c) return; c.loc = null; c.locErr = (e && e.code) || 'unavail'; }
  c.stage = 'review'; capRender();
}
async function capSave(btn) {
  const c = S.cap; if (!c || !c.photo) return; const err = $('#capErr'), word = c.kind === 'in' ? 'الحضور' : 'الانصراف';
  if (!c.vid && !String(c.place || '').trim()) { if (err) err.textContent = 'اختار القرية أو اكتب اسم المكان.'; return; }
  btn.disabled = true; btn.textContent = 'جاري الحفظ…';
  try {
    const st = capStatus(c), now = Date.now(), day = dayKey(now), id = `${S.uid}_${day}`;
    const rec = {v2: 1, sid: c.sid, k: c.kind, prj: curPrj(), t: now, cap: c.photo.at || null, vid: c.vid, place: c.vid ? '' : String(c.place || '').trim(),
      lat: c.loc ? c.loc.lat : null, lng: c.loc ? c.loc.lng : null, acc: c.loc ? c.loc.acc : null, locTs: c.loc ? c.loc.ts : null, src: c.loc ? 'gps' : '',
      photo: null, photoSrc: c.photo.src, exif: c.photo.exif || null, live: st.live, review: st.review, reasons: st.reasons,
      site: st.sc.st, dist: st.sc.dist ?? null, maxKm: st.sc.max ?? null, locErr: c.locErr || '', note: String(c.note || '').trim()};
    const type0 = c.photo.type || c.photo.blob.type || 'image/jpeg';
    let pb = c.photo.blob, pt = type0;
    try { const f = pb instanceof File ? pb : new File([pb], c.photo.name, {type: type0}); const pf = await prepFile(f); pb = pf.blob; pt = pf.type || type0; } catch {}
    await OE.outbox.submit({sid: c.sid, rec, blob: pb, type: pt, name: c.photo.name, docPath: 'attendance/' + id, base: {u: S.uid, day}, placeLabel: placeName(rec)});
    capStop(); S.modalCancel = null; S.cap = null; closeModal();
    toast(`اتحفظ ${word} على الموبايل ${hm(now)} — ${navigator.onLine ? 'جاري الإرسال' : 'هيتبعت أول ما النت يرجع'}${st.review ? ' — متعلّم «يحتاج إلى مراجعة»' : ''}`);
  } catch (x) {
    if (err) err.textContent = 'تعذّر الحفظ على الموبايل: ' + errMsg(x) + ' — الصورة ووقت التقاطها والموقع محفوظين زي ما هما، اضغط «إعادة المحاولة».';
    btn.disabled = false; btn.textContent = 'إعادة المحاولة';
  }
}

/* ---------- migration export (Android app) ---------- */
async function migExport(btn) {
  if (!(S.owner || can('settings'))) { toast('التصدير للمدير فقط', 'bad'); return; }
  const lab = btn.textContent; btn.disabled = true; const step = t => { btn.textContent = t; };
  try {
    step('جاري تجميع الكود…');
    const b64 = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); const b = await r.blob(); return {type: b.type || r.headers.get('content-type') || '', b64: await new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(',')[1] || ''); fr.onerror = no; fr.readAsDataURL(b); })}; };
    let html = ''; try { const r = await fetch('index.html'); if (r.ok) html = await r.text(); } catch {}
    const src = {html, files: {}};
    for (const f of ['logo-mark.png', 'logo-word.png']) { try { src.files[f] = await b64(f); } catch (x) { src.files[f] = {err: String(x && x.message || x)}; } }
    const names = new Set(['cfg', 'members', 'families', 'programs', 'villages', 'attendance', 'projects', 'sessions', 'custody', 'requests']);
    for (const m of (html + '\n' + document.documentElement.outerHTML).matchAll(/\.(?:doc|collection)\(\s*['"`]([A-Za-z_][\w-]{0,40})/g)) names.add(m[1]);
    const data = {}, counts = {};
    for (const n of names) {
      step('جاري تصدير ' + n + '…');
      try {
        const col = S.db.collection(n);
        const snap = typeof col.get === 'function' ? await col.get() : await new Promise((ok, no) => { let un = null; un = col.onSnapshot(s => { ok(s); try { un && un(); } catch {} }, no); });
        data[n] = {}; snap.docs.forEach(d => { data[n][d.id] = d.data(); }); counts[n] = snap.docs.length;
      } catch (x) { data[n] = {__err: String(x && (x.code || x.message) || x)}; counts[n] = -1; }
    }
    const ids = new Set(), walk = v => { if (!v || typeof v !== 'object') return; if (Array.isArray(v)) { v.forEach(walk); return; } if (typeof v.id === 'string' && okId(v.id) && ('type' in v || 'name' in v || 'contentType' in v)) ids.add(v.id); Object.values(v).forEach(walk); };
    walk(data);
    const blobs = {}; let i = 0;
    for (const id of ids) { step(`جاري تصدير الصور والملفات ${++i}/${ids.size}…`); try { blobs[id] = await b64(OE.blobSrc(id)); } catch (x) { blobs[id] = {err: String(x && x.message || x)}; } }
    let me = null; try { me = S.me || null; } catch {}
    const out = {kind: 'ommar-elkheir-export', v: 1, at: Date.now(), by: S.uid, me, counts, blobCount: ids.size, src, data, blobs};
    const json = JSON.stringify(out), name = `ommar-elkheir-export-${dayKey(Date.now())}.json`;
    let saved = false;
    try { const dl = await window.claude.use('downloads'); if (dl) { await dl.save({filename: name, data: json}); saved = true; } } catch {}
    if (!saved) { try { window.parent.postMessage({type: 'ommar-export', name, json}, 'https://claude.ai'); } catch {} }
    toast(saved ? 'تم تجهيز ملف التصدير' : `تم تجهيز التصدير (${Math.round(json.length / 1048576)} ميجا) — التحميل المباشر مش مفعّل في الصفحة دي`);
  } catch (x) { toast('تعذّر التصدير: ' + errMsg(x), 'bad'); }
  finally { btn.disabled = false; btn.textContent = lab; }
}


/* ---------- projects: المشاريع ---------- */
const BASE_PRJ = 'aswan';
const prjOf = d => (d && d.prj) || BASE_PRJ;
function prjList() { const all = prjListAll(), mine = all.filter(prjInScope); return mine.length ? mine : all.filter(p => p.id === BASE_PRJ); }
function prjListAll() {
  const m = new Map([[BASE_PRJ, {id: BASE_PRJ, name: 'مشروع أسوان', at: 0}]]);
  for (const [id, d] of S.prjs) if (d && typeof d === 'object') m.set(id, {...(m.get(id) || {}), ...d, id, name: String(d.name || m.get(id)?.name || 'مشروع')});
  return [...m.values()].sort((a, b) => (+a.at || 0) - (+b.at || 0));
}
const prjName = id => prjListAll().find(p => p.id === id)?.name || 'مشروع';
const curPrj = () => { const l = prjList(); return S.prj && l.some(p => p.id === S.prj) ? S.prj : (l.some(p => p.id === BASE_PRJ) || !l.length ? BASE_PRJ : l[0].id); };
function setPrj(id) { S.prj = id; try { localStorage.setItem('ok_prj', id); } catch {} }
const inPrj = d => prjOf(d) === curPrj();
const famsOf = pid => [...S.fams].map(([id, d]) => ({id, ...d})).filter(d => scopeOk(d) && prjOf(d) === pid);
const attIn = (d, set) => ({...d, ev: (d?.ev || []).filter(e => set ? set.has(prjOf(e)) : prjOf(e) === curPrj())});
function syncPrj(h) {
  const m = String(h || '').match(/^(fam|vil|prog|cus|ses)-(.+)$/); if (!m) return;
  const d = {fam: S.fams, vil: S.vils, prog: S.progs, cus: S.cus, ses: S.ses}[m[1]].get(m[2]); if (!d) return;
  const p = m[1] === 'ses' ? prjOf(S.progs.get(d.pid) || d) : prjOf(d);
  if (p !== curPrj() && prjList().some(x => x.id === p)) setPrj(p);
}
const PRJ_FORMS = /<form id="(famForm|kidForm|vilForm|critForm|pgF|peF|enF|sesF|cusF|attF|poF|stlF|impF|attF2|stForm|vsF|caF|crF|prF)"/;
function prjBanner(html) {
  if (!PRJ_FORMS.test(html)) return html;
  return html.replace('</header>', `</header><p style="margin:0 0 14px;padding:9px 14px;border-radius:10px;background:color-mix(in srgb,var(--pri) 11%,var(--bg));font-size:14px">بتسجّل في: <b>${esc(prjName(curPrj()))}</b></p>`);
}
function prjStats(ids) {
  const set = new Set(ids), cfg = C(), stg = cfg.stages || [], acc = new Set(stg.filter(s => s.enroll).map(s => s.id));
  const fams = [...S.fams].map(([id, d]) => ({id, ...d})).filter(d => scopeOk(d) && set.has(prjOf(d)));
  const vils = [...S.vils].map(([id, d]) => ({id, ...d})).filter(d => scopeOk(d) && set.has(prjOf(d)));
  const progs = [...S.progs].map(([id, d]) => ({id, ...d})).filter(d => set.has(prjOf(d)) && progInScope(d));
  const pmap = new Map(progs.map(p => [p.id, p])), sess = [...S.ses].map(([id, d]) => ({id, ...d})).filter(s => pmap.has(s.pid));
  let sDone = 0, sTot = 0, pres = 0, exp = 0;
  fams.forEach(f => { const s = studyStat(f); sDone += s.done; sTot += s.total; });
  sess.forEach(s => { const st = sesStat(s, progPeople(pmap.get(s.pid), s.place)); if (st.marked) { pres += st.pres; exp += st.n; } });
  return {fams, vils, progs, sess, n: fams.length, acc: fams.filter(f => acc.has(f.stage)).length, first: stg[0] ? fams.filter(f => f.stage === stg[0].id).length : 0,
    linked: fams.filter(f => enrolls(f).length).length, kids: fams.reduce((a, f) => a + (f.kids || []).length, 0), sDone, sTot,
    vOk: vils.filter(v => vilStageOf(v.stage).approve).length, pres, exp};
}
const pctOf = (a, b) => b ? `${Math.round(a * 100 / b)}٪` : '—';
function homeSel() { const all = prjList().map(p => p.id), s = (S.homeSel || []).filter(id => all.includes(id)); return s.length ? s : all; }
const PRJ_ICO = '<span class="pico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h5l2 2.2h8A1.5 1.5 0 0 1 21 8.7V18a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18z" fill="currentColor"/></svg></span>';
function pageHome() {
  const prjs = prjList(), sel = homeSel(), set = new Set(sel), isAll = !S.homeSel, cfg = C(), T = prjStats(sel), multi = sel.length > 1;
  const per = sel.map(id => ({id, name: prjName(id), s: prjStats([id])}));
  const tag = d => multi ? ` <span class="tag">${esc(prjName(prjOf(d)))}</span>` : '';
  const card = p => { const s = prjStats([p.id]); return `<article class="pcard" style="${set.has(p.id) && !isAll ? 'border-color:var(--pri);box-shadow:inset 0 0 0 1px var(--pri)' : ''}"><div class="ptop">${PRJ_ICO}<div><h3>${esc(p.name)}</h3><p class="mute">${p.id === curPrj() ? 'المشروع المفتوح حالياً' : (s.n ? '' : 'لسه مفيش سجلات')}</p></div></div>
    <p><b>${num(s.n)}</b> أسرة · ${num(s.acc)} مقبولة · ${num(s.kids)} ابن وابنة</p><p class="mute">${num(s.vils.length)} قرية · ${num(s.progs.length)} برنامج · ${num(s.sess.length)} محاضرة</p>
    <button class="btn sm pri" data-act="prj-open" data-id="${esc(p.id)}" style="justify-self:start">فتح المشروع</button></article>`; };
  const stg = cfg.stages || [];
  const govRows = Object.entries(T.fams.reduce((m, f) => { const g = f.f?.gov || 'غير محدد'; m[g] = (m[g] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([l, v]) => ({l, v}));
  const progRows = T.progs.map(p => { const n = progCount(p.id), cap = +p.f?.capacity || 0; return {l: (p.f?.name || 'برنامج') + (multi ? ` (${prjName(prjOf(p))})` : ''), v: cap ? Math.min(100, Math.round(n * 100 / cap)) : 0, t: cap ? `${n}/${cap}` : `${n} أسرة`, c: '#1f7a4a'}; });
  const first = stg[0], pending = first ? T.fams.filter(f => f.stage === first.id).map(f => ({f, s: studyStat(f)})).sort((a, b) => b.s.pct - a.s.pct).slice(0, 8) : [];
  const acts = T.fams.flatMap(f => (f.log || []).slice(0, 6).map(l => ({...l, f}))).sort((a, b) => b.t - a.t).slice(0, 10);
  const ap = [...S.cus].map(([id, d]) => ({id, ...d})).filter(c => set.has(prjOf(c)) && cusVisible(c) && cusCanApprove(c) && cusPending(c));
  const att = can('att_view') ? [...S.attToday.values()].map(d => { const ss = sessions(attIn(d, set)), last = ss.at(-1); return {d, last, open: last?.in && !last.out}; }).filter(x => x.last).sort((a, b) => b.open - a.open) : null;
  const filt = `<fieldset class="grp" style="margin:4px 0 18px"><legend>اختيار المشاريع</legend><div class="chips"><label class="pick"><input type="checkbox" data-hsel="__all" ${isAll ? 'checked' : ''}><span>كل المشاريع</span></label>${prjs.map(p => `<label class="pick"><input type="checkbox" data-hsel="${esc(p.id)}" ${!isAll && set.has(p.id) ? 'checked' : ''}><span>${esc(p.name)}</span></label>`).join('')}</div></fieldset>`;
  const row = (name, s, strong) => `<tr${strong ? ' style="font-weight:600;background:var(--soft)"' : ''}><td class="strong">${name}</td><td>${num(s.n)}</td><td>${num(s.acc)} <small class="mute">(${pctOf(s.acc, s.n)})</small></td><td>${num(s.kids)}</td><td>${num(s.vOk)} / ${num(s.vils.length)}</td><td>${num(s.progs.length)}</td><td>${num(s.linked)}</td><td class="nowrap">${pctOf(s.sDone, s.sTot)} <small class="mute">(${num(s.sDone)} من ${num(s.sTot)})</small></td><td>${num(s.sess.length)}</td><td class="nowrap">${pctOf(s.pres, s.exp)}${s.exp ? ` <small class="mute">(${num(s.pres)} من ${num(s.exp)})</small>` : ''}</td></tr>`;
  const table = `<section class="panel" style="margin-bottom:18px"><h2>التوزيع حسب المشروع</h2><div class="tw"><table class="stack"><thead><tr><th>المشروع</th><th>الأسر</th><th>المقبولة</th><th>الأبناء</th><th>القرى المعتمدة</th><th>البرامج</th><th>أسر مرتبطة ببرامج</th><th>اكتمال دراسة الحالة</th><th>المحاضرات</th><th>نسبة الحضور</th></tr></thead><tbody>${per.map(x => row(`<a href="#" data-act="prj-open" data-id="${esc(x.id)}">${esc(x.name)}</a>`, x.s)).join('')}${multi ? row('الإجمالي', T, true) : ''}</tbody></table></div><p class="mute" style="margin:10px 0 0;font-size:13px">النسب في الإجمالي محسوبة من الأعداد نفسها، مش متوسط نسب المشاريع.</p></section>`;
  return `<div class="phead"><div><h1>لوحة المتابعة</h1><p class="sub">${num(prjs.length)} ${prjs.length > 2 && prjs.length < 11 ? 'مشاريع' : 'مشروع'} مسجلة · المعروض: ${isAll ? 'كل المشاريع' : sel.map(prjName).map(esc).join('، ')}</p></div>
    <div class="acts">${can('settings') ? '<button class="btn pri" data-act="prj-new">+ إضافة مشروع جديد</button><button class="btn ghost" data-act="oe-import">استيراد بيانات النظام القديم</button>' : ''}</div></div>
  <div class="pgrid" style="margin-bottom:10px">${prjs.map(card).join('')}</div>
  ${filt}
  <div class="kpis">
    <div class="kpi"><b>${num(T.n)}</b><span>إجمالي الأسر</span></div>
    <div class="kpi"><b style="color:#1f7a4a">${num(T.acc)}</b><span>مقبولة (${pctOf(T.acc, T.n)})</span></div>
    ${first ? `<div class="kpi"><b style="color:${col(first.c)}">${num(T.first)}</b><span>${esc(first.n)}</span></div>` : ''}
    <div class="kpi"><b>${num(T.linked)}</b><span>مرتبطة ببرامج</span></div>
    <div class="kpi"><b>${num(T.kids)}</b><span>إجمالي الأبناء</span></div>
    <div class="kpi"><b>${pctOf(T.sDone, T.sTot)}</b><span>اكتمال دراسة الحالة (${num(T.sDone)} من ${num(T.sTot)})</span></div>
    <div class="kpi"><b>${num(T.vOk)}<small class="mute" style="font-size:.5em"> / ${num(T.vils.length)}</small></b><span>قرى معتمدة</span></div>
    <div class="kpi"><b>${pctOf(T.pres, T.exp)}</b><span>نسبة الحضور في ${num(T.sess.length)} محاضرة</span></div>
  </div>
  ${per.length ? table : ''}
  <div class="cols">
    <section class="panel"><h2>الأسر حسب المرحلة</h2>${T.n ? bars(stg.map(s => ({l: s.n, v: T.fams.filter(f => f.stage === s.id).length, c: s.c}))) : '<p class="mute">مفيش أسر مسجلة في المشاريع المختارة.</p>'}</section>
    <section class="panel"><h2>الأسر حسب المحافظة</h2>${govRows.length ? bars(govRows) : '<p class="mute">—</p>'}</section>
  </div>
  <div class="cols">
    ${can('vil_view') ? `<section class="panel"><h2>القرى حسب المرحلة</h2>${T.vils.length ? bars(cfg.villageStages.map(s => ({l: s.n, v: T.vils.filter(v => v.stage === s.id).length, c: s.c}))) : '<p class="mute">مفيش قرى مسجلة.</p>'}</section>` : ''}
    <section class="panel"><h2>البرامج: الأسر المرتبطة مقابل المستهدف</h2>${progRows.length ? bars(progRows, 100) : '<p class="mute">مفيش برامج.</p>'}</section>
  </div>
  <div class="cols">
    <section class="panel"><h2>ملفات ${esc(first?.n || '')} — الأقرب لاستكمال المرفقات</h2>${pending.length ? `<div class="list">${pending.map(({f, s}) => `<a class="li" href="#fam-${esc(f.id)}"><span><span class="code">${esc(f.code)}</span> · ${esc(f.f?.name || '')}${tag(f)}</span><span class="mini">${meter(s.pct)}${s.done}/${s.total}</span></a>`).join('')}</div>` : '<p class="mute">مفيش ملفات في المرحلة دي.</p>'}</section>
    ${ap.length ? `<section class="panel"><h2>عُهد تنتظر اعتمادك (${ap.length})</h2><div class="list">${ap.slice(0, 6).map(c => `<a class="li" href="#cus-${esc(c.id)}"><span><span class="code">${esc(c.code)}</span> · <b>${who(c.u)}</b> — ${esc(cusPending(c))}${tag(c)}</span><span class="btn sm pri">مراجعة</span></a>`).join('')}</div></section>` : ''}
    ${att ? `<section class="panel"><h2>الفريق النهارده</h2>${att.length ? `<div class="list">${att.map(({d, last, open}) => `<div class="li"><span><span class="adot ${open ? 'on' : ''}"></span> <b>${who(d.u)}</b> — ${esc(placeName(last.in || last.out))}${tag(last.in || last.out)}</span><span class="mute">${open ? `حاضر من ${esc(hm(last.in.t))}` : `انصرف ${esc(hm(last.out?.t))}`}</span></div>`).join('')}</div>` : '<p class="mute">محدش سجّل حضور النهارده في المشاريع المختارة.</p>'}</section>` : ''}
  </div>
  <section class="panel"><h2>آخر النشاطات</h2>${acts.length ? `<div class="list">${acts.map(a => `<a class="li" href="#fam-${esc(a.f.id)}"><span>${who(a.u)} — ${esc(a.a)} <span class="mute">· ${esc(a.f.f?.name || '')}</span>${tag(a.f)}</span><time>${esc(fmtTime(a.t))}</time></a>`).join('')}</div>` : '<p class="mute">لا يوجد نشاط بعد.</p>'}</section>`;
}
function pagePrj() {
  const id = curPrj(), name = prjName(id), ps = prjList(), empty = !famsOf(id).length && ![...S.vils.values()].some(v => prjOf(v) === id) && ![...S.progs.values()].some(v => prjOf(v) === id) && ![...S.cus.values()].some(v => prjOf(v) === id);
  return `<div class="phead" style="margin-bottom:10px;align-items:center"><div>${can('reports') ? '<a class="back" href="#home">→ لوحة المتابعة لكل المشاريع</a>' : ''}<p class="mute" style="margin:0">المشروع المفتوح</p><h1>${esc(name)}</h1></div>
    <div class="acts">${ps.length > 1 ? `<label class="fld" style="min-width:210px"><span class="lab">تبديل المشروع</span><select data-prjsw aria-label="تبديل المشروع">${ps.map(p => `<option value="${esc(p.id)}" ${p.id === id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>` : ''}${can('settings') ? '<button class="btn" data-act="prj-ren">تعديل اسم المشروع</button>' : ''}${can('settings') && id !== BASE_PRJ && empty ? '<button class="btn danger" data-act="prj-del">حذف المشروع</button>' : ''}</div></div>
  ${pageHomeOld()}`;
}
function prjForm(id) {
  const p = id ? prjList().find(x => x.id === id) : null;
  openModal(`<form id="prjF" novalidate>${mh(p ? 'تعديل اسم المشروع' : 'إضافة مشروع جديد')}<label class="fld"><span class="lab">اسم المشروع <b class="req">*</b></span><input name="n" value="${esc(p?.name || '')}" placeholder="مثال: مشروع البحيرة"></label>
    ${p ? '' : '<p class="mute" style="font-size:14px;margin:12px 0 0">المشروع الجديد هيبدأ من غير أي سجلات، وبنفس الأقسام والحقول والمراحل والبرامج والإعدادات المستخدمة في «مشروع أسوان».</p>'}<p class="formerr" id="pjErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">${p ? 'حفظ' : 'حفظ وفتح المشروع'}</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`);
  $('#prjF').onsubmit = async e => {
    e.preventDefault(); const fm = e.target, n = fv(fm, 'n').trim(), err = $('#pjErr'), btn = $('[type=submit]', fm);
    if (!n) { err.textContent = 'اكتب اسم المشروع.'; return; }
    if (prjList().some(x => x.id !== id && impKey(x.name) === impKey(n))) { err.textContent = 'فيه مشروع تاني بنفس الاسم.'; return; }
    btn.disabled = true;
    try {
      const pid = id || uid('j'), now = Date.now(), rec = id ? {...(S.prjs.get(id) || {at: 0}), name: n, up: now} : {name: n, at: now, by: S.uid, up: now};
      await enqueue('projects/' + pid, () => S.db.doc('projects/' + pid).set(rec));
      S.prjs = new Map(S.prjs).set(pid, rec); setPrj(pid); closeModal();
      if (route() === 'prj') render(); else location.hash = 'prj';
      toast(id ? 'تم حفظ اسم المشروع' : `تم إنشاء «${n}» — المشروع مفتوح دلوقتي`);
    } catch (x) { err.textContent = errMsg(x); btn.disabled = false; }
  };
}

/* ---------- sessions: المحاضرات والتدريبات ---------- */
const AUD = {families: 'الأسر المرتبطة بالبرنامج', kids: 'أطفال الأسر المسجلة', women: 'السيدات والأمهات في الأسر المسجلة'};
const progAud = p => AUD[p.aud] ? p.aud : ({cul_char: 'kids', cul_aware: 'women'}[progCat(p)] || 'families');
function sesHold() { return S.sesDirty && route().startsWith('ses-'); }
const famPlace = f => vilName(f.f?.vid) || String(f.f?.village || '').trim();
const ageOfNid = v => { const r = v ? parseNid(v) : null; return r && r.ok ? r.age : null; };
const kidAge = k => numOf(k.age) ?? ageOfNid(k.nid);
const headAge = f => numOf(f.f?.age) ?? ageOfNid(f.f?.nid);
function kindOpts(fd, cat) { const s = subById(cat); if (!s || s.t.id === 'econ') return {l: fd.l, o: fd.opts || []}; return {l: 'نوع البرنامج', o: treeSubs().map(x => x.n)}; }
function kindInner(fd, v, cat) { const k = kindOpts(fd, cat); return fieldInput({...fd, l: k.l, t: 'select', opts: k.o}, v, 'p_kind'); }
function kindFld(fd, v, cat) { return `<span class="kindw" style="display:contents">${kindInner(fd, v, cat)}</span>`; }
function audSel(p) {
  const a = progAud(p);
  return `<label class="fld"><span class="lab">المستهدفين</span><select name="p__aud">${Object.entries(AUD).map(([k, l]) => `<option value="${k}" ${k === a ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label class="fld"><span class="lab">سن الأطفال من (اختياري)</span><input name="p__amin" inputmode="numeric" dir="ltr" value="${esc(p.aMin ?? '')}"></label><label class="fld"><span class="lab">سن الأطفال لحد (اختياري)</span><input name="p__amax" inputmode="numeric" dir="ltr" value="${esc(p.aMax ?? '')}"></label>`;
}
function progPeople(p, place) {
  const aud = progAud(p), min = numOf(p.aMin), max = numOf(p.aMax), out = [], govs = Array.isArray(p.f?.govs) ? p.f.govs : [];
  for (const f of famsOf(prjOf(p))) {
    if (govs.length && !govs.includes(f.f?.gov)) continue;
    const pl = famPlace(f); if (place && pl !== place) continue;
    const base = {fam: f, place: pl};
    if (aud === 'kids') {
      for (const k of f.kids || []) { if (!k || !k.id) continue; const age = kidAge(k); if ((min != null || max != null) && age == null) continue; if (min != null && age < min) continue; if (max != null && age > max) continue; out.push({...base, key: `${f.id}:k:${k.id}`, name: k.name || '', rel: k.gender === 'أنثى' ? 'ابنة' : k.gender === 'ذكر' ? 'ابن' : 'ابن / ابنة', age}); }
    } else if (aud === 'women') {
      if (f.f?.gender !== 'ذكر') out.push({...base, key: `${f.id}:h`, name: f.f?.name || '', rel: 'ربة الأسرة', age: headAge(f)});
      else if (f.f?.spouse) out.push({...base, key: `${f.id}:s`, name: f.f.spouse, rel: 'الزوجة', age: numOf(f.f?.spouse_age)});
    } else if (f.enr?.[p.id]) out.push({...base, key: `${f.id}:h`, name: f.f?.name || '', rel: 'رب/ربة الأسرة', age: headAge(f)});
  }
  return out.sort((a, b) => String(a.fam.code).localeCompare(String(b.fam.code)) || String(a.key).localeCompare(String(b.key)));
}
const sesOf = pid => [...S.ses].map(([id, d]) => ({id, ...d})).filter(s => s.pid === pid).sort((a, b) => a.lec && b.lec ? (a.lec.no - b.lec.no) : a.lec ? -1 : b.lec ? 1 : String(b.date || '').localeCompare(String(a.date || '')));
const avgOf = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const r1 = n => n == null ? '—' : (Math.round(n * 10) / 10).toLocaleString('en-US');
function sesStat(s, ppl) {
  const keys = ppl.map(x => x.key), pres = keys.filter(k => s.att?.[k] === 'p').length, marked = keys.filter(k => s.att?.[k]).length;
  const both = keys.filter(k => numOf(s.pre?.[k]) != null && numOf(s.post?.[k]) != null);
  const pre = avgOf(both.map(k => numOf(s.pre[k]))), post = avgOf(both.map(k => numOf(s.post[k])));
  return {n: keys.length, pres, marked, rate: keys.length ? Math.round(pres * 100 / keys.length) : 0, pre, post, both: both.length, gain: pre != null ? post - pre : null, max: numOf(s.max) || 10};
}
const gainChip = st => st.gain == null ? '<span class="mute">—</span>' : `<span class="chip st" style="--c:${st.gain > 0 ? '#1f7a4a' : st.gain < 0 ? '#b23b3b' : '#8a968f'}"><i></i>${r1(st.pre)} ← ${r1(st.post)} (${st.gain > 0 ? '+' : ''}${Math.round(st.gain * 100 / st.max)}٪)</span>`;
const durTxt = m => { m = numOf(m); return m == null ? '—' : m >= 60 ? `${Math.floor(m / 60)} س${m % 60 ? ` ${m % 60} د` : ''}` : `${m} د`; };
function sesHtml(p) {
  const list = lecOrder(sesOf(p.id)), ce = can('sess');
  const stats = list.map(s => ({s, st: sesStat(s, progPeople(p, s.place))}));
  const mins = list.reduce((a, s) => a + (numOf(s.dur) || 0), 0), rate = avgOf(stats.filter(x => x.st.marked).map(x => x.st.rate)), gp = avgOf(stats.filter(x => x.st.gain != null).map(x => x.st.gain * 100 / x.st.max));
  return `<div class="phead" style="margin-top:26px;align-items:center"><h2>المحاضرات والتدريبات</h2>${ce ? `<button class="btn pri" data-act="ses-new" data-pid="${esc(p.id)}">+ محاضرة / تدريب جديد</button>` : ''}</div>
  ${list.length ? `<div class="kpis"><div class="kpi"><b>${num(list.length)}</b><span>محاضرة / تدريب</span></div><div class="kpi"><b>${durTxt(mins)}</b><span>إجمالي مدة التدريب</span></div><div class="kpi"><b>${rate == null ? '—' : Math.round(rate) + '٪'}</b><span>متوسط نسبة الحضور</span></div><div class="kpi"><b style="color:${gp > 0 ? '#1f7a4a' : 'inherit'}">${gp == null ? '—' : (gp > 0 ? '+' : '') + Math.round(gp) + '٪'}</b><span>متوسط التحسّن (قبلي ← بعدي)</span></div></div>
  <div class="tw"><table class="stack"><thead><tr><th>التاريخ</th><th>المحاضرة / التدريب</th><th>المدرب</th><th>المدة</th><th>المكان</th><th>الحضور</th><th>القياس قبلي ← بعدي</th></tr></thead><tbody>${stats.map(({s, st}) => `<tr data-go="ses-${esc(s.id)}" tabindex="0"><td class="nowrap">${esc(fmtDay(s.date))}</td><td class="strong"><a href="#ses-${esc(s.id)}">${esc(s.t || 'محاضرة')}</a></td><td>${esc(s.tr?.n || '—')}</td><td class="nowrap">${durTxt(s.dur)}</td><td>${esc(s.place || 'كل الأماكن')}</td><td class="nowrap">${st.marked ? `${st.pres} من ${st.n} (${st.rate}٪)` : '<span class="mute">لم يُسجّل</span>'}</td><td>${gainChip(st)}</td></tr>`).join('')}</tbody></table></div>`
  : `<div class="empty"><h3>مفيش محاضرات متسجلة لسه</h3><p>سجّل كل محاضرة أو تدريب بتاريخه ومدته وبيانات المدرب، وبعدين سجّل الحضور والقياس القبلي والبعدي لكل مشارك.</p></div>`}`;
}
function audHtml(p) {
  const aud = progAud(p), ppl = progPeople(p), list = sesOf(p.id), min = numOf(p.aMin), max = numOf(p.aMax);
  const ageTxt = min != null || max != null ? ` (سن ${min ?? 0}${max != null ? ' – ' + max : '+'})` : '';
  const fams = new Set(ppl.map(x => x.fam.id)).size, gtxt = (p.f?.govs || []).length ? ' — محافظة ' + p.f.govs.join('، ') : '';
  const per = x => { const ss = list.filter(s => !s.place || s.place === x.place), pres = ss.filter(s => s.att?.[x.key] === 'p').length, d = ss.filter(s => numOf(s.pre?.[x.key]) != null && numOf(s.post?.[x.key]) != null); return {ss: ss.length, pres, gain: d.length ? avgOf(d.map(s => (numOf(s.post[x.key]) - numOf(s.pre[x.key])) * 100 / (numOf(s.max) || 10))) : null}; };
  return `<h2 class="gh2">المستهدفين: ${esc(AUD[aud])}${esc(gtxt)}${ageTxt}</h2>
  <p class="mute" style="margin:-6px 0 12px">${num(ppl.length)} ${aud === 'kids' ? 'طفل وطفلة' : 'سيدة'} من ${num(fams)} أسرة. البرنامج بيشمل تلقائياً كل ${aud === 'kids' ? 'أطفال' : 'سيدات وأمهات'} الأسر المسجلة${ageTxt}، وأي أسرة جديدة بتتضاف لوحدها.${can('prog_manage') ? ' تقدر تحدد المستهدفين والسن من «تعديل البرنامج».' : ''}</p>
  ${ppl.length ? `<details class="panel"><summary style="cursor:pointer;font-weight:600">قائمة المستهدفين (${num(ppl.length)}) وحضور وتحسّن كل واحد</summary><div class="tw" style="margin-top:12px"><table class="stack"><thead><tr><th>الاسم</th><th>الأسرة</th><th>السن</th><th>المكان</th><th>الحضور</th><th>متوسط التحسّن</th></tr></thead><tbody>${ppl.map(x => { const r = per(x); return `<tr><td class="strong">${esc(x.name)} <small class="mute">${esc(x.rel)}</small></td><td><a class="code" href="#fam-${esc(x.fam.id)}">${esc(x.fam.code)}</a></td><td>${x.age ?? '—'}</td><td>${esc(x.place || '—')}</td><td class="nowrap">${r.ss ? `${r.pres} من ${r.ss}` : '—'}</td><td>${r.gain == null ? '—' : (r.gain > 0 ? '+' : '') + Math.round(r.gain) + '٪'}</td></tr>`; }).join('')}</tbody></table></div></details>` : ''}`;
}
function pageProgram(id) {
  const html = pageProgramFam(id), d = S.progs.get(id);
  if (!d || !can('prog_view')) return html;
  const p = {id, ...d};
  if (progAud(p) === 'families') return html + sesHtml(p);
  const cut = html.indexOf('<h2 style="margin:8px 0 12px">الأسر المرتبطة</h2>'), n = progPeople(p).length;
  return (cut > 0 ? html.slice(0, cut) : html).replace('<button class="btn pri" data-act="prog-enroll">+ ربط أسر بالبرنامج</button>', '').replace(/[\d,]+ أسرة مرتبطة( من [\d,]+ مستهدفة)?/, `${num(n)} مستهدف`) + audHtml(p) + sesHtml(p);
}
function pageSes(id) {
  if (!can('prog_view')) return deny();
  const s0 = S.ses.get(id);
  if (s0 && S.progs.get(s0.pid) && !progInScope(S.progs.get(s0.pid))) return '<div class="empty"><h3>المحاضرة دي خارج نطاقك</h3><p><a href="#programs">رجوع للبرامج</a></p></div>';
  if (!s0) return `<div class="empty"><h3>المحاضرة غير موجودة</h3><p><a href="#programs">رجوع للبرامج</a></p></div>`;
  const s = {id, ...s0}, pd = S.progs.get(s.pid), p = {id: s.pid, ...(pd || {})}, ppl = progPeople(p, s.place);
  const extra = Object.keys({...(s.att || {}), ...(s.pre || {}), ...(s.post || {})}).filter(k => !ppl.some(x => x.key === k) && (s.att?.[k] || numOf(s.pre?.[k]) != null || numOf(s.post?.[k]) != null));
  const st = sesStat(s, ppl), ce = can('sess'), mx = st.max;
  const opt = (v, cur, l) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${l}</option>`;
  const dl = rows => `<dl>${rows.filter(r => r[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  return `<a class="back" href="#prog-${esc(s.pid)}">→ ${esc(pd?.f?.name || 'البرنامج')}</a>
  <div class="fhead"><div><h1>${esc(s.t || 'محاضرة')}</h1><p class="sub">${esc(fmtDay(s.date))}${s.time ? ' · ' + esc(s.time) : ''} · ${durTxt(s.dur)} · ${esc(s.place || 'كل الأماكن')}${s.tr?.n ? ' · المدرب: ' + esc(s.tr.n) : ''}</p></div>
    <div class="acts">${ce ? '<button class="btn" data-act="ses-edit">تعديل البيانات</button><button class="btn danger" data-act="ses-del">حذف</button>' : ''}</div></div>
  <div class="kpis"><div class="kpi"><b>${st.pres} <small class="mute" style="font-size:.5em">/ ${st.n}</small></b><span>الحضور (${st.rate}٪)</span></div><div class="kpi"><b>${r1(st.pre)}</b><span>متوسط القياس القبلي (من ${mx})</span></div><div class="kpi"><b>${r1(st.post)}</b><span>متوسط القياس البعدي (من ${mx})</span></div><div class="kpi"><b style="color:${st.gain > 0 ? '#1f7a4a' : st.gain < 0 ? '#b23b3b' : 'inherit'}">${st.gain == null ? '—' : (st.gain > 0 ? '+' : '') + Math.round(st.gain * 100 / mx) + '٪'}</b><span>التحسّن (${st.both} مشارك عندهم القياسين)</span></div></div>
  <div class="cols"><section class="panel"><h2>بيانات المدرب</h2>${dl([['الاسم', esc(s.tr?.n || '')], ['التليفون', s.tr?.ph ? `<bdi class="mono">${esc(s.tr.ph)}</bdi>` : ''], ['التخصص', esc(s.tr?.sp || '')], ['الجهة', esc(s.tr?.org || '')]])}</section>
  <section class="panel"><h2>تفاصيل المحاضرة</h2>${dl([['البرنامج', `<a href="#prog-${esc(s.pid)}">${esc(pd?.f?.name || 'برنامج محذوف')}</a>`], ['التاريخ', esc(fmtDay(s.date))], ['وقت البداية', esc(s.time || '')], ['المدة', durTxt(s.dur)], ['المكان', esc(s.place || 'كل الأماكن')], ['الدرجة العظمى للقياس', String(mx)], ['المحتوى / ملاحظات', esc(s.note || '').replace(/\n/g, '<br>')], ['سجّلها', `${who(s.by)} · ${esc(fmtTime(s.at))}`]])}</section></div>
  <div class="phead" style="margin-top:8px;align-items:center"><h2>الحضور والقياس القبلي والبعدي</h2>${ce && ppl.length ? '<span class="acts"><button class="btn" data-act="ses-all">حضور الكل</button><button class="btn" id="sesSave" data-act="ses-save">حفظ الحضور والقياس</button></span>' : ''}</div>
  <p class="mute" style="margin:-8px 0 12px;font-size:14px">القياس من ${mx} درجات. اكتب درجة كل مشارك قبل المحاضرة وبعدها، والسيستم بيحسب التحسّن لكل واحد وللمحاضرة كلها. متنساش تضغط «حفظ» قبل ما تسيب الصفحة.</p>
  ${ppl.length ? `<div class="tw"><table class="stack" id="sesT"><thead><tr><th>المشارك</th><th>الأسرة</th><th>السن</th><th>الحضور</th><th>قبلي</th><th>بعدي</th><th>التغيّر</th></tr></thead><tbody>${ppl.map(x => { const a = s.att?.[x.key] || '', b = numOf(s.pre?.[x.key]), c = numOf(s.post?.[x.key]); return `<tr data-key="${esc(x.key)}"><td class="strong">${esc(x.name)} <small class="mute">${esc(x.rel)}</small></td><td><a class="code" href="#fam-${esc(x.fam.id)}">${esc(x.fam.code)}</a></td><td>${x.age ?? '—'}</td><td>${ce ? `<select data-k="a" aria-label="حضور ${esc(x.name)}">${opt('', a, '—')}${opt('p', a, 'حاضر')}${opt('a', a, 'غائب')}${opt('x', a, 'معتذر')}</select>` : ({p: 'حاضر', a: 'غائب', x: 'معتذر'}[a] || '—')}</td><td>${ce ? `<input data-k="b" inputmode="decimal" dir="ltr" value="${b ?? ''}" aria-label="قبلي ${esc(x.name)}" style="max-width:90px">` : (b ?? '—')}</td><td>${ce ? `<input data-k="c" inputmode="decimal" dir="ltr" value="${c ?? ''}" aria-label="بعدي ${esc(x.name)}" style="max-width:90px">` : (c ?? '—')}</td><td class="nowrap">${b != null && c != null ? `${c - b > 0 ? '+' : ''}${r1(c - b)}` : '—'}</td></tr>`; }).join('')}</tbody></table></div>${ce ? '<p class="formerr" id="sesErr"></p>' : ''}` : '<div class="empty"><h3>مفيش مستهدفين للمحاضرة دي</h3><p>راجع المستهدفين في صفحة البرنامج أو مكان المحاضرة.</p></div>'}
  ${extra.length ? `<p class="mute" style="font-size:13px">في ${extra.length} تسجيل لأشخاص مبقوش ضمن المستهدفين (اتحذفوا أو اتغيّرت بياناتهم) — بياناتهم محفوظة بس مش ظاهرة.</p>` : ''}`;
}
function openSesForm(pid, sid) {
  const s = sid ? S.ses.get(sid) : null, pd = S.progs.get(pid), places = [...new Set(famList().map(famPlace).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ar'));
  const v = (k, d = '') => { const x = s ? k.split('.').reduce((o, y) => o?.[y], s) : undefined; return esc(x ?? d); };
  openModal(`<form id="sesF" novalidate>${mh(sid ? 'تعديل بيانات المحاضرة' : 'محاضرة / تدريب جديد')}
    <p class="mute" style="margin:0 0 12px">البرنامج: <b>${esc(pd?.f?.name || '')}</b></p>
    <div class="grid">
      <label class="fld w"><span class="lab">عنوان المحاضرة / التدريب <b class="req">*</b></span><input name="t" value="${v('t', pd?.f?.name || '')}"></label>
      <label class="fld"><span class="lab">التاريخ <b class="req">*</b></span><input type="date" name="date" value="${v('date', today())}"></label>
      <label class="fld"><span class="lab">وقت البداية</span><input type="time" name="time" value="${v('time')}"></label>
      <label class="fld"><span class="lab">مدة المحاضرة بالدقايق <b class="req">*</b></span><input name="dur" inputmode="numeric" dir="ltr" value="${v('dur', 60)}"></label>
      <label class="fld"><span class="lab">المكان (القرية)</span><select name="place"><option value="">كل الأماكن</option>${places.map(x => `<option value="${esc(x)}" ${s?.place === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
      <label class="fld"><span class="lab">اسم المدرب / المحاضر <b class="req">*</b></span><input name="trn" value="${v('tr.n')}"></label>
      <label class="fld"><span class="lab">تليفون المدرب</span><input type="tel" name="trp" dir="ltr" value="${v('tr.ph')}"></label>
      <label class="fld"><span class="lab">تخصص المدرب</span><input name="trs" value="${v('tr.sp')}"></label>
      <label class="fld"><span class="lab">الجهة التابع لها المدرب</span><input name="tro" value="${v('tr.org')}"></label>
      <label class="fld"><span class="lab">الدرجة العظمى للقياس القبلي والبعدي</span><input name="max" inputmode="numeric" dir="ltr" value="${v('max', 10)}"></label>
      <label class="fld w"><span class="lab">محتوى المحاضرة / ملاحظات</span><textarea name="note" rows="3">${v('note')}</textarea></label>
    </div><p class="formerr" id="sfErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">${sid ? 'حفظ التعديلات' : 'حفظ وتسجيل الحضور'}</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`, true);
  $('#sesF').onsubmit = async e => {
    e.preventDefault(); const fm = e.target, g = n => fv(fm, n).trim(), err = $('#sfErr'), dur = numOf(g('dur')), max = numOf(g('max')) || 10;
    if (!g('t')) { err.textContent = 'اكتب عنوان المحاضرة.'; return; }
    if (!g('date')) { err.textContent = 'اختار التاريخ.'; return; }
    if (!(dur > 0)) { err.textContent = 'اكتب مدة المحاضرة بالدقايق.'; return; }
    if (!g('trn')) { err.textContent = 'اكتب اسم المدرب.'; return; }
    const rec = {t: g('t'), date: g('date'), time: g('time'), dur, place: g('place'), tr: {n: g('trn'), ph: digits(g('trp')).replace(/[^\d+]/g, ''), sp: g('trs'), org: g('tro')}, max, note: g('note'), up: Date.now()};
    $('[type=submit]', fm).disabled = true;
    try {
      if (sid) { await enqueue('sessions/' + sid, () => S.db.doc('sessions/' + sid).update(rec)); closeModal(); toast('تم حفظ التعديلات'); }
      else { const id = uid('m'); await enqueue('sessions/' + id, () => S.db.doc('sessions/' + id).set({...rec, pid, prj: prjOf(pd), att: {}, pre: {}, post: {}, by: S.uid, at: Date.now()})); closeModal(); location.hash = 'ses-' + id; toast('تم تسجيل المحاضرة — سجّل الحضور والقياس'); }
    } catch (x) { err.textContent = errMsg(x); $('[type=submit]', fm).disabled = false; }
  };
}

/* ---------- import families ---------- */
const extHtml = f => Array.isArray(f.ext) && f.ext.length ? `<h2 class="gh2">بيانات استمارة البحث</h2><div class="secs">${f.ext.filter(s => s && Array.isArray(s.rows)).map(s => `<section class="sec"><h3>${esc(s.t)}</h3><dl>${s.rows.filter(Array.isArray).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b).replace(/\n/g, '<br>')}</dd></div>`).join('')}</dl></section>`).join('')}</div>` : '';
const IMP_PROG = [['فراخ', /دواجن|فراخ|دجاج|بياض/], ['ماعز', /ماعز|معيز/], ['حوض سمك', /سمك|أسماك/], ['بط', /(^|\s)بط(\s|$)/], ['سجاد', /سجاد/], ['زراعة', /زراع/], ['استنبات شعير', /شعير|استنبات/], ['أشجار', /أشجار|شجر/], ['سمان', /سمان/], ['حمام', /حمام/]];
const impProg = k => { const re = (IMP_PROG.find(x => x[0] === k) || [])[1]; return re ? progList().find(p => re.test(`${p.f?.name || ''} ${p.f?.kind || ''}`)) : null; };
const impKey = s => norm(s).replace(/\s+/g, '');
const isEmp = v => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
function impMatch(x, taken) {
  const keys = [x.f?.name, ...(Array.isArray(x.aliases) ? x.aliases : [])].map(impKey).filter(k => k.length > 3);
  for (const [id, d] of S.fams) { if (taken.has(id) || !inPrj(d)) continue; const k = impKey(d.f?.name); if (k && keys.some(a => a === k || (Math.min(a.length, k.length) >= 10 && (a.startsWith(k) || k.startsWith(a))))) return id; }
  return null;
}
function impMerge(cur, x, es) {
  const f = {...(cur.f || {})}; let n = 0;
  for (const [k, v] of Object.entries(x.f || {})) if (k !== 'notes' && isEmp(f[k]) && !isEmp(v)) { f[k] = v; n++; }
  const add = String(x.f?.notes || '').split('\n').filter(l => l.trim() && !String(f.notes || '').includes(l));
  if (add.length) { f.notes = [f.notes, ...add].filter(Boolean).join('\n'); n++; }
  const kids = (cur.kids || []).map(k => ({...k})), k1 = s => impKey(String(s || '').trim().split(/\s+/)[0]);
  for (const k of x.kids || []) {
    if (!k || !k.name) continue;
    const same = kids.filter(y => k1(y.name) === k1(k.name)), m = kids.find(y => impKey(y.name) === impKey(k.name)) || (same.length === 1 ? same[0] : null);
    if (m) { for (const [a, b] of Object.entries(k)) if (a !== 'id' && a !== 'name' && isEmp(m[a]) && !isEmp(b)) { m[a] = b; n++; } if (impKey(m.name) !== impKey(k.name) && String(k.name).trim().length > String(m.name || '').trim().length) { m.name = k.name; n++; } }
    else { kids.push({...k, id: uid('k')}); n++; }
  }
  const enr = {}; for (const p of x.programs || []) { const pr = impProg(p.k); if (pr && !cur.enr?.[pr.id]) { enr[pr.id] = {s: es, d: today(), n: p.n > 1 ? `العدد: ${p.n}` : '', by: S.uid, at: Date.now()}; n++; } }
  return {patch: {f, kids, enr, ...(Array.isArray(cur.ext) && cur.ext.length ? {ext: []} : {})}, n};
}
async function openImport(file) {
  let data; try { data = JSON.parse(await file.text()); } catch { toast('الملف مش مقروء — ارفع ملف الاستيراد (JSON) اللي اتجهز للنظام', 'bad'); return; }
  const list = Array.isArray(data?.families) ? data.families.filter(x => x && x.f && String(x.f.name || '').trim()) : [];
  if (!list.length) { toast('مفيش أسر في الملف', 'bad'); return; }
  const taken = new Set(), rows = list.map(x => { const id = impMatch(x, taken); if (id) taken.add(id); return {x, id}; });
  const fresh = rows.filter(r => !r.id), upd = rows.filter(r => r.id), done = new Set();
  const key = s => norm(s).replace(/\s+/g, ' ').trim();
  const vname = String(list[0]?.f?.village || ''), vil = vname && vilList().find(v => key(v.f?.name) === key(vname));
  const pm = [...new Set(list.flatMap(x => (x.programs || []).map(p => p.k)))].map(k => [k, impProg(k)]);
  const stages = C().stages, defSt = (stages.find(s => s.id === data.stage) || stages.find(s => s.enroll) || stages[0])?.id;
  openModal(`<form id="impF">${mh('استيراد أسر من ملف')}
    <p><b>${fresh.length}</b> أسرة جديدة هتتسجل · <b>${upd.length}</b> أسرة موجودة في النظام هتتكمّل بياناتها</p>
    ${upd.length ? `<p class="note">في الأسر الموجودة: الخانات الفاضية بس هي اللي هتتملي من الملف، وأي بيان متسجل في النظام هيفضل زي ما هو. الأبناء الموجودين هتتكمّل بياناتهم، والناقصين هيتضافوا. المرحلة مش هتتغيّر.</p><details style="margin:0 0 12px"><summary class="mute" style="cursor:pointer">الأسر اللي هتتكمّل (${upd.length})</summary><ul style="margin:6px 0">${upd.map(r => `<li>${esc(S.fams.get(r.id)?.code || '')} · ${esc(S.fams.get(r.id)?.f?.name || '')}</li>`).join('')}</ul></details>` : ''}
    <div class="grid">${fresh.length ? `<label class="fld"><span class="lab">مرحلة الأسر الجديدة</span><select name="st">${stages.map(s => `<option value="${esc(s.id)}" ${s.id === defSt ? 'selected' : ''}>${esc(s.n)}</option>`).join('')}</select></label>` : ''}
    ${pm.some(x => x[1]) ? `<label class="fld"><span class="lab">حالة الربط بالبرامج</span><select name="es">${opts(C().enrollStatuses)}</select></label>` : ''}</div>
    ${vname && fresh.length ? `<p class="${vil ? 'mute' : 'hit-warn'}" style="font-size:14px">القرية «${esc(vname)}»: ${vil ? 'الأسر الجديدة هتتربط بالقرية المسجلة في سجل القرى' : 'مش موجودة في سجل القرى — هتتكتب كاسم قرية بس.'}</p>` : ''}
    ${pm.length ? `<h3 class="atth">المشروعات</h3><ul class="hits">${pm.map(([k, p]) => `<li class="${p ? 'hit-plus' : 'hit-warn'}"><span>${esc(k)}: ${p ? `هتتربط ببرنامج «${esc(p.f?.name || '')}»` : 'مفيش برنامج بالاسم ده — هتفضل مكتوبة في ملاحظات الأسرة بس'}</span></li>`).join('')}</ul>` : ''}
    <p class="formerr" id="impErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">تنفيذ (${rows.length} أسرة)</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`, true);
  $('#impF').onsubmit = async e => {
    e.preventDefault(); const fm = e.target, btn = $('[type=submit]', fm), st = fv(fm, 'st') || defSt, es = fv(fm, 'es') || C().enrollStatuses[0] || '', cfg = C(), src = data.src ? ' من «' + String(data.src).slice(0, 80) + '»' : '';
    let made = 0, upn = 0; btn.disabled = true;
    for (const r of rows) {
      if (done.has(r)) continue;
      btn.textContent = `جاري التنفيذ ${done.size + 1} من ${rows.length}…`;
      const x = r.x;
      try {
        if (r.id) {
          const cur = S.fams.get(r.id);
          if (cur && impMerge(cur, x, es).n) { await famUpdate(r.id, c => impMerge(c, x, es).patch, `تكملة بيانات الأسرة${src}`); upn++; }
        } else {
          const now = Date.now(), fid = uid('f'), n = await nextCode(), f = {...x.f};
          const v = f.village && vilList().find(y => key(y.f?.name) === key(f.village)); if (v && !f.vid) { f.vid = v.id; if (!f.center) f.center = v.f?.center || ''; }
          const kids = (x.kids || []).filter(k => k && k.name).map(k => ({...k, id: uid('k')}));
          const enr = {}; for (const p of x.programs || []) { const pr = impProg(p.k); if (pr) enr[pr.id] = {s: es, d: today(), n: p.n > 1 ? `العدد: ${p.n}` : '', by: S.uid, at: now}; }
          await enqueue('families/' + fid, () => S.db.doc('families/' + fid).set({code: (cfg.codePrefix || '') + String(n).padStart(4, '0'), prj: curPrj(), f, kids, stage: st, stageAt: now, stageBy: S.uid, study: {}, enr, log: [{t: now, u: S.uid, a: `تم استيراد ملف الأسرة${src}`}], by: S.uid, at: now, up: now}));
          made++;
        }
        done.add(r);
      } catch (err) { $('#impErr').textContent = `اتنفذ ${done.size} من ${rows.length} — ${errMsg(err)}. اضغطي «استكمال» وهيكمّل الباقي بس.`; btn.disabled = false; btn.textContent = 'استكمال'; return; }
    }
    closeModal(); location.hash = 'families'; toast(`تم تسجيل ${made} أسرة جديدة وتكملة بيانات ${upn} أسرة`);
  };
}
async function openImportV1(file) {
  let data; try { data = JSON.parse(await file.text()); } catch { toast('الملف مش مقروء — ارفع ملف الاستيراد (JSON) اللي اتجهز للنظام', 'bad'); return; }
  const list = Array.isArray(data?.families) ? data.families.filter(x => x && x.f && String(x.f.name || '').trim()) : [];
  if (!list.length) { toast('مفيش أسر في الملف', 'bad'); return; }
  const key = s => norm(s).replace(/\s+/g, ' ').trim();
  const have = new Set([...S.fams.values()].map(d => key(d.f?.name)));
  const fresh = list.filter(x => !have.has(key(x.f.name))), dups = list.length - fresh.length, done = new Set();
  const vname = String(list[0]?.f?.village || ''), vil = vname && vilList().find(v => key(v.f?.name) === key(vname));
  const pm = [...new Set(fresh.flatMap(x => (x.programs || []).map(p => p.k)))].map(k => [k, impProg(k)]);
  const stages = C().stages, defSt = (stages.find(s => s.id === data.stage) || stages.find(s => s.enroll) || stages[0])?.id;
  openModal(`<form id="impF">${mh('استيراد أسر من ملف')}
    <p><b>${fresh.length}</b> أسرة جديدة هتتسجل بـ ${fresh.reduce((a, x) => a + (x.kids || []).length, 0)} ابن وابنة${dups ? ` · <span class="hit-warn">${dups} أسرة موجودة بالفعل بنفس الاسم ومش هتتكرر</span>` : ''}</p>
    <div class="grid"><label class="fld"><span class="lab">المرحلة</span><select name="st">${stages.map(s => `<option value="${esc(s.id)}" ${s.id === defSt ? 'selected' : ''}>${esc(s.n)}</option>`).join('')}</select></label>
    ${pm.length ? `<label class="fld"><span class="lab">حالة الربط بالبرامج</span><select name="es">${opts(C().enrollStatuses)}</select></label>` : ''}</div>
    ${vname ? `<p class="${vil ? 'mute' : 'hit-warn'}" style="font-size:14px">القرية «${esc(vname)}»: ${vil ? 'هتتربط بالقرية المسجلة في سجل القرى' : 'مش موجودة في سجل القرى — هتتكتب كاسم قرية بس. لو عايزة تربطيها بسجل القرى، سجلي القرية الأول من صفحة القرى وبعدين استوردي.'}</p>` : ''}
    ${pm.length ? `<h3 class="atth">المشروعات</h3><ul class="hits">${pm.map(([k, p]) => `<li class="${p ? 'hit-plus' : 'hit-warn'}"><span>${esc(k)}: ${p ? `هتتربط ببرنامج «${esc(p.f?.name || '')}»` : 'مفيش برنامج بالاسم ده — هتفضل مكتوبة في ملاحظات الأسرة بس'}</span></li>`).join('')}</ul>` : ''}
    <p class="formerr" id="impErr"></p>
    <footer class="mf"><button class="btn pri" type="submit" ${fresh.length ? '' : 'disabled'}>استيراد ${fresh.length} أسرة</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`, true);
  $('#impF').onsubmit = async e => {
    e.preventDefault(); const fm = e.target, btn = $('[type=submit]', fm), st = fv(fm, 'st'), es = fv(fm, 'es') || C().enrollStatuses[0] || '', cfg = C();
    btn.disabled = true;
    for (const x of fresh) {
      if (done.has(x)) continue;
      btn.textContent = `جاري التسجيل ${done.size + 1} من ${fresh.length}…`;
      try {
        const now = Date.now(), fid = uid('f'), n = await nextCode(), f = {...x.f};
        const v = f.village && vilList().find(y => key(y.f?.name) === key(f.village)); if (v && !f.vid) { f.vid = v.id; if (!f.center) f.center = v.f?.center || ''; }
        const kids = (x.kids || []).filter(k => k && k.name).map(k => ({...k, id: uid('k')}));
        const enr = {}; for (const p of x.programs || []) { const pr = impProg(p.k); if (pr) enr[pr.id] = {s: es, d: today(), n: p.n > 1 ? `العدد: ${p.n}` : '', by: S.uid, at: now}; }
        await enqueue('families/' + fid, () => S.db.doc('families/' + fid).set({code: (cfg.codePrefix || '') + String(n).padStart(4, '0'), f, kids, ext: Array.isArray(x.ext) ? x.ext : [], stage: st, stageAt: now, stageBy: S.uid, study: {}, enr, log: [{t: now, u: S.uid, a: `تم استيراد ملف الأسرة${data.src ? ' من «' + String(data.src).slice(0, 80) + '»' : ''}`}], by: S.uid, at: now, up: now}));
        done.add(x);
      } catch (err) { $('#impErr').textContent = `اتسجل ${done.size} من ${fresh.length} — ${errMsg(err)}. اضغطي «استكمال» وهيكمّل الباقي بس.`; btn.disabled = false; btn.textContent = 'استكمال'; return; }
    }
    closeModal(); location.hash = 'families'; toast(`تم استيراد ${done.size} أسرة`);
  };
}

/* ---------- actions ---------- */
const ACT = {
  'modal-close': () => closeModal(),
  'more': () => { S.ui.limit += 200; $('#famRes').innerHTML = famResults(); },
  'stage-filter': b => { S.ui.stage = b.dataset.stage; render(); },
  'new-fam': () => openFamForm(),
  'edit-fam': () => openFamForm(curFam()),
  'del-fam': async () => {
    const id = curFam(), d = S.fams.get(id); if (!d) return;
    if (!await ask('حذف ملف الأسرة', `هيتم حذف ملف «${d.f?.name || d.code}» بكل بياناته ومرفقاته نهائياً، ومفيش رجوع.`, 'حذف نهائي', true)) return;
    try {
      await enqueue('families/' + id, () => S.db.doc('families/' + id).delete());
      if (S.assets) Object.values(d.study || {}).flatMap(s => s?.files || []).forEach(fl => S.assets.delete(fl.id).catch(() => {}));
      location.hash = 'families'; toast('تم حذف الملف');
    } catch (e) { toast(errMsg(e), 'bad'); }
  },
  'fam-tab': b => { S.ui.famTab = b.dataset.tab; render(); },
  'go-study': () => { closeModal(); S.ui.famTab = 'study'; render(); },
  'stage-to': b => openStageChange(curFam(), b.dataset.stage),
  'kid-add': () => openKidForm(curFam()),
  'kid-edit': b => openKidForm(curFam(), b.dataset.kid),
  'kid-del': async b => {
    const fid = curFam(), k = (S.fams.get(fid)?.kids || []).find(x => x.id === b.dataset.kid); if (!k) return;
    if (!await ask('حذف من الأبناء', `هيتم حذف «${k.name}» من بيانات الأسرة.`, 'حذف', true)) return;
    try { await famUpdate(fid, cur => ({kids: (cur.kids || []).filter(x => x.id !== k.id)}), `حذف «${k.name}» من الأبناء`); toast('تم الحذف'); } catch (e) { toast(errMsg(e), 'bad'); }
  },
  'img-view': b => { const src = OE.blobSrc(b.dataset.fid); openModal(`${mh(esc(b.dataset.name || 'صورة'))}<img class="big" src="${src}" alt="${esc(b.dataset.name || '')}"><footer class="mf"><a class="btn" href="${src}" target="_blank" rel="noopener">فتح في نافذة جديدة</a><button class="btn ghost" data-act="modal-close">إغلاق</button></footer>`, true); },
  'file-del': async b => {
    const fid = curFam(), item = b.dataset.item, aid = b.dataset.fid, it = C().studyItems.find(x => x.id === item);
    if (!await ask('حذف المرفق', 'هيتم حذف الملف من دراسة الحالة نهائياً.', 'حذف', true)) return;
    try { await famUpdate(fid, cur => ({study: {[item]: {files: (cur.study?.[item]?.files || []).filter(x => x.id !== aid)}}}), `حذف مرفق من بند «${it?.n || ''}»`); S.assets?.delete(aid).catch(() => {}); toast('تم حذف المرفق'); }
    catch (e) { toast(errMsg(e), 'bad'); }
  },
  'enroll-fam': () => openEnrollFam(curFam()),
  'enr-del': async b => {
    const fid = b.dataset.fid, pid = b.dataset.pid;
    if (!await ask('إلغاء الربط', `هيتم إلغاء ربط الأسرة ببرنامج «${progName(pid)}».`, 'إلغاء الربط', true)) return;
    try { await famUpdate(fid, {enr: {[pid]: null}}, `إلغاء الربط ببرنامج «${progName(pid)}»`); toast('تم إلغاء الربط'); } catch (e) { toast(errMsg(e), 'bad'); }
  },
  'new-prog': () => openProgForm(),
  'cap-start': () => capStart(),
  'mig-export': b => migExport(b),
  'oe-import': () => OE.openImport(),
  'oe-retry': () => OE.outbox.flush(true),
  'cap-shot': () => capShot(),
  'cap-back': () => { capStop(); if (S.cap) { S.cap.stage = S.cap.photo ? 'review' : 'intro'; capRender(); } },
  'cap-loc': () => capLoc(),
  'cap-save': b => capSave(b),
  'prj-new': () => prjForm(),
  'prj-ren': () => prjForm(curPrj()),
  'prj-open': b => { setPrj(b.dataset.id); const to = can('reports') ? 'prj' : 'families'; if (route() === to) render(); else location.hash = to; window.scrollTo(0, 0); },
  'prj-del': async () => { const id = curPrj(); if (id === BASE_PRJ || !await ask('حذف المشروع', `هيتم حذف «${prjName(id)}» — المشروع فاضي ومفيهوش أي سجلات.`, 'حذف المشروع', true)) return; try { await enqueue('projects/' + id, () => S.db.doc('projects/' + id).delete()); const m = new Map(S.prjs); m.delete(id); S.prjs = m; setPrj(BASE_PRJ); location.hash = 'home'; toast('تم حذف المشروع'); } catch (e) { toast(errMsg(e), 'bad'); } },
  'ses-new': b => openSesForm(b.dataset.pid),
  'ses-edit': () => { const id = route().slice(4), s = S.ses.get(id); if (s) openSesForm(s.pid, id); },
  'ses-del': async () => { const id = route().slice(4), s = S.ses.get(id); if (!s || !await ask('حذف المحاضرة', `هيتم حذف «${s.t || 'المحاضرة'}» بكل الحضور والقياس المسجل فيها.`, 'حذف نهائي', true)) return; try { await enqueue('sessions/' + id, () => S.db.doc('sessions/' + id).delete()); S.sesDirty = false; location.hash = 'prog-' + s.pid; toast('تم حذف المحاضرة'); } catch (e) { toast(errMsg(e), 'bad'); } },
  'ses-all': () => { $$('#sesT select[data-k="a"]').forEach(sel => { sel.value = 'p'; ssSync(sel); }); S.sesDirty = true; $('#sesSave')?.classList.add('pri'); },
  'ses-save': async b => {
    const id = route().slice(4), s = S.ses.get(id); if (!s) return;
    const mx = numOf(s.max) || 10, att = {}, pre = {}, post = {}, err = $('#sesErr');
    for (const tr of $$('#sesT tbody tr[data-key]')) {
      const k = tr.dataset.key, a = $('[data-k="a"]', tr)?.value || '', vb = ($('[data-k="b"]', tr)?.value || '').trim(), vc = ($('[data-k="c"]', tr)?.value || '').trim();
      const nb = vb === '' ? '' : numOf(vb.replace('٫', '.')), nc = vc === '' ? '' : numOf(vc.replace('٫', '.'));
      if (nb == null || nc == null || (nb !== '' && (nb < 0 || nb > mx)) || (nc !== '' && (nc < 0 || nc > mx))) { if (err) err.textContent = `الدرجات لازم تكون أرقام من 0 لحد ${mx} — راجع صف «${(tr.querySelector('td')?.textContent || '').trim()}».`; tr.scrollIntoView({block: 'center'}); return; }
      att[k] = a; pre[k] = nb; post[k] = nc;
    }
    b.disabled = true;
    try { await enqueue('sessions/' + id, () => S.db.doc('sessions/' + id).update({att, pre, post, up: Date.now()})); S.sesDirty = false; toast('تم حفظ الحضور والقياس'); render(); }
    catch (e) { if (err) err.textContent = errMsg(e); b.disabled = false; }
  },
  'prog-new-in': b => openProgForm(null, {cat: b.dataset.cat, name: b.dataset.name || ''}),
  'edit-prog': () => openProgForm(route().slice(5)),
  'prog-enroll': () => openProgEnroll(route().slice(5)),
  'del-prog': async () => {
    const pid = route().slice(5), name = progName(pid), linked = [...S.fams].filter(([, d]) => d.enr?.[pid]).map(([id]) => id);
    if (!await ask('حذف البرنامج', `هيتم حذف برنامج «${name}»${linked.length ? ` وإلغاء ربط ${linked.length} أسرة بيه` : ''}.`, 'حذف البرنامج', true)) return;
    try {
      await Promise.all(linked.map(fid => famUpdate(fid, {enr: {[pid]: null}}, `إلغاء الربط بسبب حذف برنامج «${name}»`)));
      await enqueue('programs/' + pid, () => S.db.doc('programs/' + pid).delete());
      location.hash = 'programs'; toast('تم حذف البرنامج');
    } catch (e) { toast(errMsg(e), 'bad'); }
  },
  'copy-tsv': () => {
    const cfg = C(), fds = cfg.familyFields.filter(x => !x.off), rows = filteredFams();
    const clean = v => String(Array.isArray(v) ? v.join('، ') : v === true ? 'نعم' : v === false ? '' : v ?? '').replace(/[\t\r\n]+/g, ' ');
    const txt = fd => v => (fd.t === 'nid' || fd.t === 'phone') && v ? `="${clean(v)}"` : fd.t === 'village' ? clean(vilName(v)) : clean(v);
    const lines = [['الكود', ...fds.map(x => x.l), 'عدد الأبناء', 'المرحلة', 'دراسة الحالة', 'البرامج'].map(clean).join('\t'),
      ...rows.map(f => [clean(f.code), ...fds.map(fd => txt(fd)(f.f?.[fd.k])), (f.kids || []).length, clean(stageOf(f.stage).n), `${studyStat(f).done}/${cfg.studyItems.length}`, clean(enrolls(f).map(e => progName(e.pid)))].join('\t'))].join('\n');
    navigator.clipboard.writeText(lines).then(() => toast(`تم نسخ ${rows.length} أسرة — الصقها في Excel أو Google Sheets`), () => toast('المتصفح رفض النسخ', 'bad'));
  },
  'cfg-tab': b => { S.ui.cfgTab = b.dataset.tab; render(); window.scrollTo(0, 0); },
  'cfg-cancel': () => { S.draft = null; S.dirty = false; render(); toast('تم التراجع عن التغييرات'); },
  'cfg-save': async b => {
    const d = S.draft, errs = [];
    const chkFields = (arr, where) => arr.forEach(fd => { if (!String(fd.l || '').trim()) errs.push(`في حقل من غير اسم${where}`); if ((fd.t === 'select' || fd.t === 'multiselect') && !(fd.opts || []).length) errs.push(`الحقل «${fd.l}» محتاج اختيارات`); if (fd.t === 'sample') fd.rows = Math.max(1, Math.min(50, Math.round(numOf(fd.rows) || 10))); });
    for (const L of ['familyFields', 'childFields', 'programFields', 'villageFields']) chkFields(d[L], '');
    for (const L of ['stages', 'villageStages']) { if (!d[L].length) errs.push('لازم مرحلة واحدة على الأقل'); d[L].forEach(s => { if (!String(s.n || '').trim()) errs.push('في مرحلة من غير اسم'); }); }
    d.studyItems.forEach(i => { if (!String(i.n || '').trim()) errs.push('في بند دراسة حالة من غير اسم'); });
    d.roles.forEach(r => { if (!String(r.n || '').trim()) errs.push('في دور من غير اسم'); });
    d.villageCriteria.forEach(c => {
      if (!String(c.n || '').trim()) errs.push('في معيار من غير اسم');
      chkFields(c.fields || [], ` في معيار «${c.n}»`);
      c.rules = (c.rules || []).filter(r => (c.fields || []).some(f => f.k === r.f));
      c.rules.forEach(r => { for (const k of ['min', 'max']) { const n = numOf(r[k]); if (n == null) delete r[k]; else r[k] = n; } if (r.t === 'ratio' && !(c.fields || []).some(f => f.k === r.of)) errs.push(`قاعدة النسبة في «${c.n}» محتاجة حقل تقسيم`); });
    });
    d.enrollStatuses = d.enrollStatuses.map(s => String(s).trim()).filter(Boolean);
    if (!d.enrollStatuses.length) errs.push('لازم حالة ربط واحدة على الأقل');
    d.elig = {...(d.elig || {}), incomeMax: numOf(d.elig?.incomeMax) || 3000};
    d.att = {...(d.att || {}), maxKm: numOf(d.att?.maxKm) || 3, photoReq: !!d.att?.photoReq};
    for (const k of ['itemCats', 'expCats', 'methods', 'conds']) if (!(d.cus?.[k] || []).length) errs.push('قوائم العُهد محتاجة اختيار واحد على الأقل');
    if (errs.length) { toast([...new Set(errs)].slice(0, 2).join(' — '), 'bad'); return; }
    b.disabled = true;
    try { const v = clone(d); await enqueue('cfg/main', () => S.db.doc('cfg/main').set(v)); S.cfg = normCfg(v); S.draft = null; S.dirty = false; render(); toast('تم حفظ الإعدادات'); }
    catch (e) { toast(errMsg(e), 'bad'); b.disabled = false; }
  },
  'l-add': b => {
    const L = b.dataset.list, a = arrAt(L), last = L.split('.').at(-1), key = () => uid('c');
    let item;
    if (last === 'fields' || /Fields$/.test(L)) item = {k: key(), l: 'حقل جديد', t: 'text', ...(L === 'familyFields' ? {sec: S.draft.familyFields.at(-1)?.sec || ''} : {})};
    else if (last === 'rules') { const c = arrAt(L.replace(/\.rules$/, '')); const f0 = (c.fields || []).find(f => f.t === 'select') || c.fields[0]; item = {f: f0?.k || '', t: f0?.t === 'select' || f0?.t === 'multiselect' ? 'opt' : 'min', vals: [], lvl: 'warn', msg: ''}; }
    else if (last === 'subs') item = {id: uid('s'), n: 'برنامج فرعي جديد', d: '', items: []};
    else item = {progTree: () => ({id: uid('t'), n: 'محور جديد', subs: []}), stages: () => ({id: uid('s'), n: 'مرحلة جديدة', c: '#3f6db3', reqStudy: false, enroll: false, reqVillage: false}), villageStages: () => ({id: uid('s'), n: 'مرحلة جديدة', c: '#3f6db3', approve: false}),
      studyItems: () => ({id: uid('i'), n: 'بند جديد', req: true, d: ''}), enrollStatuses: () => 'حالة جديدة', roles: () => ({id: uid('r'), n: 'دور جديد', p: {fam_view: true}}),
      villageCriteria: () => ({id: uid('k'), n: 'معيار جديد', sub: '', how: '', note: '', fields: [], rules: []})}[L]();
    a.push(item); if (L === 'villageCriteria') S.ui.critOpen.add(item.id);
    markDirty(); render();
    const idx = a.length - 1, el = $(`[data-bind="${L}.${idx}"], [data-bind^="${L}.${idx}."]`);
    el?.scrollIntoView({block: 'center'}); if (el?.matches('input')) { el.focus(); el.select?.(); }
  },
  'l-up': b => { const a = arrAt(b.dataset.list), i = +b.dataset.i; if (i > 0) { [a[i - 1], a[i]] = [a[i], a[i - 1]]; markDirty(); render(); } },
  'l-down': b => { const a = arrAt(b.dataset.list), i = +b.dataset.i; if (i < a.length - 1) { [a[i + 1], a[i]] = [a[i], a[i + 1]]; markDirty(); render(); } },
  'l-del': async b => {
    const L = b.dataset.list, i = +b.dataset.i, a = arrAt(L), x = a[i], last = L.split('.').at(-1);
    if (L === 'stages' || L === 'villageStages') { const src = L === 'stages' ? S.fams : S.vils, n = [...src.values()].filter(f => f.stage === x.id).length; if (n) { toast(`مينفعش تحذف «${x.n}» — فيها ${n} ${L === 'stages' ? 'أسرة' : 'قرية'}. انقلهم لمرحلة تانية الأول.`, 'bad'); return; } if (a.length < 2) { toast('لازم مرحلة واحدة على الأقل', 'bad'); return; } }
    if (L === 'roles') { const n = [...S.members.values()].filter(m => m.role === x.id).length; if (n) { toast(`مينفعش تحذف «${x.n}» — مستخدم بيه ${n} مستخدم. غيّر دورهم الأول.`, 'bad'); return; } }
    const name = typeof x === 'string' ? x : (x.l || x.n || x.msg || 'القاعدة');
    const extra = /Fields$/.test(L) || last === 'fields' ? ' البيانات المسجلة فيه هتفضل محفوظة لكن مش هتظهر.' : L === 'studyItems' ? ' المرفقات المرفوعة عليه هتفضل محفوظة لكن مش هتظهر.' : L === 'villageCriteria' ? ' التقييمات المسجلة عليه هتفضل محفوظة لكن مش هتظهر.' : '';
    if (!await ask('حذف', `حذف «${name}»؟${extra} (الحذف بيتطبق لما تضغط حفظ الإعدادات)`, 'حذف', true)) return;
    a.splice(i, 1); markDirty(); render();
  },
  'va-open': () => openViewAs(),
  'va-as': b => viewAs(b.dataset.id),
  'va-exit': () => exitViewAs(),
  'cus-req': () => openCusForm(false),
  'cus-assign': () => openCusForm(true),
  'cus-approve': () => openCusApprove(curCus()),
  'cus-reject': async () => { const id = curCus(), n = await askNote('رفض طلب العهدة', '', 'رفض الطلب', true, true); if (n == null) return; try { await cusUpdate(id, cur => { if (cur.st !== 'requested') throw {code: 'gone', message: 'الطلب اتراجع بالفعل'}; return {st: 'rejected', rej: {by: S.uid, at: Date.now(), note: n}}; }, `رفض الطلب — ${n}`); toast('تم رفض الطلب'); } catch (e) { toast(errMsg(e), 'bad'); } },
  'cus-cancel': async () => { const id = curCus(); if (!await ask('إلغاء الطلب', 'هيتم إلغاء طلب العهدة.', 'إلغاء الطلب', true)) return; try { await cusUpdate(id, {st: 'cancelled'}, 'إلغاء الطلب'); toast('تم إلغاء الطلب'); } catch (e) { toast(errMsg(e), 'bad'); } },
  'cus-settle': () => openSettle(curCus()),
  'po-new': () => openPoForm(curCus()),
  'po-ok': b => openPoReview(curCus(), b.dataset.pid, true),
  'po-no': b => openPoReview(curCus(), b.dataset.pid, false),
  'po-cancel': async b => { const id = curCus(), pid = b.dataset.pid, nm = (S.cus.get(id)?.po || []).find(y => y.id === pid)?.desc || ''; if (!await ask('إلغاء طلب الشراء', `هيتم إلغاء طلب شراء «${nm}».`, 'إلغاء الطلب', true)) return; try { await cusUpdate(id, cur => { const x = (cur.po || []).find(y => y.id === pid); if (!x || x.st !== 'review') throw {code: 'gone', message: 'الطلب اتراجع بالفعل'}; return {po: cur.po.map(y => y.id === pid ? {...y, st: 'cancel'} : y)}; }, `إلغاء طلب الشراء «${nm}»`); toast('تم إلغاء طلب الشراء'); } catch (e) { toast(errMsg(e), 'bad'); } },
  'stl-add': () => { stlAddRow(); stlSum(); },
  'stl-del': b => { if ($$('#stlRows .sline').length > 1) { $(`.sline[data-row="${b.dataset.row}"]`)?.remove(); stlSum(); } },
  'setl-ok': async b => { const id = curCus(), sid = b.dataset.sid, n = await askNote('اعتماد التسوية', 'بعد الاعتماد المصروفات بتتخصم من العهدة، ولو المتبقي وصل صفر العهدة بتتقفل.', 'اعتماد التسوية', false, false); if (n == null) return;
    try { await cusUpdate(id, cur => { const x = (cur.setl || []).find(y => y.id === sid); if (!x || x.st !== 'review') throw {code: 'gone', message: 'التسوية اتراجعت بالفعل'}; const setl = cur.setl.map(y => y.id === sid ? {...y, st: 'ok', rv: {by: S.uid, at: Date.now(), note: n}} : y), k = cusCalc({...cur, setl}); return {setl, ...(k.remain <= 0 ? {st: 'closed', closedAt: Date.now()} : {})}; }, `اعتماد تسوية بمبلغ ${money(((S.cus.get(id)?.setl || []).find(y => y.id === sid) || {}).total)}${n ? ' — ' + n : ''}`); toast('تم اعتماد التسوية'); } catch (e) { toast(errMsg(e), 'bad'); } },
  'setl-no': async b => { const id = curCus(), sid = b.dataset.sid, n = await askNote('رفض التسوية وإرجاعها للتعديل', 'الموظف هيشوف سبب الرفض ويقدر يقدّم تسوية جديدة.', 'رفض التسوية', true, true); if (n == null) return;
    try { await cusUpdate(id, cur => { const x = (cur.setl || []).find(y => y.id === sid); if (!x || x.st !== 'review') throw {code: 'gone', message: 'التسوية اتراجعت بالفعل'}; return {setl: cur.setl.map(y => y.id === sid ? {...y, st: 'rej', rv: {by: S.uid, at: Date.now(), note: n}} : y)}; }, `رفض التسوية — ${n}`); toast('تم رفض التسوية'); } catch (e) { toast(errMsg(e), 'bad'); } },
  'cus-return': () => openCusReturn(curCus(), 'req'),
  'cus-recv': () => openCusReturn(curCus(), 'recv'),
  'cus-recv-no': async () => { const id = curCus(), n = await askNote('رفض التسليم', 'العهدة هترجع «في عهدة الموظف».', 'رفض التسليم', true, true); if (n == null) return; try { await cusUpdate(id, cur => ({st: 'active', ret: {...(cur.ret || {}), rej: n}}), `رفض التسليم — ${n}`); toast('تم رفض التسليم'); } catch (e) { toast(errMsg(e), 'bad'); } },
  'cus-del': async () => { const id = curCus(), c = S.cus.get(id); if (!c || !await ask('حذف العهدة', `هيتم حذف ${c.code} نهائياً.`, 'حذف نهائي', true)) return; try { await enqueue('custody/' + id, () => S.db.doc('custody/' + id).delete()); location.hash = 'custody'; toast('تم حذف العهدة'); } catch (e) { toast(errMsg(e), 'bad'); } },
  'copy-cus': () => {
    const clean = v => String(v ?? '').replace(/[\t\r\n]+/g, ' '), rows = cusList().filter(c => c.u !== S.uid || cusSeeAll());
    const lines = [['الكود', 'الموظف', 'النوع', 'العهدة', 'تاريخ الصرف', 'المبلغ المصروف', 'مصروفات معتمدة', 'نقدية مرتجعة', 'المتبقي', 'تحت المراجعة', 'الرقم المسلسل', 'الحالة'].join('\t'),
      ...rows.map(c => { const k = cusCalc(c), cash = c.type === 'cash'; return [c.code, uName(c.u), cash ? 'مالية' : 'عينية', cusTitle(c), c.iss?.date || '', cash && c.iss ? k.amount : '', cash ? k.spent : '', cash ? k.ret : '', cash && c.iss ? k.remain : '', cash ? k.pend : '', c.item?.serial ? `="${c.item.serial}"` : '', cusState(c).n].map(clean).join('\t'); })].join('\n');
    navigator.clipboard.writeText(lines).then(() => toast(`تم نسخ ${rows.length} عهدة — الصقها في Excel أو Google Sheets`), () => toast('المتصفح رفض النسخ', 'bad'));
  },
  'att-in': b => openAtt('in', b.dataset.vid),
  'att-out': () => openAtt('out'),
  'copy-att': () => {
    const clean = v => String(v ?? '').replace(/[\t\r\n]+/g, ' ');
    const ev = e => e ? [hm(e.t), placeName(e), e.lat != null ? `${(+e.lat).toFixed(6)}, ${(+e.lng).toFixed(6)}` : (e.link || ''), SRC[e.src] || '', e.dist != null ? (+e.dist).toFixed(2) : '', evFlags(e).map(f => f[1]).join('، ')] : ['', '', '', '', '', ''];
    const rows = attRows(false);
    const lines = [['التاريخ', 'الموظف', 'وقت الحضور', 'مكان الحضور', 'إحداثيات الحضور', 'مصدر الموقع', 'المسافة من القرية (كم)', 'تنبيهات الحضور', 'وقت الانصراف', 'مكان الانصراف', 'إحداثيات الانصراف', 'مصدر الموقع', 'المسافة من القرية (كم)', 'تنبيهات الانصراف', 'المدة'].join('\t'),
      ...rows.map(({d, x}) => [d.day, uName(d.u), ...ev(x.in), ...ev(x.out), x.in && x.out ? dur(x.out.t - x.in.t) : ''].map(clean).join('\t'))].join('\n');
    navigator.clipboard.writeText(lines).then(() => toast(`تم نسخ ${rows.length} تسجيل — الصقهم في Excel أو Google Sheets`), () => toast('المتصفح رفض النسخ', 'bad'));
  },
  'new-vil': () => openVilForm(),
  'edit-vil': () => openVilForm(route().slice(4)),
  'vil-tab': b => { S.ui.vilTab = b.dataset.tab; render(); },
  'vstage-filter': b => { S.ui.vstage = b.dataset.stage; render(); },
  'crit-edit': b => openCritForm(route().slice(4), +b.dataset.i),
  'vil-stage-to': b => openVilStage(route().slice(4), b.dataset.stage),
  'vil-new-fam': () => { const id = route().slice(4), v = S.vils.get(id); if (v) openFamForm(null, {vid: id, gov: v.f?.gov || '', center: v.f?.center || '', village: v.f?.name || ''}); },
  'del-vil': async () => {
    const id = route().slice(4), v = S.vils.get(id); if (!v) return; const linked = vilFams(id);
    if (!await ask('حذف القرية', `هيتم حذف قرية «${v.f?.name || ''}» وتقييمها نهائياً${linked.length ? `، وإلغاء ربط ${linked.length} أسرة بيها (ملفات الأسر نفسها مش هتتحذف)` : ''}.`, 'حذف نهائي', true)) return;
    try { await Promise.all(linked.map(f => famUpdate(f.id, {f: {vid: ''}}, `إلغاء الربط بالقرية بسبب حذف «${v.f?.name || ''}»`))); await enqueue('villages/' + id, () => S.db.doc('villages/' + id).delete()); location.hash = 'villages'; toast('تم حذف القرية'); }
    catch (e) { toast(errMsg(e), 'bad'); }
  },
  'mem-add': async b => {
    const id = b.dataset.id, role = $(`[data-hit-role="${CSS.escape(id)}"]`)?.value; if (!okId(id) || !role) return;
    b.disabled = true;
    try { await enqueue('members/' + id, () => S.db.doc('members/' + id).set({role, govs: [], active: true, at: Date.now(), by: S.uid})); toast('تمت إضافة المستخدم'); render(); }
    catch (e) { toast(errMsg(e), 'bad'); b.disabled = false; }
  },
  'mem-del': async b => {
    const id = b.dataset.id;
    if (!await ask('إزالة المستخدم', id === S.uid ? 'انت كده بتشيل نفسك من النظام وهتفقد الوصول.' : 'المستخدم مش هيقدر يدخل النظام بعد الإزالة.', 'إزالة', true)) return;
    try { await enqueue('members/' + id, () => S.db.doc('members/' + id).delete()); toast('تمت الإزالة'); } catch (e) { toast(errMsg(e), 'bad'); }
  },
  'mem-govs': b => {
    const id = b.dataset.id, m = S.members.get(id) || {}, opts = C().familyFields.find(x => x.k === 'gov')?.opts || GOVS;
    openModal(`<form id="mgF">${mh('نطاق المحافظات')}<p class="mute" style="margin:0 0 12px">المستخدم هيشوف الأسر في المحافظات المختارة بس. سيبها فاضية عشان يشوف كل المحافظات.</p>
      <input type="search" class="chipq" data-chipq placeholder="ابحث عن محافظة…" aria-label="بحث في المحافظات"><div class="chips">${opts.map(o => `<label class="pick"><input type="checkbox" name="g" value="${esc(o)}" ${(m.govs || []).includes(o) ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div>
      <footer class="mf"><button class="btn pri" type="submit">حفظ</button><button class="btn ghost" type="button" data-act="modal-close">إلغاء</button></footer></form>`);
    $('#mgF').onsubmit = async e => { e.preventDefault(); const govs = $$('[name=g]:checked', e.target).map(i => i.value); try { await enqueue('members/' + id, () => S.db.doc('members/' + id).update({govs})); closeModal(); toast('تم حفظ النطاق'); } catch (err) { toast(errMsg(err), 'bad'); } };
  },
  'req-ok': async b => {
    const id = b.dataset.id, role = $(`[data-req-role="${CSS.escape(id)}"]`)?.value; if (!okId(id) || !role) return;
    b.disabled = true;
    try { await enqueue('members/' + id, () => S.db.doc('members/' + id).set({role, govs: [], active: true, at: Date.now(), by: S.uid})); await S.db.doc('requests/' + id).delete(); toast('تم قبول الطلب'); }
    catch (e) { toast(errMsg(e), 'bad'); b.disabled = false; }
  },
  'req-no': async b => { try { await S.db.doc('requests/' + b.dataset.id).delete(); toast('تم رفض الطلب'); } catch (e) { toast(errMsg(e), 'bad'); } },
  'req-access': async b => {
    if (!S.uid) return; b.disabled = true;
    try { await S.db.doc('requests/' + S.uid).set({at: Date.now()}); toast('تم إرسال طلبك لمدير النظام'); }
    catch (e) { toast(errMsg(e), 'bad'); b.disabled = false; }
  }
};

/* ---------- searchable dropdowns ---------- */
const norm = x => digits(String(x ?? '')).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const CHEV = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let ssOpen = null;
function ssSync(sel) {
  const btn = sel.parentNode?.classList?.contains('ss') ? sel.parentNode.querySelector('.ss-btn') : null; if (!btn) return;
  const o = sel.options[sel.selectedIndex];
  btn.innerHTML = `<span class="${!o || o.value === '' ? 'ph' : ''}"></span>${CHEV}`;
  btn.firstChild.textContent = o ? o.textContent : '— اختر —';
  btn.disabled = sel.disabled;
}
function enhanceSelects(root) {
  for (const sel of root.querySelectorAll('select:not([data-ss])')) {
    sel.dataset.ss = '1'; sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    const wrap = document.createElement('span'); wrap.className = 'ss'; sel.before(wrap);
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ss-btn'; btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    const lab = sel.getAttribute('aria-label') || sel.closest('label,.fld')?.querySelector('.lab')?.textContent; if (lab) btn.setAttribute('aria-label', lab.replace('*', '').trim());
    wrap.append(btn, sel); ssSync(sel);
  }
}
function ssClose(focus) {
  if (!ssOpen) return; const {pop, btn} = ssOpen; ssOpen = null; pop.remove(); btn.setAttribute('aria-expanded', 'false');
  if (focus && btn.isConnected) btn.focus();
  if (held) soon();
}
function ssFill() {
  const {sel, list, q} = ssOpen, t = norm(q.value).trim(); let html = '', lastG = null;
  [...sel.options].forEach((o, i) => {
    if (t && !norm(o.textContent).includes(t)) return;
    const g = o.parentNode.tagName === 'OPTGROUP' ? o.parentNode.label : null;
    if (g && g !== lastG) html += `<div class="ss-grp">${esc(g)}</div>`; lastG = g;
    html += `<div class="ss-opt" role="option" data-i="${i}" aria-selected="${i === sel.selectedIndex}">${esc(o.textContent)}</div>`;
  });
  list.innerHTML = html || '<div class="ss-empty">لا توجد نتائج</div>';
  const opts = $$('.ss-opt', list); ssOpen.act = t ? 0 : Math.max(0, opts.findIndex(x => x.getAttribute('aria-selected') === 'true')); ssMark();
}
function ssMark() { const opts = $$('.ss-opt', ssOpen.list); opts.forEach((x, i) => x.classList.toggle('act', i === ssOpen.act)); opts[ssOpen.act]?.scrollIntoView({block: 'nearest'}); }
function ssPlace() {
  const {pop, btn} = ssOpen, r = btn.getBoundingClientRect(), vw = innerWidth, vh = window.visualViewport?.height || innerHeight;
  const w = Math.min(Math.max(r.width, 240), vw - 16), left = Math.max(8, Math.min(r.right - w, vw - w - 8));
  const below = vh - r.bottom - 10, above = r.top - 10, up = below < 240 && above > below, maxH = Math.max(170, Math.min(380, up ? above : below));
  pop.style.cssText = `left:${left}px;width:${w}px;max-height:${maxH}px;${up ? `bottom:${vh - r.top + 4}px` : `top:${r.bottom + 4}px`}`;
}
function ssShow(btn) {
  const sel = btn.parentNode.querySelector('select'); if (!sel || sel.disabled) return;
  ssClose();
  const pop = document.createElement('div'); pop.className = 'ss-pop';
  pop.innerHTML = `<input type="search" placeholder="ابحث…" aria-label="بحث في الاختيارات" autocomplete="off"><div class="ss-list" role="listbox"></div>`;
  document.body.append(pop);
  ssOpen = {pop, btn, sel, q: pop.firstChild, list: pop.lastChild, act: 0};
  btn.setAttribute('aria-expanded', 'true'); ssFill(); ssPlace();
  if (window.matchMedia?.('(pointer: fine)').matches) ssOpen.q.focus(); else pop.tabIndex = -1;
}
function ssPick(i) {
  const {sel} = ssOpen;
  if (sel.selectedIndex !== i) { sel.selectedIndex = i; ssSync(sel); sel.dispatchEvent(new Event('input', {bubbles: true})); sel.dispatchEvent(new Event('change', {bubbles: true})); }
  ssClose(true);
}
document.addEventListener('click', e => {
  const sb = e.target.closest?.('.ss-btn');
  if (sb) { e.preventDefault(); e.stopImmediatePropagation(); ssOpen?.btn === sb ? ssClose(true) : ssShow(sb); return; }
  const so = e.target.closest?.('.ss-opt');
  if (so && ssOpen) { e.stopImmediatePropagation(); ssPick(+so.dataset.i); return; }
  if (ssOpen && !e.target.closest?.('.ss-pop')) ssClose();
}, true);
document.addEventListener('input', e => { if (ssOpen && e.target === ssOpen.q) { e.stopImmediatePropagation(); ssFill(); } }, true);
document.addEventListener('keydown', e => {
  if (!ssOpen) { if (e.target.classList?.contains('ss-btn') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); ssShow(e.target); } return; }
  const n = $$('.ss-opt', ssOpen.list).length;
  if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); ssClose(true); }
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (n) { ssOpen.act = (ssOpen.act + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; ssMark(); } }
  else if (e.key === 'Enter') { e.preventDefault(); const o = $$('.ss-opt', ssOpen.list)[ssOpen.act]; if (o) ssPick(+o.dataset.i); }
  else if (e.key === 'Tab') ssClose();
}, true);
document.addEventListener('change', e => { if (e.target.matches?.('select[data-ss]')) ssSync(e.target); }, true);
addEventListener('scroll', e => { if (ssOpen && !ssOpen.pop.contains(e.target)) ssPlace(); }, true);
addEventListener('resize', () => { if (ssOpen) ssPlace(); });
window.visualViewport?.addEventListener('resize', () => { if (ssOpen) ssPlace(); });
new MutationObserver(() => { enhanceSelects(document); if (ssOpen && !ssOpen.btn.isConnected) ssClose(); }).observe(document.body, {childList: true, subtree: true});

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (a && !a.disabled) { const fn = ACT[a.dataset.act]; if (fn) { e.preventDefault(); fn(a, e); } return; }
  const tr = e.target.closest('tr[data-go]');
  if (tr && !e.target.closest('a,button,input,select,label,textarea')) location.hash = tr.dataset.go;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal.classList.contains('on')) closeModal();
  if (e.key === 'Enter' && e.target.matches?.('tr[data-go]')) location.hash = e.target.dataset.go;
});
modal.addEventListener('mousedown', e => { if (e.target === modal) closeModal(); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset?.cap && S.cap && t.dataset.cap !== 'vid') { S.cap[t.dataset.cap] = t.value; return; }
  if (t.closest?.('#sesT')) { S.sesDirty = true; $('#sesSave')?.classList.add('pri'); return; }
  if (t.id === 'famQ') { S.ui.q = t.value; S.ui.limit = 200; $('#famRes').innerHTML = famResults(); return; }
  if (t.id === 'userQ') { doSearch(t.value); return; }
  if (t.id === 'peQ') { $('#peList').innerHTML = peListHtml(); return; }
  if (t.id === 'vaQ') { const q = norm(t.value).trim(); $$('#vaList .varow').forEach(b => { b.hidden = !!q && !b.dataset.q.includes(q); }); return; }
  if (t.id === 'vilQ') { S.ui.vq = t.value; $('#vilRes').innerHTML = vilResults(); return; }
  if ('geo' in t.dataset) { const s2 = t.parentElement.querySelector('.geoinfo'); if (s2) s2.textContent = geoText(t.value.trim()); }
  if (t.form?.id === 'attF') attRefresh();
  if ('chipq' in t.dataset) { const q = norm(t.value).trim(); $$('.pick', t.nextElementSibling).forEach(l => { l.hidden = !!q && !$('input', l).checked && !norm(l.textContent).includes(q); }); return; }
  if ('nid' in t.dataset) {
    const s = t.parentElement.querySelector('.nidinfo'); if (s) s.textContent = nidText(t.value);
    const p = parseNid(t.value), g = t.form && /(^|_)nid$/.test(t.name) ? $(`select[name="${t.name.replace(/nid$/, 'gender')}"]`, t.form) : null;
    if (p.ok && g && !g.value && [...g.options].some(o => o.value === p.gender)) { g.value = p.gender; ssSync(g); }
  }
  if (t.dataset.bind && S.draft) { setPath(S.draft, t.dataset.bind, bindVal(t)); markDirty(); }
});
document.addEventListener('focusin', e => { if (e.target.id === 'userQ' && !e.target.value) doSearch(''); });
document.addEventListener('change', e => {
  const t = e.target, ds = t.dataset;
  if (ds.capfile) { t.value = ''; return; }
  if (ds.cap && S.cap) { S.cap[ds.cap] = t.value; if (ds.cap === 'vid') capRender(); return; }
  if (ds.hsel !== undefined) { const all = prjList().map(p => p.id); if (ds.hsel === '__all') S.homeSel = null; else { let cur = S.homeSel ? [...S.homeSel] : []; cur = t.checked ? [...new Set([...cur, ds.hsel])] : cur.filter(x => x !== ds.hsel); S.homeSel = cur.length && cur.length < all.length ? cur : null; } render(); return; }
  if ('prjsw' in ds) { setPrj(t.value); render(); return; }
  if (t.name === 'p__cat' && t.form?.id === 'pgF') { const w = $('.kindw', t.form), fd = C().programFields.find(x => x.k === 'kind'); if (w && fd) { const cur = $('[name="p_kind"]', w)?.value || '', o = kindOpts(fd, t.value).o; w.innerHTML = kindInner(fd, o.includes(cur) ? cur : '', t.value); } const a = $('[name="p__aud"]', t.form); if (a) { a.value = {cul_char: 'kids', cul_aware: 'women'}[t.value] || 'families'; ssSync(a); } return; }
  if (t.closest?.('#sesT')) { S.sesDirty = true; $('#sesSave')?.classList.add('pri'); return; }
  if (ds.bind && S.draft) { setPath(S.draft, ds.bind, bindVal(t)); markDirty(); if ('rerender' in ds) render(); return; }
  if (ds.bindArr && S.draft) { const cur = arrAt(ds.bindArr) || [], v = t.value, nx = t.checked ? [...new Set([...cur, v])] : cur.filter(x => x !== v); setPath(S.draft, ds.bindArr, nx); markDirty(); return; }
  if (t.id === 'vilGov') { S.ui.vgov = t.value; $('#vilRes').innerHTML = vilResults(); return; }
  if (t.id === 'famImp') { const f = t.files?.[0]; t.value = ''; if (f) openImport(f); return; }
  if (t.id === 'attPhoto') { const f = t.files?.[0]; t.value = ''; attPhotoPicked(f); return; }
  if (t.id === 'attMonth') { if (/^\d{4}-\d{2}$/.test(t.value)) { S.ui.attMonth = t.value; render(); } return; }
  if (t.id === 'attUser') { S.ui.attUser = t.value; render(); return; }
  if (t.id === 'cusSt' || t.id === 'cusType' || t.id === 'cusUser') { S.ui[t.id] = t.value; render(); return; }
  if (ds.memMgr) { const id = ds.memMgr; enqueue('members/' + id, () => S.db.doc('members/' + id).update({mgr: t.value})).then(() => toast('تم تحديد المدير المباشر'), err => toast(errMsg(err), 'bad')); return; }
  if (t.type === 'file' && t.closest('#cusF, #caF, #crF')) { const s2 = t.closest('.fld')?.querySelector('.fname'); if (s2) s2.textContent = t.files?.[0]?.name || ''; return; }
  if (t.id === 'attVil') { S.ui.attVil = t.value; render(); return; }
  if (t.form?.id === 'attF') { attRefresh(); }
  if ('vsel' in ds) { const v = S.vils.get(t.value), fm = t.form; if (v && fm) { for (const k of ['gov', 'center']) { const el = $(`[name="f_${k}"]`, fm); if (el && !el.value && v.f?.[k]) { el.value = v.f[k]; if (el.tagName === 'SELECT') ssSync(el); } } const vt = $('[name="f_village"]', fm); if (vt && !vt.value) vt.value = v.f?.name || ''; } return; }
  if (ds.flt !== undefined) { S.ui.flt[ds.flt] = t.value; S.ui.limit = 200; $('#famRes').innerHTML = famResults(); return; }
  if (t.name === 'fam' && t.closest('#peList') && S.pe) { t.checked ? S.pe.sel.add(t.value) : S.pe.sel.delete(t.value); return; }
  if (ds.upload) { const files = [...t.files]; t.value = ''; uploadFiles(curFam(), ds.upload, files); return; }
  if (ds.note !== undefined) { const fid = curFam(), item = ds.note, v = t.value.trim(); if ((S.fams.get(fid)?.study?.[item]?.note || '') === v) return; famUpdate(fid, {study: {[item]: {note: v}}}).then(() => toast('تم حفظ الملاحظة'), err => toast(errMsg(err), 'bad')); return; }
  if (ds.enr) { const fid = ds.fid, pid = ds.enr, s = t.value; famUpdate(fid, {enr: {[pid]: {s}}}, `تغيير حالة الربط ببرنامج «${progName(pid)}» إلى «${s}»`).then(() => toast('تم تحديث الحالة'), err => toast(errMsg(err), 'bad')); return; }
  if (ds.memRole) { const id = ds.memRole; enqueue('members/' + id, () => S.db.doc('members/' + id).update({role: t.value})).then(() => toast('تم تغيير الدور'), err => toast(errMsg(err), 'bad')); return; }
  if (ds.memActive) { const id = ds.memActive; enqueue('members/' + id, () => S.db.doc('members/' + id).update({active: t.checked})).then(() => toast(t.checked ? 'تم تفعيل المستخدم' : 'تم إيقاف المستخدم'), err => toast(errMsg(err), 'bad')); return; }
});
document.addEventListener('toggle', e => { const d = e.target; if (d.matches?.('details[data-cid]')) d.open ? S.ui.critOpen.add(d.dataset.cid) : S.ui.critOpen.delete(d.dataset.cid); }, true);
addEventListener('hashchange', () => { S.sesDirty = false; if (modal.classList.contains('on')) closeModal(); S.ui.limit = 200; if (!S.dirty) S.draft = null; render(); window.scrollTo(0, 0); });

/* ---------- boot ---------- */
function normCfg(raw) {
  const d = {...clone(DEFAULT_CFG), ...clone(raw)}, okK = x => x && typeof x === 'object' && /^[\w-]{1,60}$/.test(String(x.k || ''));
  for (const L of ['familyFields', 'childFields', 'programFields', 'villageFields', 'stages', 'villageStages', 'studyItems', 'enrollStatuses', 'roles', 'villageCriteria', 'guideNotes', 'progTree']) if (!Array.isArray(d[L])) d[L] = clone(DEFAULT_CFG[L]);
  const normF = arr => arr.filter(okK).map(fd => ({...fd, opts: Array.isArray(fd.opts) ? fd.opts.map(String) : []}));
  for (const L of ['familyFields', 'childFields', 'programFields', 'villageFields']) d[L] = normF(d[L]);
  for (const L of ['stages', 'villageStages', 'studyItems', 'roles']) d[L] = d[L].filter(x => x && typeof x === 'object' && x.id);
  d.villageCriteria = d.villageCriteria.filter(c => c && typeof c === 'object' && c.id).map(c => ({...c, fields: normF(Array.isArray(c.fields) ? c.fields : []), rules: (Array.isArray(c.rules) ? c.rules : []).filter(r => r && typeof r === 'object').map(r => ({...r, vals: Array.isArray(r.vals) ? r.vals.map(String) : []}))}));
  d.progTree = d.progTree.filter(t => t && typeof t === 'object' && t.id).map(t => ({...t, n: String(t.n || ''), subs: (Array.isArray(t.subs) ? t.subs : []).filter(s => s && typeof s === 'object' && s.id).map(s => ({...s, n: String(s.n || ''), d: String(s.d || ''), items: Array.isArray(s.items) ? s.items.map(String) : []}))}));
  envFix(d.progTree);
  d.enrollStatuses = d.enrollStatuses.map(String); d.guideNotes = d.guideNotes.map(String);
  d.org = {...clone(DEFAULT_CFG.org), ...(raw && typeof raw.org === 'object' && raw.org ? raw.org : {})};
  if (typeof d.elig !== 'object' || !d.elig) d.elig = clone(DEFAULT_CFG.elig);
  if (typeof d.att !== 'object' || !d.att) d.att = clone(DEFAULT_CFG.att);
  d.roles.forEach(r => { if (r.id === 'admin' && r.p && r.p.fam_lock === undefined) r.p = {...r.p, fam_lock: true}; });
  d.stages.forEach(s => { if (s.lock === undefined && /قبول\s*نها/.test(s.n || '')) s.lock = true; });
  d.cus = {...clone(DEFAULT_CFG.cus), ...(raw && typeof raw.cus === 'object' && raw.cus ? raw.cus : {})};
  for (const k of ['itemCats', 'expCats', 'methods', 'conds']) d.cus[k] = (Array.isArray(d.cus[k]) && d.cus[k].length ? d.cus[k] : DEFAULT_CFG.cus[k]).map(String);
  if (!(Number(raw?.v) >= 2)) {
    const ff = d.familyFields, pick = k => clone(DEFAULT_CFG.familyFields.find(x => x.k === k));
    if (!ff.some(x => x.k === 'vid')) { const gi = ff.findIndex(x => x.k === 'gov'); ff.splice(gi >= 0 ? gi + 1 : ff.length, 0, pick('vid'), ...(ff.some(x => x.k === 'nominated') ? [] : [pick('nominated')])); }
    const acc = d.stages.find(s => s.id === 'accepted'); if (acc && acc.reqVillage === undefined) acc.reqVillage = true;
    const add = {admin: ['vil_view', 'vil_edit', 'vil_decide'], researcher: ['vil_view', 'vil_edit'], committee: ['vil_view', 'vil_decide'], programs: ['vil_view'], viewer: ['vil_view']};
    d.roles.forEach(r => (add[r.id] || []).forEach(k => { r.p = {...(r.p || {})}; if (r.p[k] === undefined) r.p[k] = true; }));
  }
  if (!(Number(raw?.v) >= 3)) {
    const ff = d.familyFields;
    if (!ff.some(x => x.k === 'gender')) { const ni = ff.findIndex(x => x.k === 'name'); ff.splice(ni >= 0 ? ni + 1 : 0, 0, clone(DEFAULT_CFG.familyFields.find(x => x.k === 'gender'))); }
  }
  if (!(Number(raw?.v) >= 4)) {
    const add = {admin: ['att_self', 'att_view'], researcher: ['att_self'], committee: ['att_view']};
    d.roles.forEach(r => (add[r.id] || []).forEach(k => { r.p = {...(r.p || {})}; if (r.p[k] === undefined) r.p[k] = true; }));
    const vf = d.villageFields;
    if (!vf.some(x => x.t === 'geo')) { const ci = vf.findIndex(x => x.k === 'center'); vf.splice(ci >= 0 ? ci + 1 : vf.length, 0, clone(DEFAULT_CFG.villageFields.find(x => x.k === 'loc'))); }
  }
  if (!(Number(raw?.v) >= 5)) {
    const add = {admin: ['cus_self', 'cus_manage'], researcher: ['cus_self'], committee: ['cus_self'], programs: ['cus_self']};
    d.roles.forEach(r => (add[r.id] || []).forEach(k => { r.p = {...(r.p || {})}; if (r.p[k] === undefined) r.p[k] = true; }));
    d.v = 5;
  }
  if (!(Number(raw?.v) >= 6)) {
    const ff = d.familyFields, at = () => { const i = ff.findIndex(x => x.sec === 'ملاحظات الباحث'); return i >= 0 ? i : ff.length; };
    FORM_FIELDS.forEach(fd => { if (!ff.some(x => x.k === fd.k)) ff.splice(at(), 0, clone(fd)); });
    const cf = d.childFields;
    KID_FIELDS.forEach(fd => { if (!cf.some(x => x.k === fd.k)) { const i = cf.findIndex(x => x.k === 'notes'); cf.splice(i >= 0 ? i : cf.length, 0, clone(fd)); } });
    d.v = 6;
  }
  if (!(Number(raw?.v) >= 7)) {
    const add = {admin: ['sess'], researcher: ['sess'], programs: ['sess']};
    d.roles.forEach(r => (add[r.id] || []).forEach(k => { r.p = {...(r.p || {})}; if (r.p[k] === undefined) r.p[k] = true; }));
    d.v = 7;
  }
  if (!(Number(raw?.v) >= 8)) {
    [['familyFields', 'gov'], ['villageFields', 'gov'], ['programFields', 'govs']].forEach(([L, k]) => { const fd = d[L].find(x => x.k === k); if (fd) fd.opts = [...WORK_GOVS]; });
    d.v = 8;
  }
  return d;
}
function decide() {
  if (S.owner) { S.state = 'ready'; return; }
  if (!S.uid) { S.state = 'noid'; return; }
  const m = member(); S.state = !m ? 'denied' : m.active === false ? 'inactive' : 'ready';
}
function mark(k) { S.loaded.add(k); if (['cfg', 'members', 'fams', 'progs', 'vils'].every(x => S.loaded.has(x))) { clearTimeout(S.timer); if (S.state !== 'error') decide(); } soon(); }
async function boot() {
  if (window.OE) OE.rerender = () => soon();
  render();
  const CL = window.claude;
  if (!CL || typeof CL.use !== 'function') { S.state = 'nodb'; render(); return; }
  S.timer = setTimeout(() => { if (S.state === 'loading') { S.state = 'slow'; render(); } }, 10000);
  const [db, user] = await Promise.all([CL.use('db'), CL.use('user')]);
  S.db = db; S.user = user;
  if (!db) { clearTimeout(S.timer); S.state = 'nodb'; render(); return; }
  if (user) { const [id, owner, me, cw] = await Promise.all([user.id(), user.isOwner(), user.me(), user.can('data.write')]); S.uid = id; S.owner = owner; S.me = me; S.canWrite = cw; }
  CL.use('assets').then(a => { S.assets = a; soon(); }, () => {});
  try { S.prj = localStorage.getItem('ok_prj') || ''; } catch {}
  const onErr = e => { clearTimeout(S.timer); S.state = 'error'; S.msg = errMsg(e); render(); };
  const docs = s => new Map(s.docs.map(d => [d.id, d.data()]));
  db.doc('cfg/main').onSnapshot(s => { S.cfg = s.exists ? normCfg(s.data()) : null; if (!S.dirty) S.draft = null; mark('cfg'); }, onErr);
  db.collection('members').onSnapshot(s => { S.members = docs(s); mark('members'); }, onErr);
  db.collection('families').onSnapshot(s => { S.fams = docs(s); mark('fams'); }, onErr);
  db.collection('programs').onSnapshot(s => { S.progs = docs(s); mark('progs'); }, onErr);
  db.collection('villages').onSnapshot(s => { S.vils = docs(s); mark('vils'); }, onErr);
  db.collection('attendance').where('day', '==', dayKey()).onSnapshot(s => { S.attToday = docs(s); soon(); }, () => {});
  db.collection('projects').onSnapshot(s => { S.prjs = docs(s); soon(); }, () => {});
  db.collection('plans').onSnapshot(s => { S.plans = docs(s); soon(); }, () => {});
  db.collection('sessions').onSnapshot(s => { S.ses = docs(s); soon(); }, () => {});
  db.collection('custody').onSnapshot(s => { S.cus = docs(s); S.cusLoaded = true; soon(); }, () => {});
  let ownerSet = false;
  db.doc('cfg/owner').onSnapshot(s => { S.ownerId = s.exists ? s.data().u || null : null; if (S.owner && S.uid && S.ownerId !== S.uid && !ownerSet) { ownerSet = true; db.doc('cfg/owner').set({u: S.uid}).catch(() => {}); } soon(); }, () => {});
  db.collection('requests').onSnapshot(s => { S.reqs = docs(s); soon(); }, () => {});
}
/* ---------- project action plan (خطة العمل) ----------
   Injected into the app's own scope by build-web.mjs. The Khor El-Sadaka (Aswan) project carries the
   3-year plan from «خطة عمل المشروع»: strategic goals per axis → operational goal per year → activities.
   Progress lives in plans/{projectId}: {prj, start: 'YYYY-MM', act: {activityId: {resp, m: [1..12], pct, ev, note, at, by}}}.
   Each strategic goal names the programme categories (tree subs) it belongs to, so programme pages show their goals. */
const PLANS = {[BASE_PRJ]: {
 "name": "خطة عمل مشروع خور الصداقة – أسوان (3 سنوات)",
 "goals": [
  {
   "ax": "econ",
   "n": 1,
   "t": "تحقيق حد أدنى لمتوسط دخل الأسر بقيمة 10,000 جنيه مصري خلال فترة عمل المشروع (3 سنوات)",
   "ops": [
    {
     "id": "e1o1",
     "t": "زيادة دخل أسر أول ثلاث دفعاات ليصل الحد أدنى لمتوسط دخل الأسر لقيمة 6,000 جنيه مصري خلال العام الأول من مشروعات تربية الدواجن",
     "y": 1,
     "acts": [
      {
       "id": "e1o1a1",
       "t": "حصر ودراسة الأسر المستهدفة والمستحقة للمشروع ودراسة دخلها الحالي"
      },
      {
       "id": "e1o1a2",
       "t": "تقسيم الأسر إلى دفعات لمشروع تربية الدواجن وفقاًلجاهزية المكان المخصص للتربية لديها"
      },
      {
       "id": "e1o1a3",
       "t": "بدأ تنفيذ دورات التربية"
      },
      {
       "id": "e1o1a4",
       "t": "بيع الإنتاج لكل دورة وتحساب صافي دخل الدورة"
      },
      {
       "id": "e1o1a5",
       "t": "قياس أثر دورات التربية على الدخل والوصول للمستهدف بالنسبة للأسر في الدفعات الثلاث الأولى."
      }
     ]
    },
    {
     "id": "e1o2",
     "t": "زيادة دخل جميع الأسر المستهدفة ليصل الحد أدنى لمتوسط دخل 70% على الأقل من الأسر لقيمة 10,000 جنيه مصري خلال العام الثاني من مشروعات تربية الدواجن والمشغل",
     "y": 2,
     "acts": [
      {
       "id": "e1o2a1",
       "t": "بدأ مشروع تربية الدواجن لجميع الأسر المستهدفة"
      },
      {
       "id": "e1o2a2",
       "t": "قياس زيادة دخل الأسر من أثر مشروعات تربية الدواجن"
      },
      {
       "id": "e1o2a3",
       "t": "دراسة وتخصيص مكان المشغل"
      },
      {
       "id": "e1o2a4",
       "t": "تجهيز المكان للمشغل"
      },
      {
       "id": "e1o2a5",
       "t": "شراء المعدات والماكينات"
      },
      {
       "id": "e1o2a6",
       "t": "تركيب المعدات والماكينات والتأكد من أنها تعمل بصورة جيدة"
      },
      {
       "id": "e1o2a7",
       "t": "تدريب المستفيدين من أبناء وزوجات الأسر ممن يتناسبون مع متطلبات الحرفة"
      },
      {
       "id": "e1o2a8",
       "t": "بدأ العمل في المشغل بعد دراسة قنوات التسويق والمنتجات المطلوبة"
      },
      {
       "id": "e1o2a9",
       "t": "شراء الخامات المطلوبة للمشغل والتأكد من تخزينها بشكل صحيح"
      },
      {
       "id": "e1o2a10",
       "t": "بدأ الأنتاج في المشغل"
      },
      {
       "id": "e1o2a11",
       "t": "بيع الأوردرات وتسوييق المنتجات"
      },
      {
       "id": "e1o2a12",
       "t": "تخصيص رواتب للعاملين بالمشغل"
      },
      {
       "id": "e1o2a13",
       "t": "قياس نسبة زيادة دخل الأسر بعد بدأ نشاط المشغل"
      }
     ]
    },
    {
     "id": "e1o3",
     "t": "زيادة دخل جميع الأسر المستهدفة ليصل الحد أدنى لمتوسط دخل جميع الأسر لقيمة 10,000 جنيه مصري خلال العام الثالث من مشروعات تربية الدواجن وباقي المشروعات",
     "y": 3,
     "acts": [
      {
       "id": "e1o3a1",
       "t": "دراسة فرص توسع مشروعات تربية الدواجن وتنمية المشروعات للأسر"
      },
      {
       "id": "e1o3a2",
       "t": "تطوير أعمال مشروع المشغل وزيادة عدد العاملين فيه."
      },
      {
       "id": "e1o3a3",
       "t": "دراسة المشروعات الأخرى المتاح تنفيذها في المنطقة."
      },
      {
       "id": "e1o3a4",
       "t": "بدأ تنفيذ باقي المشروعات والتأكد من تسكين الأسر في المشروعات"
      },
      {
       "id": "e1o3a5",
       "t": "دراسة وقياس زيادة دخل الأسر والتأكد من وصولهم إلى الدخل المستهدف"
      }
     ]
    }
   ],
   "id": "e1",
   "subs": [
    "econ_food",
    "econ_voc"
   ]
  },
  {
   "ax": "econ",
   "n": 2,
   "t": "تحقيق الاستدامة والاستقلالية المالية للمشروعات خلال فترة عمل المشروع (3 سنوات)",
   "ops": [
    {
     "id": "e2o1",
     "t": "تحقيق الاستدامة المالية للمشروعات بنسبة 100% بدءاً من العام الأول",
     "y": 1,
     "acts": [
      {
       "id": "e2o1a1",
       "t": "تحقيق معدل دوران مستمر لدورة رأس مال مشروعات تربية الدواجن من أول الدورة الثانية لكل دفعة منتفعين"
      },
      {
       "id": "e2o1a2",
       "t": "دراسة أية تحديات ووضع آلية تعلم للدروس المستفادة لكافة المنتفعين"
      },
      {
       "id": "e2o1a3",
       "t": "دراسة بدائل توفير تغذية لتوفير الأعلاف من خلال خبير زراعي"
      },
      {
       "id": "e2o1a4",
       "t": "بدأ تنفيذ الدراسة على المشروعات القائمة"
      },
      {
       "id": "e2o1a5",
       "t": "قياس النتائج الخاصة بمشروع تصنيع العلاف محلياً"
      }
     ]
    },
    {
     "id": "e2o2",
     "t": "البدأ في تحقيق الاستقلالية المالية والإدارية للمشروعات بنسبة 100% بدءاً من العام الثاني",
     "y": 2,
     "acts": [
      {
       "id": "e2o2a1",
       "t": "دراسة تأسيس وحدة تسويق وبيع لمنتجات مشروعات تربية الدواجن"
      },
      {
       "id": "e2o2a2",
       "t": "البدأ في تأسيس البديل الأفضل لوحدة تسويق وبيع منتجات مشروع تربية الدواجن"
      },
      {
       "id": "e2o2a3",
       "t": "بدأ نشاط وحدة التسويق"
      },
      {
       "id": "e2o2a4",
       "t": "قياس مدى كفاءة عمل وحدة التسويق وتحسين الأداء إذا ظهرت سلبيات في كفائتها"
      },
      {
       "id": "e2o2a5",
       "t": "العمل على الوصول لنسبة 90% على الأقل من االمشروعات تحقق أرباح من خلال الدعم الفني والتدريب المستمر"
      },
      {
       "id": "e2o2a6",
       "t": "تأسيس وحدة دعم إداري للمشروعات (تشكيل الهيكل وتحديد الوظائف والمهام الخاصة بالوحدة)"
      },
      {
       "id": "e2o2a7",
       "t": "تعيين الموظفين المطلوبين للمشروع وبدأ نشاط الوحدة الإدارية"
      }
     ]
    },
    {
     "id": "e2o3",
     "t": "الوصول لتحقيق الاستقلالية المالية والإدارية للمشروعات بنسبة 100% خلال العام الثالث",
     "y": 3,
     "acts": [
      {
       "id": "e2o3a1",
       "t": "البدأ في تشغيل وحدة التسويق لمشروع المشاغل"
      },
      {
       "id": "e2o3a2",
       "t": "تأسيس مشروعات وقفية للإنفاق على الوحدة الإدارية ووحدة التسويق للمشروعات"
      },
      {
       "id": "e2o3a3",
       "t": "تدريب المستفيدات على برامج إدارية لرفع مهارات إدارة المشروعات"
      },
      {
       "id": "e2o3a4",
       "t": "تحديد الجهات الشريكة التي يمكن أن تكون داعمة لتحسين وتوسيع المشروعات"
      },
      {
       "id": "e2o3a5",
       "t": "البدأ في التشبيك وتوقيع بروتوكولات التعاون مع الجهات الشريكة لدعم المشروعات وتحسين أدائها"
      }
     ]
    }
   ],
   "id": "e2",
   "subs": [
    "econ_food",
    "econ_waqf"
   ]
  },
  {
   "ax": "econ",
   "n": 3,
   "t": "توفير مصدر للتغذية الذاتية من منتجات مشروعات التربية والإنتاج الحيواني بنسبة 2% من حجم الإنتاج بدءاً من الشهر الثاني وخلال فترة عمل المشروع (3 سنوات)",
   "ops": [
    {
     "id": "e3o1",
     "t": "توفير مصدر للتغذية الذاتية من منتجات مشروعات التربية والإنتاج الحيواني بنسبة 2% من حجم الإنتاج بدءاً من الشهر الثاني من الدفعات التي تم التنفيذ معها في العام الأول",
     "y": 1,
     "acts": [
      {
       "id": "e3o1a1",
       "t": "حصر حجم قطيع الدواجن لدى كل أسرة من الدفعات التي تم التنفيذ معها"
      },
      {
       "id": "e3o1a2",
       "t": "إخطارهم بالمقنن الخاص بهم عند شرح طريقة التحضين للدواجن"
      },
      {
       "id": "e3o1a3",
       "t": "وضع آلية لمراقبة إلتزام الأسر خلال دورات التربية وذلك بحصر القطعان كل زيارة من المشرفين على المشروع، والتسجيل كل زيارة في النماذج الخاصة بالمراقبة."
      },
      {
       "id": "e3o1a4",
       "t": "تقديم نسب الإلتزام بالمقنن من الاستهلاك والتواصل مع من يتخطى النسب لتوضيح أنه سيتم محاسبته على الفرق"
      }
     ]
    }
   ],
   "id": "e3",
   "subs": [
    "econ_food"
   ]
  },
  {
   "ax": "econ",
   "n": 4,
   "t": "التمويل الذاتي للتوسع في نشاطات المشروعات للأسر بنسبة لا تقل عن 40% من دخل المشروعات سنوياً خلال فترة عمل المشروع.",
   "ops": [
    {
     "id": "e4o1",
     "t": "التمويل الذاتي للتوسع في نشاطات المشروعات للأسر بنسبة لا تقل عن 40% من دخل المشروعات سنوياً خلال فترة عمل المشروع.",
     "y": 0,
     "acts": [
      {
       "id": "e4o1a1",
       "t": "دراسة مالية للمشروعات بمختلف أنواعها بعد الدورة الإنتاجية الأولى"
      },
      {
       "id": "e4o1a2",
       "t": "تحديد الاحتياجات التشغيلية للتوسع في النشاطات للمشروعات"
      },
      {
       "id": "e4o1a3",
       "t": "وضع بدائل توفير هذه الإحتياجات التشغيلية"
      },
      {
       "id": "e4o1a4",
       "t": "تخطيط وحجز الدفعات التي سيتم حجزها تحت حساب توفير الاحتياجات"
      },
      {
       "id": "e4o1a5",
       "t": "شراء الاحتياجات الخاصة بالتوسع للمشروعات"
      },
      {
       "id": "e4o1a6",
       "t": "بدأ تنفيذ اللزيادة والتوسع في نشاطات المشروعات"
      },
      {
       "id": "e4o1a7",
       "t": "قياس نسبة الزيادة في نشاطات المشروع"
      }
     ]
    }
   ],
   "id": "e4",
   "subs": [
    "econ_food",
    "econ_small"
   ]
  },
  {
   "ax": "econ",
   "n": 5,
   "t": "تحقيق التكامل بين مراحل سلاسل القيمة للمشروعات على الأقل في مرحلتين خلال فترة عمل المشروع (3 سنوات).",
   "ops": [
    {
     "id": "e5o1",
     "t": "تحقيق التكامل بين سلاسل القيمة للمشروعات في مرحلتين على الأقل بدءاً من العام الثاني في فترة المشروع",
     "y": 2,
     "acts": [
      {
       "id": "e5o1a1",
       "t": "تحديد سلاسل القيمة للمشروعات التي تم إنشاءها والمزمع إنشائها"
      },
      {
       "id": "e5o1a2",
       "t": "دراسة المراحل الممكن العمل عليها في سلسلة القيمة مع وضع القيمة المضافة لكل مرحلة في سلاسل القيمة"
      },
      {
       "id": "e5o1a3",
       "t": "البدء في تنفيذ مشروعات تكامل سلاسل القيمة"
      },
      {
       "id": "e5o1a4",
       "t": "تقييم نجاح المشروع وكفائته وفقاً لتكلفة المشروع والقيمة المضافة لهذه الوحدات."
      }
     ]
    }
   ],
   "id": "e5",
   "subs": [
    "econ_units"
   ]
  },
  {
   "ax": "social",
   "n": 1,
   "t": "خفض نسبة سوء التغذية لدى نسبة لا تقل عن 60% من الأطفال الذين يعانون من سوء التغذية في الأسر المستفيدة خلال فترة عمل المشروع (3 سنوات).",
   "ops": [
    {
     "id": "s1o1",
     "t": "خفض نسبة سوء التغذية لدى 40% من الأطفال الذين يعانون من سوء التغذية في العام الثاني",
     "y": 2,
     "acts": [
      {
       "id": "s1o1a1",
       "t": "إجراء كشف طبي / تحليل لحصر حالات سوء التغذية لدى أطفال أسر المنتفعين"
      },
      {
       "id": "s1o1a2",
       "t": "وضع برنامج غذائي مع خبير تغذية تراعي الموارد الغذائية المتاحة وفقاً لخطة التنمية الموضوعة في المشروع"
      },
      {
       "id": "s1o1a3",
       "t": "بدأ تنفيذ عملية التغذية وتوعية أولياء الأمور"
      },
      {
       "id": "s1o1a4",
       "t": "قياس وتقييم مدى التطور في تحسين تغذية الأطفال"
      },
      {
       "id": "s1o1a5",
       "t": "التأكد من تحقيق المستهدف للسنة مع رصد التحديات التي واجهت السنة الأولى للهدف"
      }
     ]
    },
    {
     "id": "s1o2",
     "t": "خفض نسبة سوء التغذية لدى 60% من الأطفال الذين يعانون من سوء التغذية في العام الثالث",
     "y": 3,
     "acts": [
      {
       "id": "s1o2a1",
       "t": "إجراء كشف طبي / تحليل للوقوف على الموقف الحالي لحالات سوء التغذية لدى أطفال أسر المنتفعين"
      },
      {
       "id": "s1o2a2",
       "t": "وضع برنامج غذائي مع خبير تغذية يراعي الموارد الغذائية المتاحة وفقاً لخطة التنمية الموضوعة في المشروع"
      },
      {
       "id": "s1o2a3",
       "t": "بدأ تنفيذ عملية التغذية وتوعية أولياء الأمور"
      },
      {
       "id": "s1o2a4",
       "t": "قياس وتقييم مدى التطور في تحسين تغذية الأطفال"
      },
      {
       "id": "s1o2a5",
       "t": "التأكد من تحقيق المستهدف للسنة مع رصد التحديات التي واجهت السنة الثانية والأخيرة للهدف"
      }
     ]
    }
   ],
   "id": "s1",
   "subs": [
    "soc_health"
   ]
  },
  {
   "ax": "social",
   "n": 2,
   "t": "تحقيق نسبة محو أمية القراءة والكتابة بنسبة 100% من الأميين في الأسر المستفيدة.",
   "ops": [
    {
     "id": "s2o1",
     "t": "تقديم خدمة محو الأمية للسيدات والرجال الأميين",
     "y": 0,
     "acts": [
      {
       "id": "s2o1a1",
       "t": "حصر الرجال والسيدات من المستفيدين بالمشروع الذين لا يعرفون القراءة والكتابة أو أحدهما."
      },
      {
       "id": "s2o1a2",
       "t": "بدأ تنظيم المجموعات بما يتوافق مع ظروف الرجال والسيدات."
      },
      {
       "id": "s2o1a3",
       "t": "توفير مكان مناسب لتقديم فصول محو الأمية."
      },
      {
       "id": "s2o1a4",
       "t": "تقديم فصول محو الأمية بشكل منتظم."
      },
      {
       "id": "s2o1a5",
       "t": "قياس تطور الملتحقين في معرفتهم بالقراءة والكتابة"
      }
     ]
    },
    {
     "id": "s2o2",
     "t": "تقديم خدمة تعليم القراءة والكتابة للمتسربين من التعليم و فصول صيفية للطلبة الضعاف في القراءة والكتابة من طلبة المدارس",
     "y": 0,
     "acts": [
      {
       "id": "s2o2a1",
       "t": "حصر الأعداد من المتسربين من التعليم والطلبة الذين لا يجيدون القراءة والكتابة او أحدهما."
      },
      {
       "id": "s2o2a2",
       "t": "تنظيم المجموعات لتتوافق مع مستوياتهم وأعدادهم."
      },
      {
       "id": "s2o2a3",
       "t": "توفير المكان المناسب لتقديم فصول تقوية وفصول صيفية للقراءة والكتابة وفقاً للأعداد والمجموعات المرشحة."
      },
      {
       "id": "s2o2a4",
       "t": "تقديم فصول التقوية بشكل منتظم"
      },
      {
       "id": "s2o2a5",
       "t": "قياس تطور الملتحقين في معرفتهم بالقراءة والكتابة"
      }
     ]
    },
    {
     "id": "s2o3",
     "t": "إنشاء حضانة لتعليم الأطفال وتأهيلهم للدخول للمدرسة بتعليمهم أساسيات القراءة والكتابة",
     "y": 0,
     "acts": [
      {
       "id": "s2o3a1",
       "t": "حصر أعداد الأطفال في المرحلة السنية المستهدفة من 3-5 سنوات"
      },
      {
       "id": "s2o3a2",
       "t": "توفير مكان مناسب للحضانة وتوفير النشاطات والفصول المطلوبة"
      },
      {
       "id": "s2o3a3",
       "t": "شراء المعدات وتجهيزها."
      },
      {
       "id": "s2o3a4",
       "t": "إختيار العاملين بها بشكل يتناسب مع طبيعة النشاط والمكان."
      },
      {
       "id": "s2o3a5",
       "t": "بدأ الدراسة فيها بشكل منتظم."
      },
      {
       "id": "s2o3a6",
       "t": "قياس النجاح وفقاً لمعايير التقييم الموضوعة للحضانة."
      }
     ]
    }
   ],
   "id": "s2",
   "subs": [
    "soc_edu"
   ]
  },
  {
   "ax": "social",
   "n": 3,
   "t": "تقديم منح دراسية مشروطة بالتفوق الدراسي لنسبة 100% من المستحقين للمنح وفقاً للمعايير خلال فترة عمل المشروع (3 سنوات).",
   "ops": [
    {
     "id": "s3o1",
     "t": "تقديم منح دراسية مشروطة بالتفوق الدراسي لنسبة 50% من المستحقين للمنح وفقاً للمعايير خلال العام الأول.",
     "y": 1,
     "acts": [
      {
       "id": "s3o1a1",
       "t": "وضع معايير قبول المتقدمين للمنح الدراسية"
      },
      {
       "id": "s3o1a2",
       "t": "الإعلان عن المنح الدراسية للأسر المستفيدة"
      },
      {
       "id": "s3o1a3",
       "t": "حصر الطلبة المستحقين وفقاً للمعايير"
      },
      {
       "id": "s3o1a4",
       "t": "حصر التكاليف المطلوبة للمنح الدراسية المستحقة"
      },
      {
       "id": "s3o1a5",
       "t": "توفير التكاليف المطلوبة للمنح الدراسية المستحقة"
      },
      {
       "id": "s3o1a6",
       "t": "سداد التكاليف على دفعات وفقاً لإستحقاقها"
      },
      {
       "id": "s3o1a7",
       "t": "قياس مدى التفوق الدراسي للطلبة وفقاً للشروط الموضوعة لضمان استمرار المنحة"
      }
     ]
    },
    {
     "id": "s3o2",
     "t": "تقديم منح دراسية مشروطة بالتفوق الدراسي لنسبة 80% من المستحقين للمنح وفقاً للمعايير خلال العام الثاني.",
     "y": 2,
     "acts": [
      {
       "id": "s3o2a1",
       "t": "حصر الطلبة المستحقين وفقاً للمعايير"
      },
      {
       "id": "s3o2a2",
       "t": "حصر التكاليف المطلوبة للمنح الدراسية المستحقة"
      },
      {
       "id": "s3o2a3",
       "t": "توفير التكاليف المطلوبة للمنح الدراسية المستحقة"
      },
      {
       "id": "s3o2a4",
       "t": "سداد التكاليف على دفعات وفقاً لإستحقاقها"
      },
      {
       "id": "s3o2a5",
       "t": "قياس مدى التفوق الدراسي للطلبة وفقاً للشروط الموضوعة لضمان استمرار المنحة"
      }
     ]
    },
    {
     "id": "s3o3",
     "t": "تقديم منح دراسية مشروطة بالتفوق الدراسي لنسبة 100% من المستحقين للمنح وفقاً للمعايير خلال العام الثالث.",
     "y": 3,
     "acts": [
      {
       "id": "s3o3a1",
       "t": "حصر الطلبة المستحقين وفقاً للمعايير"
      },
      {
       "id": "s3o3a2",
       "t": "حصر التكاليف المطلوبة للمنح الدراسية المستحقة"
      },
      {
       "id": "s3o3a3",
       "t": "توفير التكاليف المطلوبة للمنح الدراسية المستحقة"
      },
      {
       "id": "s3o3a4",
       "t": "سداد التكاليف على دفعات وفقاً لإستحقاقها"
      },
      {
       "id": "s3o3a5",
       "t": "قياس مدى التفوق الدراسي للطلبة وفقاً للشروط الموضوعة لضمان استمرار المنحة"
      }
     ]
    }
   ],
   "id": "s3",
   "subs": [
    "soc_edu"
   ]
  },
  {
   "ax": "social",
   "n": 4,
   "t": "تقديم منح مجانية للتدريب على المهارات المرتبطة بالعمل خلال فترة المشروع وتبدأ من العام الثاني.",
   "ops": [
    {
     "id": "s4o1",
     "t": "إنشاء المركز وتقديم خدمات التدريب على المهارات في العام الثاني من المشروع",
     "y": 2,
     "acts": [
      {
       "id": "s4o1a1",
       "t": "حصر المهارات المطلوب التدريب عليها"
      },
      {
       "id": "s4o1a2",
       "t": "توفير المكان المناسب لتقديم التدريبات مع مراعات التجهيزات المطلوبة"
      },
      {
       "id": "s4o1a3",
       "t": "توفير المدربين أو مقدمي الخدمة لتقديم الدورات المطلوبة"
      },
      {
       "id": "s4o1a4",
       "t": "بدأ التدريب على المهارات وبشكل منتظم"
      },
      {
       "id": "s4o1a5",
       "t": "قياس مدى تطور الملتحقين ببرنامج تطوير المهارات"
      }
     ]
    },
    {
     "id": "s4o2",
     "t": "إستمرار وتحسين خدمات التدريب على المهارات في العام الثالث من المشروع",
     "y": 3,
     "acts": [
      {
       "id": "s4o2a1",
       "t": "وضع خطة لتحسين التدريب على المهارات المطلوبة للطلبة الملتحقين من العام السابق"
      },
      {
       "id": "s4o2a2",
       "t": "وضع خطة لتكرار التدريب الخاص بالعام الماضي للطلبة الجدد."
      },
      {
       "id": "s4o2a3",
       "t": "توفير المدربين أو مقدمي الخدمة لتقديم الدورات المطلوبة مع مراعاة تقييم مدربي العام السابق عند التجديد لهم"
      },
      {
       "id": "s4o2a4",
       "t": "بدأ التدريب على المهارات وبشكل منتظم"
      },
      {
       "id": "s4o2a5",
       "t": "قياس مدى تطور الملتحقين ببرنامج تطوير المهارات"
      }
     ]
    }
   ],
   "id": "s4",
   "subs": [
    "econ_voc"
   ]
  },
  {
   "ax": "social",
   "n": 5,
   "t": "رفع المستوى الثقافي للأسر المستفيدة بنسبة لا تقل عن 50% خلال فترة عمل المشروع (3 سنوات).",
   "ops": [
    {
     "id": "s5o1",
     "t": "رفع المستوى الثقافي لأفراد الأسر المستفيدة بنسبة لا تقل عن 50% خلال العام الأول من المشروع",
     "y": 1,
     "acts": [
      {
       "id": "s5o1a1",
       "t": "حصر القضايا الأكثر تأثيراً على المجتمع المستهدف وأهم الممارسات الخاطئة فيه."
      },
      {
       "id": "s5o1a2",
       "t": "إقامة حلقات تحفيظ للقرءان الكريم وفقاً للفئات السنية ومستوى الحفظ"
      },
      {
       "id": "s5o1a3",
       "t": "عمل جلسات توعية وتثقيف للسيدات بشكل دوري"
      },
      {
       "id": "s5o1a4",
       "t": "قياس الأثر للجلسات التوعوية."
      }
     ]
    },
    {
     "id": "s5o2",
     "t": "رفع المستوى الثقافي لأفراد الأسر المستفيدة بنسبة لا تقل عن 50% خلال العام الثاني من المشروع",
     "y": 2,
     "acts": [
      {
       "id": "s5o2a1",
       "t": "حصر القضايا المتبقية التي لم يتم تغطيتها في السنة الأولى."
      },
      {
       "id": "s5o2a2",
       "t": "استمرار حلقات تحفيظ القرءان الكريم وفقاً للفئات السنية ومستوى الحفظ"
      },
      {
       "id": "s5o2a3",
       "t": "تنظيم مسابقة حفظ القرءان الكريم في رمضان"
      },
      {
       "id": "s5o2a4",
       "t": "استمرار عمل جلسات توعية وتثقيف للسيدات بشكل دوري"
      },
      {
       "id": "s5o2a5",
       "t": "قياس الأثر للجلسات التوعوية."
      }
     ]
    },
    {
     "id": "s5o3",
     "t": "رفع المستوى الثقافي لأفراد الأسر المستفيدة بنسبة لا تقل عن 50% خلال العام الثالث من المشروع",
     "y": 3,
     "acts": [
      {
       "id": "s5o3a1",
       "t": "حصر القضايا المتبقية التي لم يتم تغطيتها في السنة الثانية."
      },
      {
       "id": "s5o3a2",
       "t": "استمرار حلقات تحفيظ القرءان الكريم وفقاً للفئات السنية ومستوى الحفظ"
      },
      {
       "id": "s5o3a3",
       "t": "تنظيم مسابقة حفظ القرءان الكريم في رمضان"
      },
      {
       "id": "s5o3a4",
       "t": "استمرار عمل جلسات توعية وتثقيف للسيدات بشكل دوري"
      },
      {
       "id": "s5o3a5",
       "t": "قياس الأثر للجلسات التوعوية."
      }
     ]
    }
   ],
   "id": "s5",
   "subs": [
    "cul_aware",
    "cul_char",
    "cul_psy"
   ]
  },
  {
   "ax": "social",
   "n": 6,
   "t": "رفع كفاءة جودة المنازل لتصبح مؤهلة للحياة الكريمة بنسبة 100% خلال فترة عمل المشروع (3سنوات).",
   "ops": [
    {
     "id": "s6o1",
     "t": "رفع كفاءة جودة المنازل وإدخال المرافق بنسبة لا تقل عن 60% خلال العام الأول",
     "y": 1,
     "acts": [
      {
       "id": "s6o1a1",
       "t": "حصر المنازل التي تتطلب لصيانة وإعادة تهيئة"
      },
      {
       "id": "s6o1a2",
       "t": "حصر ووصف أعمال رفع الكفاءة والصيانة للمنازل والمرافق المخططة للعام الأول"
      },
      {
       "id": "s6o1a3",
       "t": "الحصول على عروض فنية ومالية لعملية الصيانة ورفع الكفاءة"
      },
      {
       "id": "s6o1a4",
       "t": "البدأ في التنفيذ لنسبة لا تقل عن 60% من المستفيدين"
      },
      {
       "id": "s6o1a5",
       "t": "قياس مستوى جودة التنفيذ وإعداد تقارير عن تحسين مستوى المعيشة"
      }
     ]
    },
    {
     "id": "s6o2",
     "t": "إستكمال ترفيق المنازل للمستفيدين بالمشروع وتحسين بنية المباني بنسبة لا تقل عن 30% في العام الثاني",
     "y": 2,
     "acts": [
      {
       "id": "s6o2a1",
       "t": "حصر المنازل التي تتطلب لصيانة وإعادة تهيئة"
      },
      {
       "id": "s6o2a2",
       "t": "حصر ووصف أعمال رفع الكفاءة والصيانة للمنازل والمرافق المخططة للعام الثاني"
      },
      {
       "id": "s6o2a3",
       "t": "الحصول على عروض فنية ومالية لعملية الصيانة ورفع الكفاءة"
      },
      {
       "id": "s6o2a4",
       "t": "البدأ في التنفيذ لنسبة لا تقل عن 30% من المستفيدين"
      },
      {
       "id": "s6o2a5",
       "t": "قياس مستوى جودة التنفيذ وإعداد تقارير عن تحسين مستوى المعيشة"
      }
     ]
    },
    {
     "id": "s6o3",
     "t": "إستكمال تحسين بنية المباني بنسبة 100% في العام الثالث",
     "y": 3,
     "acts": [
      {
       "id": "s6o3a1",
       "t": "حصر المنازل التي تتطلب لصيانة وإعادة تهيئة"
      },
      {
       "id": "s6o3a2",
       "t": "حصر ووصف أعمال رفع الكفاءة والصيانة للمنازل والمرافق المخططة للعام الثالثة"
      },
      {
       "id": "s6o3a3",
       "t": "الحصول على عروض فنية ومالية لعملية الصيانة ورفع الكفاءة"
      },
      {
       "id": "s6o3a4",
       "t": "البدأ في التنفيذ لنسبة لا تقل عن 100% من المستفيدين"
      },
      {
       "id": "s6o3a5",
       "t": "قياس مستوى جودة التنفيذ وإعداد تقارير عن تحسين مستوى المعيشة"
      }
     ]
    }
   ],
   "id": "s6",
   "subs": [
    "soc_house"
   ]
  },
  {
   "ax": "social",
   "n": 7,
   "t": "سداد ديون الأسر المدينة المتعثرة في السداد وفقاً للمعايير الموضوعة لسداد الديون بنسبة 100% خلال فترة عمل المشروع (3 سنوات).",
   "ops": [
    {
     "id": "s7o1",
     "t": "سداد ديون الحالات المتعثرة في السداد خلال العام الأول من المشروع بنسبة 100%",
     "y": 1,
     "acts": [
      {
       "id": "s7o1a1",
       "t": "حصر الحالات المسحقة لسداد الديون"
      },
      {
       "id": "s7o1a2",
       "t": "حصر قيمة الديون وفقاً لمعايير قبول سداد الديون"
      },
      {
       "id": "s7o1a3",
       "t": "سداد الديون للدائنين أنفسهم وليس للأسر"
      },
      {
       "id": "s7o1a4",
       "t": "الحصول على مخالصات بالديون"
      },
      {
       "id": "s7o1a5",
       "t": "توعية المستفيدين بضرورة وأهمية أن يعمل الشخص على تطوير موارده المالية بدلاً من الاستدانة."
      }
     ]
    }
   ],
   "id": "s7",
   "subs": [
    "soc_aid"
   ]
  },
  {
   "ax": "env",
   "n": 1,
   "t": "زراعة حد أدنى 4 شجرات مثمرة لكل منزل من منازل الأسر المستفيدة خلال فترة عمل المشروع (3 سنوات).",
   "ops": [
    {
     "id": "v1o1",
     "t": "زراعة 4 شجرات مثمرة على الأقل لكل منزل من منازل الأسر المستفيدة خلال العام الأول",
     "y": 1,
     "acts": [
      {
       "id": "v1o1a1",
       "t": "دراسة الجدوى الفنية والاقتصادية لأنواع الأشجار المناسبة للمنطقة والمناخ"
      },
      {
       "id": "v1o1a2",
       "t": "حصر المنازل وتحديد الأماكن المطلوب زراعتها"
      },
      {
       "id": "v1o1a3",
       "t": "تجهيز التربة والأدوات المطلوبة للتشجير"
      },
      {
       "id": "v1o1a4",
       "t": "الحصول على الشتلات من مصادر موثوق فيها"
      },
      {
       "id": "v1o1a5",
       "t": "زراعة الأشجار وتوثيق وقت الزراعة ومشاركة العائلات المستهدفة"
      },
      {
       "id": "v1o1a6",
       "t": "متابعة نمو الأشجار ورعايتها الدورية"
      }
     ]
    }
   ],
   "id": "v1",
   "subs": [
    "env_trees"
   ]
  },
  {
   "ax": "env",
   "n": 2,
   "t": "التحول للطاقة النظيفة والمتجددة لسبة 100% من منازل الأسر المستفيدة خلال فترة عمل المشروع (3 سنوات).",
   "ops": [
    {
     "id": "v2o1",
     "t": "التحول للطاقة النظيفة المتجددة لنسبة 30% من منازل الأسر المستفيدة خلال العام الثاني والتأكد من جدوى المبادرة",
     "y": 2,
     "acts": [
      {
       "id": "v2o1a1",
       "t": "دراسة إشتراطات الجهات الحكومية كالمحافظة ووزارة الكهرباء"
      },
      {
       "id": "v2o1a2",
       "t": "تحقيق الإشتراطات إذا كانت متاحة وممكنة التحقيق"
      },
      {
       "id": "v2o1a3",
       "t": "حصر الحالات الأكثر إحتياجاً للكهرباء والتي تعاني من إنقطاع أو تذبذب في التيار"
      },
      {
       "id": "v2o1a4",
       "t": "الحصول على عروض أسعار مناسبة ومقارنة الأسعار"
      },
      {
       "id": "v2o1a5",
       "t": "تمويل المجموعة الأولى ذات الأولوية العالية"
      },
      {
       "id": "v2o1a6",
       "t": "تركيب وحدات الطاقة الشمسة وتشغيلها"
      },
      {
       "id": "v2o1a7",
       "t": "تقييم التجربة وتحديد العائد على الاستثمار وقياس مدى تحقيق المستهدف"
      }
     ]
    },
    {
     "id": "v2o2",
     "t": "التحول للطاقة النظيفة المتجددة لنسبة 100% من منازل الأسر المستفيدة خلال العام الثالث في حال ثبوت جدوى المبادرة",
     "y": 3,
     "acts": [
      {
       "id": "v2o2a1",
       "t": "حصر الحالات المتبقية من الفئات المستهدفة في المشروع"
      },
      {
       "id": "v2o2a2",
       "t": "الحصول على عروض أسعار مناسبة ومقارنة الأسعار"
      },
      {
       "id": "v2o2a3",
       "t": "تمويل المجموعة الثانية من مستفيدي المشروع ذات الأولوية الأقل"
      },
      {
       "id": "v2o2a4",
       "t": "تركيب وحدات الطاقة الشمسة وتشغيلها"
      },
      {
       "id": "v2o2a5",
       "t": "تقييم التجربة وتحديد العائد على الاستثمار وقياس مدى تحقيق المستهدف"
      }
     ]
    }
   ],
   "id": "v2",
   "subs": [
    "env_energy"
   ]
  },
  {
   "ax": "env",
   "n": 3,
   "t": "دعم زراعة 50% من الخضروات المطلوبة لاحتياجات الأسر المستفيدة خلال فترة عمل المشروع.",
   "ops": [
    {
     "id": "v3o1",
     "t": "دعم زراعة 30% من الخضروات المطلوبة لاحتياجات الأسر المستفيدة خلال فترة عمل المشروع خلال العام الثاني.",
     "y": 2,
     "acts": [
      {
       "id": "v3o1a1",
       "t": "حصر السلة الغذائية للأسر المطلوبة لتذيتهم والمواسم الخاصة والكميات المطلوبة (دراسة زراعية مكتملة)."
      },
      {
       "id": "v3o1a2",
       "t": "إستشارة خبير زراعي في كيفية إستزراع مساحات محدودة حول المنازل"
      },
      {
       "id": "v3o1a3",
       "t": "وضع الاشتراطات المطلوبة لاستزاع المساحات المخططة حول المنازل"
      },
      {
       "id": "v3o1a4",
       "t": "تجهيز التربة وفقاً للاشتراطات الموضوعة من الخبير الزراعي."
      },
      {
       "id": "v3o1a5",
       "t": "توفير الشتلات في الفترة الزمنية المطلوبة للزراعة"
      },
      {
       "id": "v3o1a6",
       "t": "الزراعة ووضع الأسمدة البلدية."
      },
      {
       "id": "v3o1a7",
       "t": "تنفيذ برنامج الرعاية وفقاً لما هو موضوع من الخبير الزراعي"
      },
      {
       "id": "v3o1a8",
       "t": "الحصاد في الوقت المناسب للمنتجات الزراعية."
      },
      {
       "id": "v3o1a9",
       "t": "حساب نسبة توفير المزروعات للسلة الغذائية للأسر وتقييم التجربة"
      }
     ]
    },
    {
     "id": "v3o2",
     "t": "دعم زراعة 50% من الخضروات المطلوبة لاحتياجات الأسر المستفيدة خلال فترة عمل المشروع خلال العام الثالث.",
     "y": 3,
     "acts": [
      {
       "id": "v3o2a1",
       "t": "حصر فجوة السلة الغذائية للأسر وفقاً للمخطط في العام السابق."
      },
      {
       "id": "v3o2a2",
       "t": "إستشارة خبير زراعي في كيفية إستزراع مساحات محدودة حول المنازل"
      },
      {
       "id": "v3o2a3",
       "t": "تخطيط زيادة الرقعة المنزرعة وبدأ التجهيز لزيادة المحاصيل"
      },
      {
       "id": "v3o2a4",
       "t": "توفير الشتلات في الفترة الزمنية المطلوبة للزراعة"
      },
      {
       "id": "v3o2a5",
       "t": "الزراعة ووضع الأسمدة البلدية."
      },
      {
       "id": "v3o2a6",
       "t": "تنفيذ برنامج الرعاية وفقاً لما هو موضوع من الخبير الزراعي"
      },
      {
       "id": "v3o2a7",
       "t": "الحصاد في الوقت المناسب للمنتجات الزراعية."
      },
      {
       "id": "v3o2a8",
       "t": "حساب نسبة توفير المزروعات للسلة الغذائية للأسر وتقييم التجربة"
      }
     ]
    }
   ],
   "id": "v3",
   "subs": [
    "env_home"
   ]
  }
 ]
}};
const PLAN_AX = {econ: 'الاقتصادي', social: 'الاجتماعي', env: 'البيئي'};
const PLAN_Y = {0: 'طول فترة المشروع', 1: 'العام الأول', 2: 'العام الثاني', 3: 'العام الثالث'};
const MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const planFor = prj => PLANS[prj] || null;
const planDoc = prj => (S.plans && S.plans.get(prj)) || {};
const planCanEdit = () => S.owner || can('prog_manage') || isPM();
const planActs = P => P.goals.flatMap(g => g.ops.flatMap(o => o.acts.map(a => ({...a, g, o}))));
const planRec = (prj, aid) => planDoc(prj).act?.[aid] || {};
const avgPct = acts => acts.length ? acts.reduce((s, a) => s + (+a.pct || 0), 0) / acts.length : 0;
function planMonthDate(start, y, m) { if (!start) return null; const [Y, M] = start.split('-').map(Number); const d = new Date(Y, M - 1 + (Math.max(y, 1) - 1) * 12 + (m - 1), 1); return d; }
function planLate(prj, a) {
  const d = planDoc(prj), r = planRec(prj, a.id); if (!d.start || !(r.m || []).length || (+r.pct || 0) >= 100) return false;
  const last = planMonthDate(d.start, a.o.y, Math.max(...r.m)); if (!last) return false;
  return new Date(last.getFullYear(), last.getMonth() + 1, 1) <= new Date();
}
function planStats(prj, acts) {
  const recs = acts.map(a => ({...a, ...planRec(prj, a.id)}));
  return {n: acts.length, pct: avgPct(recs), done: recs.filter(r => (+r.pct || 0) >= 100).length, late: acts.filter(a => planLate(prj, a)).length, resp: recs.filter(r => r.resp).length};
}
const pctB = v => `<span class="mini">${meter(v)}<b>${Math.round(v)}٪</b></span>`;
const subName = id => { for (const t of C().progTree || []) for (const s of t.subs || []) if (s.id === id) return s.n; return ''; };

function planMonths(prj, a) {
  const r = planRec(prj, a.id), on = new Set(r.m || []), st = planDoc(prj).start, late = planLate(prj, a);
  return `<span style="display:inline-grid;grid-template-columns:repeat(12,14px);gap:2px;direction:rtl" aria-label="الشهور">${Array.from({length: 12}, (_, i) => {
    const m = i + 1, d = planMonthDate(st, a.o.y, m), t = d ? `${MON[d.getMonth()]} ${d.getFullYear()}` : `الشهر ${m}`;
    return `<span title="${esc(t)}" style="height:14px;border-radius:3px;background:${on.has(m) ? (late ? '#c0533d' : (+r.pct || 0) >= 100 ? '#2e7d4f' : 'var(--pri)') : 'var(--soft)'}"></span>`;
  }).join('')}</span>`;
}

function pagePlan() {
  if (!can('prog_view')) return deny();
  const prj = curPrj(), P = planFor(prj);
  if (!P) return `<div class="empty"><h3>مفيش خطة عمل للمشروع ده</h3><p>خطة العمل متاحة لمشروع خور الصداقة – أسوان. <a href="#programs">رجوع للبرامج</a></p></div>`;
  const d = planDoc(prj), ce = planCanEdit(), ax = S.ui.planAx || '', y = +(S.ui.planY || 0), q = String(S.ui.planQ || '').trim();
  const all = planActs(P), tot = planStats(prj, all);
  const goals = P.goals.filter(g => !ax || g.ax === ax);
  const actOk = a => (!y || a.o.y === y || a.o.y === 0) && (!q || a.t.includes(q) || String(planRec(prj, a.id).resp || '').includes(q));
  const startTxt = d.start ? `${MON[+d.start.split('-')[1] - 1]} ${d.start.split('-')[0]}` : '';
  const yrs = [1, 2, 3].map(n => { const s = planMonthDate(d.start, n, 1), e = planMonthDate(d.start, n, 12); return s ? `${PLAN_Y[n]}: ${MON[s.getMonth()]} ${s.getFullYear()} ← ${MON[e.getMonth()]} ${e.getFullYear()}` : ''; }).filter(Boolean);
  const chip = (v, l, cur, k) => `<button type="button" class="pick ${String(cur) === String(v) ? 'on' : ''}" data-act="plan-f" data-k="${k}" data-v="${esc(v)}">${l}</button>`;
  const table = (o, g) => {
    const acts = o.acts.map(a => ({...a, g, o})).filter(actOk); if (!acts.length) return '';
    return `<div class="tw"><table class="stack"><thead><tr><th>م</th><th>النشاط</th><th>المسئول</th><th>الشهور (1 ← 12)</th><th>نسبة الإنجاز</th><th>أدلة التحقق</th>${ce ? '<th></th>' : ''}</tr></thead><tbody>${acts.map(a => {
      const r = planRec(prj, a.id), n = a.id.split('a').pop();
      return `<tr><td>${num(n)}</td><td class="strong" style="min-width:240px">${esc(a.t)}${planLate(prj, a) ? ' <span class="tag" style="background:#fbe3dd;color:#9a3412">متأخر</span>' : ''}${r.note ? `<br><small class="mute">${esc(r.note)}</small>` : ''}</td><td>${esc(r.resp || '—')}</td><td>${planMonths(prj, a)}</td><td class="nowrap">${pctB(+r.pct || 0)}</td><td style="max-width:220px">${r.ev ? esc(r.ev) : '<span class="mute">—</span>'}</td>${ce ? `<td><button type="button" class="btn sm ghost" data-act="plan-edit" data-aid="${esc(a.id)}">تحديث</button></td>` : ''}</tr>`;
    }).join('')}</tbody></table></div>`;
  };
  const body = goals.map(g => {
    const st = planStats(prj, g.ops.flatMap(o => o.acts.map(a => ({...a, g, o})))), ops = g.ops.filter(o => !y || o.y === y || o.y === 0);
    const inner = ops.map(o => { const t = table(o, g); if (!t) return ''; const os = planStats(prj, o.acts.map(a => ({...a, g, o}))); return `<div style="margin-top:14px"><div class="setlh" style="align-items:flex-start"><span class="tag">${PLAN_Y[o.y]}</span><p style="margin:0;flex:1"><b>الهدف التشغيلي:</b> ${esc(o.t)}</p>${pctB(os.pct)}</div>${t}</div>`; }).join('');
    if (!inner) return '';
    const open = q || (S.ui.planOpen && S.ui.planOpen.has(g.id));
    return `<details class="panel" id="plan-${esc(g.id)}" data-plang="${esc(g.id)}" style="margin-bottom:12px" ${open ? 'open' : ''}><summary style="cursor:pointer;list-style:none"><div class="setlh" style="align-items:flex-start"><span class="no">${num(g.n)}</span><div style="flex:1"><p class="mute" style="margin:0 0 4px;font-size:13px">الهدف الاستراتيجي — المحور ${PLAN_AX[g.ax]} · ${num(ops.length)} هدف تشغيلي · ${num(st.n)} نشاط <span style="color:var(--pri)">${open ? '▲ إخفاء الأنشطة' : '▼ عرض الأنشطة'}</span></p><h3 style="font-size:17px;margin:0">${esc(g.t)}</h3></div><div style="text-align:center">${pctB(st.pct)}<small class="mute">${num(st.done)} من ${num(st.n)} نشاط مكتمل${st.late ? ` · <b style="color:#9a3412">${num(st.late)} متأخر</b>` : ''}</small></div></div></summary>
      <div class="chips" style="margin-top:8px">${g.subs.map(s => subName(s) ? `<a class="tag" href="#programs" style="text-decoration:none">${esc(subName(s))}</a>` : '').join('')}</div>${inner}</details>`;
  }).join('');
  const axCard = k => { const s = planStats(prj, all.filter(a => a.g.ax === k)); return `<div class="kpi"><b>${Math.round(s.pct)}٪</b><span>المحور ${PLAN_AX[k]} (${num(P.goals.filter(g => g.ax === k).length)} أهداف)</span></div>`; };
  return `<a class="back" href="#programs">→ البرامج</a>
  <div class="phead"><div><h1>خطة عمل المشروع</h1><p class="sub">${esc(P.name)} · ${num(P.goals.length)} هدف استراتيجي · ${num(P.goals.reduce((n, g) => n + g.ops.length, 0))} هدف تشغيلي · ${num(all.length)} نشاط${startTxt ? ` · بداية المشروع: ${esc(startTxt)}` : ''}</p></div>${ce ? `<button class="btn" data-act="plan-start">${d.start ? 'تعديل بداية المشروع' : 'تحديد بداية المشروع'}</button>` : ''}</div>
  ${!d.start ? `<p class="note">حددي شهر بداية المشروع علشان الشهور من 1 لـ 12 في كل سنة تتحول لتواريخ فعلية، ويظهر المتأخر من الأنشطة.</p>` : `<p class="mute" style="margin:-6px 0 12px;font-size:14px">${yrs.map(esc).join(' · ')}</p>`}
  <div class="kpis"><div class="kpi"><b>${Math.round(tot.pct)}٪</b><span>إجمالي الإنجاز</span></div><div class="kpi"><b>${num(tot.done)} / ${num(tot.n)}</b><span>أنشطة مكتملة</span></div><div class="kpi"><b style="color:${tot.late ? '#9a3412' : 'inherit'}">${num(tot.late)}</b><span>أنشطة متأخرة</span></div><div class="kpi"><b>${num(tot.resp)} / ${num(tot.n)}</b><span>أنشطة ليها مسئول</span></div></div>
  <div class="kpis">${['econ', 'social', 'env'].map(axCard).join('')}</div>
  <p class="mute" style="margin:6px 0 0;font-size:14px">اضغط على أي هدف علشان تفتح أنشطته وتحدّث المسئول والشهور ونسبة الإنجاز وأدلة التحقق.</p>
  <div class="panel" style="margin:14px 0;display:grid;gap:10px"><div class="chips"><b style="margin-inline-end:6px">المحور:</b>${chip('', 'الكل', ax, 'planAx')}${chip('econ', 'الاقتصادي', ax, 'planAx')}${chip('social', 'الاجتماعي', ax, 'planAx')}${chip('env', 'البيئي', ax, 'planAx')}</div>
    <div class="chips"><b style="margin-inline-end:6px">السنة:</b>${chip(0, 'كل السنين', y, 'planY')}${chip(1, 'العام الأول', y, 'planY')}${chip(2, 'العام الثاني', y, 'planY')}${chip(3, 'العام الثالث', y, 'planY')}</div>
    <label class="fld" style="max-width:420px"><span class="lab">بحث في الأنشطة أو المسئول</span><input type="search" id="planQ" value="${esc(q)}" placeholder="مثلاً: الدواجن، محو الأمية، اسم المسئول"></label></div>
  ${body || '<div class="empty"><h3>مفيش أنشطة بالفلتر ده</h3></div>'}`;
}

function planProgPanel(p) {
  const prj = prjOf(p), P = planFor(prj); if (!P) return '';
  const cat = progCat(p), goals = P.goals.filter(g => g.subs.includes(cat)); if (!goals.length) return '';
  return `<section class="panel" style="margin-top:22px"><h2>أهداف خطة العمل المرتبطة</h2><p class="mute" style="margin:-4px 0 10px;font-size:14px">من خطة عمل المشروع (3 سنوات). اضغط على الهدف علشان تشوف أنشطته وتحدّث الإنجاز.</p>
    <div style="display:grid;gap:10px">${goals.map(g => { const st = planStats(prj, g.ops.flatMap(o => o.acts.map(a => ({...a, g, o})))); return `<a class="panel" href="#plan" data-act="plan-go" data-g="${esc(g.id)}" style="text-decoration:none;color:inherit;display:flex;gap:12px;align-items:center;margin:0"><div style="flex:1"><small class="mute">الهدف ${num(g.n)} — المحور ${PLAN_AX[g.ax]} · ${g.ops.map(o => PLAN_Y[o.y]).filter((v, i, a) => a.indexOf(v) === i).join('، ')}</small><div class="strong">${esc(g.t)}</div></div><div style="text-align:center">${pctB(st.pct)}<small class="mute">${num(st.done)}/${num(st.n)} نشاط</small></div></a>`; }).join('')}</div></section>`;
}

function planSubLine(subId) {
  const prj = curPrj(), P = planFor(prj); if (!P) return '';
  const goals = P.goals.filter(g => g.subs.includes(subId)); if (!goals.length) return '';
  const st = planStats(prj, goals.flatMap(g => g.ops.flatMap(o => o.acts.map(a => ({...a, g, o})))));
  return `<p style="margin:0;font-size:14px"><a href="#plan" data-act="plan-go" data-g="${esc(goals[0].id)}">خطة العمل: ${goals.map(g => 'الهدف ' + PLAN_AX[g.ax] + ' ' + num(g.n)).join('، ')}</a> · إنجاز ${Math.round(st.pct)}٪ · ${num(st.done)}/${num(st.n)} نشاط</p>`;
}

async function planSave(prj, patch) {
  const ref = S.db.doc('plans/' + prj);
  if (S.plans && S.plans.has(prj)) return enqueue('plans/' + prj, () => ref.update({...patch, up: Date.now()}));
  const base = {prj, act: {}, start: '', at: Date.now(), by: S.uid, up: Date.now()};
  const merged = {...base, ...patch, act: {...(patch.act || {})}};
  return enqueue('plans/' + prj, () => ref.set(merged));
}

function planOpenEdit(aid) {
  const prj = curPrj(), P = planFor(prj), a = planActs(P).find(x => x.id === aid); if (!a) return;
  const r = planRec(prj, aid), on = new Set(r.m || []), st = planDoc(prj).start;
  const names = [...new Set([...S.members.keys()].map(u => who(u).replace(/<[^>]+>/g, '')).filter(Boolean))];
  openModal(`<form id="planF" novalidate>${mh('تحديث النشاط')}
    <p class="mute" style="margin:0 0 4px;font-size:13px">الهدف ${num(a.g.n)} — المحور ${PLAN_AX[a.g.ax]} · ${PLAN_Y[a.o.y]}</p><p style="margin:0 0 12px"><b>${esc(a.t)}</b></p>
    <div class="grid">
      <label class="fld w"><span class="lab">المسئول</span><input name="resp" list="planResp" value="${esc(r.resp || '')}" placeholder="اسم الشخص أو الجهة"><datalist id="planResp">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist></label>
      <fieldset class="fld w" style="border:0;padding:0;margin:0"><span class="lab">الشهور اللي النشاط هيتنفذ فيها (${PLAN_Y[a.o.y]})</span>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px;margin-top:6px">${Array.from({length: 12}, (_, i) => { const m = i + 1, d = planMonthDate(st, a.o.y, m); return `<label class="pick" style="justify-content:flex-start;gap:6px"><input type="checkbox" name="m" value="${m}" ${on.has(m) ? 'checked' : ''}> ${m}${d ? ` <small class="mute">${MON[d.getMonth()]} ${String(d.getFullYear()).slice(2)}</small>` : ''}</label>`; }).join('')}</div></fieldset>
      <label class="fld"><span class="lab">نسبة الإنجاز</span><select name="pct">${[0, 10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 100].map(v => `<option value="${v}" ${(+r.pct || 0) === v ? 'selected' : ''}>${v}٪</option>`).join('')}</select></label>
      <label class="fld w"><span class="lab">أدلة التحقق</span><textarea name="ev" rows="2" placeholder="كشوف، صور، تقارير، فواتير…">${esc(r.ev || '')}</textarea></label>
      <label class="fld w"><span class="lab">ملاحظات</span><textarea name="note" rows="2">${esc(r.note || '')}</textarea></label>
    </div><p class="formerr" id="planErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">حفظ</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`, true);
  $('#planF').onsubmit = async e => {
    e.preventDefault(); const fm = e.target, err = $('#planErr');
    const rec = {resp: fv(fm, 'resp').trim(), m: [...fm.querySelectorAll('[name="m"]:checked')].map(x => +x.value), pct: +fv(fm, 'pct') || 0, ev: fv(fm, 'ev').trim(), note: fv(fm, 'note').trim(), at: Date.now(), by: S.uid};
    $('[type=submit]', fm).disabled = true;
    try { await planSave(prj, {act: {[aid]: rec}}); closeModal(); toast('اتحفظ'); render(); }
    catch (x) { err.textContent = errMsg(x); $('[type=submit]', fm).disabled = false; }
  };
}

{
  const basePageProgram = pageProgram;
  pageProgram = id => { const h = basePageProgram(id), d = S.progs.get(id); return d && can('prog_view') && progInScope({id, ...d}) ? h + planProgPanel({id, ...d}) : h; };
  Object.assign(ACT, {
    'plan-f': b => { S.ui[b.dataset.k] = b.dataset.v; render(); },
    'plan-go': b => { S.ui.planAx = ''; S.ui.planY = 0; S.ui.planQ = ''; const g = b.dataset.g; (S.ui.planOpen = S.ui.planOpen || new Set()).add(g); if (location.hash === '#plan') { render(); setTimeout(() => document.getElementById('plan-' + g)?.scrollIntoView({block: 'start'}), 80); } else { S.ui.planGo = g; location.hash = 'plan'; } },
    'plan-edit': b => planOpenEdit(b.dataset.aid),
    'plan-start': () => {
      const prj = curPrj(), cur = planDoc(prj).start || '';
      openModal(`<form id="planS" novalidate>${mh('بداية المشروع')}<p class="mute" style="margin:0 0 12px">أول شهر في العام الأول من المشروع. الشهور من 1 لـ 12 في كل سنة هتتحسب منه.</p>
        <label class="fld"><span class="lab">شهر البداية</span><input type="month" name="start" value="${esc(cur)}"></label><p class="formerr" id="planSErr"></p>
        <footer class="mf"><button class="btn pri" type="submit">حفظ</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`);
      $('#planS').onsubmit = async e => { e.preventDefault(); const v = fv(e.target, 'start'); if (!/^\d{4}-\d{2}$/.test(v)) { $('#planSErr').textContent = 'اختاري الشهر.'; return; } try { await planSave(prj, {start: v}); closeModal(); toast('اتحفظت بداية المشروع'); render(); } catch (x) { $('#planSErr').textContent = errMsg(x); } };
    },
  });
  // remember which goals are open across re-renders
  document.addEventListener('toggle', e => { const g = e.target?.dataset?.plang; if (!g) return; S.ui.planOpen = S.ui.planOpen || new Set(); if (e.target.open) S.ui.planOpen.add(g); else S.ui.planOpen.delete(g); }, true);
  // search box: filter as you type without losing focus
  document.addEventListener('input', e => { if (e.target && e.target.id === 'planQ') { S.ui.planQ = e.target.value; clearTimeout(S.ui.planT); S.ui.planT = setTimeout(() => { const pos = e.target.selectionStart; render(); const i = $('#planQ'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch {} } }, 250); } });
  // after navigating to #plan from a programme, scroll to its goal
  addEventListener('hashchange', () => { if (location.hash === '#plan' && S.ui.planGo) { const g = S.ui.planGo; S.ui.planGo = null; setTimeout(() => document.getElementById('plan-' + g)?.scrollIntoView({block: 'start'}), 120); } });
}

/* ---------- women's awareness lectures (structured programme + pre/post scale) ----------
   Injected into the app's own scope by build-web.mjs. A session that carries `lec` is one lecture of
   a ready-made programme: its page shows the lecture's content, attendance of the registered women,
   and a 5-question pre/post scale per woman, scored from a fixed key (no researcher judgement).
   Answers: s.ans.pre[key] / s.ans.post[key] = {a: {qid: letter}, s, n, note, at, by}
   Scores (out of 5, so the existing averages and the programme table keep working): s.pre[key], s.post[key]. */
const LEC_PROGS = {q1: {
 "name": "المحاضرات التوعوية للسيدات والأمهات – الربع الأول",
 "desc": "12 محاضرة توعوية للسيدات والأمهات في الأسر المستفيدة، محاضرة كل أسبوع لمدة 90 دقيقة، بتجمع بين مهارات حياتية عملية وبين التمكين النفسي. الأثر بيتقاس بمقياس قبلي وبعدي لكل سيدة (5 أسئلة لكل محاضرة بمفتاح تصحيح ثابت).",
 "lectures": [
  {
   "no": 1,
   "t": "أكل صحي بأقل تكلفة: تغذية الطفل والأسرة",
   "week": 1,
   "lecturer": "أخصائية تغذية (خبير التغذية المذكور في الخطة)",
   "goal": "خفض سوء التغذية + زراعة الخضروات",
   "qs": [
    {
     "id": "1.1",
     "type": "k",
     "q": "ايه ممكن يكون علامة إن الطفل عنده أنيميا؟",
     "opts": [
      {
       "k": "a",
       "t": "كحة وزكام كتير"
      },
      {
       "k": "b",
       "t": "شحوب في الوش وخمول"
      },
      {
       "k": "c",
       "t": "عطش وشرب مية كتير"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "b"
    },
    {
     "id": "1.2",
     "type": "k",
     "q": "إمتى أنسب وقت يشرب فيه الطفل الشاي؟",
     "opts": [
      {
       "k": "a",
       "t": "مع الأكل"
      },
      {
       "k": "b",
       "t": "قبل الأكل بشوية"
      },
      {
       "k": "c",
       "t": "بعد الأكل بساعة"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "c"
    },
    {
     "id": "1.3",
     "type": "k",
     "q": "أنهي أكلة من دول فيها حديد أكتر؟",
     "opts": [
      {
       "k": "a",
       "t": "العدس"
      },
      {
       "k": "b",
       "t": "الرز"
      },
      {
       "k": "c",
       "t": "البطاطس"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "a"
    },
    {
     "id": "1.4",
     "type": "o",
     "q": "لما فلوس الأكل تكون محدودة، الناس ليهم آراء مختلفة. رأيك أقرب لأنهي؟",
     "opts": [
      {
       "k": "a",
       "t": "نجيب اللي يشبّع زي العيش والرز وبس"
      },
      {
       "k": "b",
       "t": "نسيب جزء ولو صغير لبيض أو فول أو عدس للعيال كل يوم"
      },
      {
       "k": "c",
       "t": "اللحمة والبيض للعيال في المناسبات"
      },
      {
       "k": "d",
       "t": "مش متأكدة"
      }
     ],
     "key": "b"
    },
    {
     "id": "1.5",
     "type": "p",
     "q": "العيال الصغيرين في البيت أكلوا إيه امبارح؟",
     "opts": [
      {
       "k": "a",
       "t": "عيش ورز أو بطاطس بس"
      },
      {
       "k": "b",
       "t": "لبن وبسكويت أو حلويات بس"
      },
      {
       "k": "c",
       "t": "فيه بيض أو فول أو عدس أو لحمة أو فراخ"
      },
      {
       "k": "n",
       "t": "مافيش أطفال صغيرين"
      }
     ],
     "key": "c"
    }
   ],
   "aim": "أن تعرف الأم علامات سوء التغذية وتجهّز وجبات متوازنة من موارد البيت والمشروع.",
   "why": "خطة المشروع تستهدف خفض سوء التغذية لدى 60% من الأطفال المصابين، و13 طفلاً أقل من 6 سنوات في الأسر. ومشروع الدواجن يخصص 2% من الإنتاج للتغذية الذاتية.",
   "axes": [
    "علامات سوء التغذية والأنيميا عند الطفل: الشحوب، الخمول، ضعف التركيز، توقف الوزن.",
    "الطبق المتوازن بالبلدي: نشويات + بروتين (بيض، فول، عدس) + خضار وفاكهة.",
    "بروتين رخيص كل يوم: بيضة أو طبق فول أو عدس للطفل كل يوم أحسن من أكلة غالية مرة في الأسبوع.",
    "مصادر الحديد الرخيصة: العدس والفول والعسل الأسود والورقيات مع الليمون، وتأخير الشاي ساعة بعد الأكل.",
    "الرضاعة الطبيعية وأكل الطفل من بعد 6 شهور.",
    "خضار من البيت: زراعة جرجير وملوخية وطماطم في أصص أو صفائح، تمهيداً لهدف الأشجار المثمرة."
   ],
   "act": "«سوق الأكل»: كروت مصورة لأطعمة بأسعارها، وكل مجموعة تكوّن يوم أكل كامل لأسرة من 5 أفراد بميزانية محددة.",
   "msgs": "بيضة كل يوم للطفل. الشاي بعد الأكل بساعة مش معاه. الطبق الملون أحسن من الطبق الغالي.",
   "quick": "اذكري علامتين لأنيميا الطفل. هل الشاي مع الأكل مفيد؟ اذكري مصدرين رخيصين للبروتين.",
   "note": ""
  },
  {
   "no": 2,
   "t": "بيت نضيف ومياه آمنة: الوقاية من النزلات المعوية والطفيليات",
   "week": 2,
   "lecturer": "طبيبة أو ممرضة من الوحدة الصحية",
   "goal": "خفض سوء التغذية + رفع المستوى الثقافي",
   "qs": [
    {
     "id": "2.1",
     "type": "k",
     "q": "لو طفل جاله إسهال، إيه اللي يتعمل؟",
     "opts": [
      {
       "k": "a",
       "t": "يبطّل أكل لحد ما يخف"
      },
      {
       "k": "b",
       "t": "يشرب محلول ويكمل أكل ورضاعة"
      },
      {
       "k": "c",
       "t": "ياخد مضاد حيوي على طول"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "b"
    },
    {
     "id": "2.2",
     "type": "k",
     "q": "غسيل الإيدين بيشيل الجراثيم أكتر لما يكون إزاي؟",
     "opts": [
      {
       "k": "a",
       "t": "بالمية والصابون"
      },
      {
       "k": "b",
       "t": "بالمية السخنة لوحدها"
      },
      {
       "k": "c",
       "t": "بالمية وننشفهم في فوطة"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "a"
    },
    {
     "id": "2.3",
     "type": "k",
     "q": "أحسن طريقة نحفظ بيها مية الشرب في البيت؟",
     "opts": [
      {
       "k": "a",
       "t": "جركن مفتوح عشان تتهوى"
      },
      {
       "k": "b",
       "t": "أي وعاء نضيف من غير غطا"
      },
      {
       "k": "c",
       "t": "وعاء مغطى ونغرف بكوب مخصص"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "c"
    },
    {
     "id": "2.4",
     "type": "o",
     "q": "في موضوع مكان الفراخ، الناس ليهم آراء مختلفة. رأيك أقرب لأنهي؟",
     "opts": [
      {
       "k": "a",
       "t": "تنام جوه البيت عشان تبقى في أمان"
      },
      {
       "k": "b",
       "t": "يكون ليها مكان بعيد عن النوم والأكل"
      },
      {
       "k": "c",
       "t": "أي مكان مادام بننضف وراها"
      },
      {
       "k": "d",
       "t": "مش متأكدة"
      }
     ],
     "key": "b"
    },
    {
     "id": "2.5",
     "type": "p",
     "q": "آخر مرة حضّرتي فيها أكل، غسلتي إيدك قبلها إزاي؟",
     "opts": [
      {
       "k": "a",
       "t": "بالمية والصابون"
      },
      {
       "k": "b",
       "t": "بالمية بس"
      },
      {
       "k": "c",
       "t": "ما غسلتهاش"
      }
     ],
     "key": "a"
    }
   ],
   "aim": "خفض النزلات المعوية والطفيليات عند الأطفال، لأنها سبب مباشر لسوء التغذية.",
   "why": "16 من 17 أسرة تعتمد على الترنش أو الخزان الأرضي للصرف، و10 أسر توصيل المياه عندها غير رسمي، وده بيزود فرص تلوث المياه.",
   "axes": [
    "غسيل الأيدي بالصابون: قبل الأكل وتحضيره وبعد الحمام وبعد التعامل مع الطيور.",
    "تخزين مياه الشرب: جركن نضيف مغطى، وغرفة بكوب مخصص، وتنظيف الخزان دورياً.",
    "الترنش والحشرات: إبعاد الأطفال عن فتحاته، وتغطيته، ومكافحة الذباب.",
    "الإسهال عند الطفل: محلول معالجة الجفاف، والاستمرار في الأكل والرضاعة، وعلامات الخطر اللي تستدعي الوحدة الصحية فوراً.",
    "الديدان والطفيليات: العلامات، وأهمية العلاج الدوري من الوحدة الصحية.",
    "حظيرة الطيور مش جوه أوضة النوم: النظافة اليومية لمكان المشروع وغسيل الأيدي بعده."
   ],
   "act": "تجربة «الجراثيم اللي مش بنشوفها»: دقيق أو جليتر على الأيدي ثم الغسيل بالمية فقط مقابل المية والصابون. وتدريب عملي على تحضير محلول معالجة الجفاف من الكيس.",
   "msgs": "الصابون أرخص من الدوا. الطفل اللي عنده إسهال يشرب ويأكل. الطيور ليها مكان والأولاد ليهم مكان.",
   "quick": "امتى نغسل إيدينا؟ إزاي نخزن مية الشرب؟ إيه أول حاجة نعملها لطفل عنده إسهال؟",
   "note": ""
  },
  {
   "no": 3,
   "t": "الأمان في البيت: الكهرباء والغاز وحوادث الأطفال",
   "week": 3,
   "lecturer": "مهندس كهرباء متطوع أو الحماية المدنية",
   "goal": "رفع كفاءة المنازل",
   "qs": [
    {
     "id": "3.1",
     "type": "k",
     "q": "لو شميتي ريحة غاز في البيت، إيه أول حاجة تتعمل؟",
     "opts": [
      {
       "k": "a",
       "t": "نولّع كبريت نعرف التسريب منين"
      },
      {
       "k": "b",
       "t": "ننوّر النور وندوّر"
      },
      {
       "k": "c",
       "t": "نقفل الأنبوبة ونفتح الشبابيك"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "c"
    },
    {
     "id": "3.2",
     "type": "k",
     "q": "لو حد اتحرق، إيه أول حاجة نحطها على الحرق؟",
     "opts": [
      {
       "k": "a",
       "t": "معجون أسنان"
      },
      {
       "k": "b",
       "t": "مية جارية فاترة مدة طويلة"
      },
      {
       "k": "c",
       "t": "زبدة أو زيت"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "b"
    },
    {
     "id": "3.3",
     "type": "k",
     "q": "رقم الإسعاف في مصر كام؟",
     "opts": [
      {
       "k": "a",
       "t": "123"
      },
      {
       "k": "b",
       "t": "122"
      },
      {
       "k": "c",
       "t": "180"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "a"
    },
    {
     "id": "3.4",
     "type": "o",
     "q": "في موضوع المشترك والكهربا، الناس ليهم آراء مختلفة. رأيك أقرب لأنهي؟",
     "opts": [
      {
       "k": "a",
       "t": "مافيش مشكلة طالما مافيش ريحة حريق"
      },
      {
       "k": "b",
       "t": "مشترك واحد كويس يكفي أجهزة البيت"
      },
      {
       "k": "c",
       "t": "كل جهاز كبير محتاج مخرج لوحده"
      },
      {
       "k": "d",
       "t": "مش متأكدة"
      }
     ],
     "key": "c"
    },
    {
     "id": "3.5",
     "type": "p",
     "q": "أنبوبة الغاز محطوطة فين؟ (والباحثة تتأكد بعينها لو ينفع)",
     "opts": [
      {
       "k": "a",
       "t": "مكان فيه شباك أو تهوية"
      },
      {
       "k": "b",
       "t": "مكان مقفول من غير تهوية"
      },
      {
       "k": "c",
       "t": "جوه دولاب أو تحت الرخامة"
      }
     ],
     "key": "a"
    }
   ],
   "aim": "تقليل حوادث الحريق والصعق والحروق في البيوت.",
   "why": "16 من 17 أسرة توصيل الكهرباء عندها بالممارسة أو غير رسمي، وأسرة على الأقل استدانت بعد ماس كهربائي أتلف الثلاجة وما فيها. وكل البيوت تستخدم أنبوبة الغاز، وبعض الأسقف صاج أو جريد.",
   "axes": [
    "الوصلات والمشترك: عدم تحميل أجهزة كتير على مخرج واحد، والأسلاك المكشوفة، وتغطية البرايز من الأطفال.",
    "أنبوبة الغاز: الوقوف المعتدل، التهوية، الكشف عن التسريب بالمية والصابون مش بالكبريت، وغلق المحبس بالليل.",
    "الحريق: إزاي نطفي حريق زيت (غطا مش مية)، وإزاي نخرج الأولاد بسرعة.",
    "الإسعافات الأولية للحروق: مية جارية فاترة لمدة 20 دقيقة، ومن غير معجون أسنان ولا زبدة.",
    "حوادث الأطفال: الأدوية والمنظفات بعيد عن متناولهم، والطبخ بعيد عنهم.",
    "أرقام الطوارئ: الإسعاف 123 والمطافي 180، وتعليقها في البيت.",
    "تقنين العدادات: الطريق الرسمي والمساعدة اللي ممكن المشروع يقدمها ضمن هدف رفع كفاءة المنازل."
   ],
   "act": "«لف على البيت»: صورة لبيت فيه 10 أخطاء أمان، والسيدات يكتشفوها. ثم تدريب عملي على كشف تسريب الغاز بالصابون.",
   "msgs": "الغاز بالصابون مش بالكبريت. الحرق مية جارية 20 دقيقة. المشترك المحمّل حريق مستني.",
   "quick": "إزاي نكشف تسريب الغاز؟ إيه أول إسعاف للحرق؟ اذكري رقم الإسعاف.",
   "note": ""
  },
  {
   "no": 4,
   "t": "بكرة بإيدينا: من «المكتوب» للتخطيط",
   "week": 4,
   "lecturer": "أخصائية نفسية أو اجتماعية + سيدة ناجحة من المنطقة + واعظة",
   "goal": "رفع المستوى الثقافي + الاستدامة المالية",
   "qs": [
    {
     "id": "4.1",
     "type": "k",
     "q": "معنى «اعقلها وتوكل» إيه؟",
     "opts": [
      {
       "k": "a",
       "t": "نسيب كل حاجة على ربنا من غير ما نعمل حاجة"
      },
      {
       "k": "b",
       "t": "نعمل اللي علينا ونتوكل على ربنا"
      },
      {
       "k": "c",
       "t": "نعمل اللي علينا ومالناش دعوة بالباقي"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "b"
    },
    {
     "id": "4.2",
     "type": "k",
     "q": "لو عايزة توصلي لحاجة كبيرة زي تجهيز أوضة للعيال، إيه أول خطوة؟",
     "opts": [
      {
       "k": "a",
       "t": "نستنى لما ييجي مبلغ كبير مرة واحدة"
      },
      {
       "k": "b",
       "t": "نستلف المبلغ كله"
      },
      {
       "k": "c",
       "t": "نقسمها لخطوات صغيرة لكل واحدة معاد"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "c"
    },
    {
     "id": "4.3",
     "type": "k",
     "q": "لو معاكي 100 جنيه زيادة، أنهي اختيار بيفيد الأسرة أكتر على المدى البعيد؟",
     "opts": [
      {
       "k": "a",
       "t": "نحطهم في جمعية أو في المشروع"
      },
      {
       "k": "b",
       "t": "نشتري حاجة للبيت النهارده"
      },
      {
       "k": "c",
       "t": "نعمل بيهم عزومة"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "a"
    },
    {
     "id": "4.4",
     "type": "o",
     "q": "في موضوع الظروف الصعبة، الناس ليهم آراء مختلفة. رأيك أقرب لأنهي؟",
     "opts": [
      {
       "k": "a",
       "t": "ده نصيبنا ومافيش حاجة تغيره"
      },
      {
       "k": "b",
       "t": "الظروف صعبة بس نقدر نغير حاجات بإيدينا"
      },
      {
       "k": "c",
       "t": "التغيير بييجي من بره بس (حكومة أو جمعيات)"
      },
      {
       "k": "d",
       "t": "مش متأكدة"
      }
     ],
     "key": "b"
    },
    {
     "id": "4.5",
     "type": "p",
     "q": "عندك هدف للشهور الجاية للبيت أو للعيال؟",
     "opts": [
      {
       "k": "a",
       "t": "أيوه، وبدأت أول خطوة فيه"
      },
      {
       "k": "b",
       "t": "نفسي بس ما بدأتش"
      },
      {
       "k": "c",
       "t": "لأ، بنعيش يوم بيوم"
      }
     ],
     "key": "a"
    }
   ],
   "aim": "أن تشوف السيدة إن عندها قدرة تغير جزء من ظروفها، وتحط هدف صغير بخطوات وموعد.",
   "why": "7 من 9 أسر مدينة استدانت لشراء أجهزة أو تجهيز بالقسط، وأغلب الدخل يومي غير ثابت، وده بيخلي التفكير في النهارده بس. ومشروع التمكين محتاج سيدة بتفكر في الدورة الجاية مش في البيعة الجاية.",
   "axes": [
    "مراجعة النجاحات: كل سيدة تفتكر حاجة نجحت فيها قبل كده ولو صغيرة (عدّت أزمة، ربت ولاد، حاجة طبقتها من المحاضرات اللي فاتت).",
    "«اعقلها وتوكل»: التوكل مع الأخذ بالأسباب، والفرق بينه وبين الاستسلام. تقدمه واعظة موثوقة.",
    "الحاجات اللي في إيدي والحاجات اللي مش في إيدي: دايرتين، ونركز مجهودنا في الأولى.",
    "النهارده ولا بكرة: ليه جنيه متحوش النهارده بيفرق أكتر من حاجة نشتريها فوراً.",
    "هدف في 3 خطوات: هدف صغير لشهر واحد، وأول خطوة الأسبوع ده.",
    "أحلامنا لولادنا: لحد فين نحب يوصلوا، وإيه الخطوة اللي نقدر نعملها."
   ],
   "act": "«سلم الهدف»: رسمة سلم من 3 درجات، كل سيدة تحط هدفها فوق برسمة أو كلمة، وكل درجة خطوة بموعد، وتاخد الورقة معاها. وسيدة من المنطقة غيرت ظروفها تحكي قصتها 10 دقائق.",
   "msgs": "اعقلها وتوكل. الخطوة الصغيرة أحسن من الحلم الكبير الواقف. الجنيه اللي بيستنى بيكبر.",
   "quick": "الأسئلة 4.1–4.5 في المقياس.",
   "note": "مافيش لوم على القسط أو الدين اللي حصل، والهدف اللي السيدة تختاره يكون هدفها هي مش اقتراح الميسرة. الأهداف تتسجل والمشرف يسأل عنها في الزيارة الجاية، والمحاضرتين 5 و7 بيرجعوا لها."
  },
  {
   "no": 5,
   "t": "ميزانية البيت: الادخار والخروج من دائرة الديون",
   "week": 5,
   "lecturer": "أخصائية اقتصاد منزلي أو ميسرة المؤسسة",
   "goal": "سداد الديون + الاستدامة المالية",
   "qs": [
    {
     "id": "5.1",
     "type": "k",
     "q": "جهاز تمنه كاش 6,000 جنيه، وعند التاجر بقسط 500 جنيه في الشهر لمدة 15 شهر. القسط كده يبقى:",
     "opts": [
      {
       "k": "a",
       "t": "أرخص من الكاش"
      },
      {
       "k": "b",
       "t": "نفس تمن الكاش"
      },
      {
       "k": "c",
       "t": "أغلى من الكاش"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "c"
    },
    {
     "id": "5.2",
     "type": "k",
     "q": "إمتى أنسب وقت نقسم فيه فلوس الشهر على المصاريف؟",
     "opts": [
      {
       "k": "a",
       "t": "أول ما الفلوس تيجي"
      },
      {
       "k": "b",
       "t": "في نص الشهر"
      },
      {
       "k": "c",
       "t": "لما الفلوس تقرب تخلص"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "a"
    },
    {
     "id": "5.3",
     "type": "k",
     "q": "الجمعية بين الجيران، اللي بتقبضيها في دورك، تعتبر:",
     "opts": [
      {
       "k": "a",
       "t": "دين عليه فايدة"
      },
      {
       "k": "b",
       "t": "طريقة تحويش من غير فايدة"
      },
      {
       "k": "c",
       "t": "قرض من البنك"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "b"
    },
    {
     "id": "5.4",
     "type": "o",
     "q": "لو البيت محتاج جهاز والفلوس مش كفاية، الناس ليهم آراء مختلفة. رأيك أقرب لأنهي؟",
     "opts": [
      {
       "k": "a",
       "t": "نحوّش الأول ونشتري لما الفلوس تكمل"
      },
      {
       "k": "b",
       "t": "ناخده قسط من التاجر على طول"
      },
      {
       "k": "c",
       "t": "نستلف من القرايب ونشتري"
      },
      {
       "k": "d",
       "t": "مش متأكدة"
      }
     ],
     "key": "a"
    },
    {
     "id": "5.5",
     "type": "p",
     "q": "مصروف البيت بيمشي عندكم إزاي؟",
     "opts": [
      {
       "k": "a",
       "t": "بنصرف لحد ما الفلوس تخلص — ب) بنقسم الفلوس على البنود أو بنكتبها — ج) بنصرف وبنستلف لما تخلص"
      }
     ],
     "key": "b"
    }
   ],
   "aim": "أن تخطط الأم مصروف الشهر، وتفرّق بين الاحتياج والرغبة، وتعرف تكلفة الشراء بالقسط من التاجر.",
   "why": "9 أسر مدينة، والدائن غالباً تاجر. وأغلب الديون لتجهيز البنات للجواز وشراء أجهزة كهربائية بالتقسيط. ومتوسط الدخل حوالي 3,000 جنيه شهرياً، وأغلبه دخل يومي غير ثابت.",
   "axes": [
    "ميزانية الظرف: تقسيم الفلوس أول ما تيجي على ظروف (أكل، علاج، مدارس، فواتير، طوارئ).",
    "الدخل غير الثابت: إزاي نحوّش من الأيام الحلوة للأيام الواقفة.",
    "القسط الحقيقي: نحسب سوا الجهاز بالكاش كام وبالقسط من التاجر كام، والفرق ده بيروح فين.",
    "الجمعية كادخار آمن: شروطها، وإزاي ما تتحولش لدين جديد.",
    "قبل ما أستلف: ثلاث أسئلة (محتاجاه فعلاً؟ هسدد منين؟ فيه بديل؟).",
    "دخل المشروع مش مصروف البيت: فصل فلوس الدواجن عن مصروف البيت، ونسبة الـ 40% المخصصة للتوسع حسب خطة المشروع."
   ],
   "act": "«شهر أم محمد»: حالة افتراضية لأسرة دخلها 3,000 جنيه ومصاريفها مكتوبة بالصور، والمجموعات توزع الفلوس على الظروف وتلاقي مكان للادخار حتى لو 50 جنيه.",
   "msgs": "الفلوس تتقسم أول ما تيجي مش آخر الشهر. التقسيط من التاجر بيكلف أكتر من التمن. فلوس المشروع رأس مال مش مصروف.",
   "quick": "هل بتكتبي مصروف البيت؟ الشراء بالقسط من التاجر أرخص ولا أغلى؟ ليه نفصل فلوس المشروع؟",
   "note": ""
  },
  {
   "no": 6,
   "t": "مشروعي في بيتي: من الكتكوت للمكسب",
   "week": 6,
   "lecturer": "مشرف مشروع الدواجن + طبيب بيطري",
   "goal": "متوسط دخل 10,000 جنيه + التغذية الذاتية 2%",
   "qs": [
    {
     "id": "6.1",
     "type": "k",
     "q": "مكسب دورة الفراخ الصافي بيتحسب إزاي؟",
     "opts": [
      {
       "k": "a",
       "t": "فلوس البيع كلها"
      },
      {
       "k": "b",
       "t": "فلوس البيع ناقص الكتاكيت والعلف والعلاج"
      },
      {
       "k": "c",
       "t": "فلوس البيع ناقص تمن الكتاكيت بس"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "b"
    },
    {
     "id": "6.2",
     "type": "k",
     "q": "لو طير في المشروع ظهر عليه تعب، إيه اللي يتعمل؟",
     "opts": [
      {
       "k": "a",
       "t": "نستنى يومين ونشوف"
      },
      {
       "k": "b",
       "t": "ندبحه وناكله"
      },
      {
       "k": "c",
       "t": "نعزله ونبلغ المشرف"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "c"
    },
    {
     "id": "6.3",
     "type": "k",
     "q": "فلوس بيع إنتاج المشروع المفروض تروح فين؟",
     "opts": [
      {
       "k": "a",
       "t": "جزء يرجع للمشروع وجزء للبيت"
      },
      {
       "k": "b",
       "t": "كلها لمصروف البيت"
      },
      {
       "k": "c",
       "t": "كلها تترد للمؤسسة"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "a"
    },
    {
     "id": "6.4",
     "type": "o",
     "q": "في موضوع إدارة مشروع الفراخ، الناس ليهم آراء مختلفة. رأيك أقرب لأنهي؟",
     "opts": [
      {
       "k": "a",
       "t": "محتاج حد متعلم يديره"
      },
      {
       "k": "b",
       "t": "ده شغل الراجل والست بتساعد"
      },
      {
       "k": "c",
       "t": "الست تقدر تديره وتكسب منه"
      },
      {
       "k": "d",
       "t": "مش متأكدة"
      }
     ],
     "key": "c"
    },
    {
     "id": "6.5",
     "type": "p",
     "q": "بيع الفراخ ومصاريفها بيتسجلوا؟",
     "opts": [
      {
       "k": "a",
       "t": "أيوه في دفتر أو على الموبايل"
      },
      {
       "k": "b",
       "t": "ساعات لما نفتكر"
      },
      {
       "k": "c",
       "t": "لأ مش بيتسجلوا"
      },
      {
       "k": "n",
       "t": "المشروع لسه ما بدأش"
      }
     ],
     "key": "a"
    }
   ],
   "aim": "تجهيز السيدة نفسياً وعملياً لإدارة مشروع الدواجن كمشروع مش كتربية بيت.",
   "why": "15 أسرة طلبت تربية دواجن، و11 من 13 أسرة تم تقييمها «تحتاج تأهيل أولاً». وأغلب السيدات ما أخدوش تدريب قبل كده. الهدف الاقتصادي في الخطة: متوسط دخل 6,000 جنيه في السنة الأولى و10,000 بنهاية المشروع.",
   "axes": [
    "الفرق بين «بربي فراخ» و«عندي مشروع»: التسجيل، الحساب، الالتزام.",
    "حساب الدورة: تمن الكتاكيت والعلف والعلاج، مقابل البيع، يطلع الصافي.",
    "دفتر بسيط بالصور والعلامات للي ما بتقراش: كام طير دخل، كام نفق، كام اتباع.",
    "الأمراض والنفوق: علامات الطير العيان، العزل، والاتصال بالمشرف فوراً.",
    "المقنن الغذائي (2%): حق الأسرة في الأكل من الإنتاج، وليه أي زيادة عليه بتتحسب.",
    "البيع والتسويق: وحدة التسويق في المشروع، والسعر العادل."
   ],
   "act": "لعبة «دورة كاملة»: كل مجموعة تاخد كروت (كتاكيت، علف، علاج، نفوق، بيع) وتحسب المكسب، وفي الآخر تيجي كارت مفاجأة (وباء، غلا علف) وتتصرف.",
   "msgs": "اللي مش مكتوب مش محسوب. المشرف أول واحد يعرف لو فيه طير عيان. المكسب يتقسم: جزء للبيت وجزء يرجع للمشروع.",
   "quick": "إزاي تحسبي صافي الدورة؟ إيه تعملي لو طير عيان؟ إيه هو المقنن بتاعك؟",
   "note": ""
  },
  {
   "no": 7,
   "t": "إيد على إيد: من الاعتماد على المساعدة للمشاركة",
   "week": 7,
   "lecturer": "ميسرة المؤسسة + أخصائية اجتماعية",
   "goal": "الاستقلالية المالية والإدارية + رفع المستوى الثقافي",
   "qs": [
    {
     "id": "7.1",
     "type": "k",
     "q": "مجموعة الادخار بين الستات بتفيد في إيه؟",
     "opts": [
      {
       "k": "a",
       "t": "تحويش وسلفة وقت الأزمة من غير تاجر"
      },
      {
       "k": "b",
       "t": "سلفة بفايدة زي البنك"
      },
      {
       "k": "c",
       "t": "مالهاش فايدة غير القعدة"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "a"
    },
    {
     "id": "7.2",
     "type": "k",
     "q": "لو عندك مشكلة في خدمة زي المدرسة أو الوحدة الصحية، إيه الأنفع؟",
     "opts": [
      {
       "k": "a",
       "t": "نسكت عشان محدش هيسمعنا"
      },
      {
       "k": "b",
       "t": "نتخانق مع الموظف"
      },
      {
       "k": "c",
       "t": "نروح للمسؤول أو نكتب شكوى رسمية"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "c"
    },
    {
     "id": "7.3",
     "type": "k",
     "q": "الفرق بين المساعدة والتمكين إيه؟",
     "opts": [
      {
       "k": "a",
       "t": "مافيش فرق، الاتنين فلوس"
      },
      {
       "k": "b",
       "t": "التمكين إن الأسرة يبقى ليها دخل ومهارة بتاعتها"
      },
      {
       "k": "c",
       "t": "التمكين مساعدة أكبر من المؤسسة"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "b"
    },
    {
     "id": "7.4",
     "type": "o",
     "q": "في موضوع المساعدات الشهرية، الناس ليهم آراء مختلفة. رأيك أقرب لأنهي؟",
     "opts": [
      {
       "k": "a",
       "t": "نفضل على المساعدات لأنها مضمونة"
      },
      {
       "k": "b",
       "t": "شغل الست بره البيت مش مناسب"
      },
      {
       "k": "c",
       "t": "المساعدة كويسة لحد ما يبقى لنا دخل من شغلنا"
      },
      {
       "k": "d",
       "t": "مش متأكدة"
      }
     ],
     "key": "c"
    },
    {
     "id": "7.5",
     "type": "p",
     "q": "في آخر 3 شهور، شاركتي في أي نشاط جماعي غير المحاضرات (جمعية، اجتماع مدرسة، لجنة، نشاط في المؤسسة)؟",
     "opts": [
      {
       "k": "a",
       "t": "لأ"
      },
      {
       "k": "b",
       "t": "أيوه"
      },
      {
       "k": "c",
       "t": "مش فاكرة"
      }
     ],
     "key": "b"
    }
   ],
   "aim": "أن تفرق السيدة بين المساعدة المؤقتة والتمكين، وتعرف تتعامل مع المؤسسات، وتبدأ تشارك في عمل جماعي.",
   "why": "خطة المشروع هدفها استقلالية مالية وإدارية كاملة للمشروعات في السنة التالتة، وده ما يحصلش لو الأسرة شايفة المشروع مساعدة من المؤسسة. والأسر حالياً معتمدة بدرجة كبيرة على تكافل وكرامة والمساعدات.",
   "axes": [
    "المساعدة والتمكين: المساعدة بتسند البيت فترة، والتمكين بيخلي للأسرة دخل ومهارة بتاعتها.",
    "المشروع بتاعي: مين بيقرر، ومين بيتحمل المسؤولية، وإيه اللي هيفضل بعد المؤسسة ما تمشي.",
    "مجموعة ادخار بين الستات: إزاي تتعمل، وقواعدها، وإزاي تبقى بديل للتاجر وقت الأزمة.",
    "صوتنا مسموع: إزاي نروح المدرسة أو الوحدة الصحية ونطلب حقنا أو نشتكي بالطريقة الرسمية.",
    "لجنة سيدات للمشروع: اقتراح باختيار 2–3 سيدات يمثلوا المجموعة مع المؤسسة.",
    "مراجعة الأهداف: نرجع لأهداف محاضرة «بكرة بإيدينا» (4)، وكل سيدة تقول خطوة عملتها وخطوة جاية."
   ],
   "act": "«العصاية»: عصاية واحدة بتتكسر بسهولة وحزمة عصايات ما بتتكسرش، وبعدين السيدات يتفقوا على قواعد مجموعة ادخار تجريبية لمدة 3 شهور.",
   "msgs": "المساعدة سند، والمشروع رجلين. إيد لوحدها ما تصفقش. اللي ما يسألش ما ياخدش حقه.",
   "quick": "الأسئلة 7.1–7.5 في المقياس.",
   "note": "الكلام عن المساعدات يكون من غير ما السيدة تحس إنها هتتشال منها: تكافل وكرامة حقها طول ما هي مستحقة. مجموعة الادخار اختيارية، والمؤسسة ما تمسكش فلوسها."
  },
  {
   "no": 8,
   "t": "تعليم ولادنا: المتابعة ومنع التسرب",
   "week": 8,
   "lecturer": "أخصائي اجتماعي مدرسي",
   "goal": "محو الأمية + المنح الدراسية + الحضانة",
   "qs": [
    {
     "id": "8.1",
     "type": "k",
     "q": "أنهي حاجة من دول ممكن تكون أول علامة إن الطفل ممكن يسيب المدرسة؟",
     "opts": [
      {
       "k": "a",
       "t": "الغياب كتير"
      },
      {
       "k": "b",
       "t": "إنه بيلعب كتير"
      },
      {
       "k": "c",
       "t": "إنه بينام بدري"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "a"
    },
    {
     "id": "8.2",
     "type": "k",
     "q": "الأم اللي ما بتقراش تقدر تتابع مذاكرة ولادها إزاي؟",
     "opts": [
      {
       "k": "a",
       "t": "ما تقدرش، دي مهمة المدرسة"
      },
      {
       "k": "b",
       "t": "تسأل كل يوم وتبص في الكشكول وتروح المدرسة"
      },
      {
       "k": "c",
       "t": "تجيب لهم درس خصوصي وخلاص"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "b"
    },
    {
     "id": "8.3",
     "type": "k",
     "q": "المشروع بيقدم إيه للأطفال من 3 لـ 5 سنين؟",
     "opts": [
      {
       "k": "a",
       "t": "منح جامعية"
      },
      {
       "k": "b",
       "t": "فصول محو أمية"
      },
      {
       "k": "c",
       "t": "حضانة"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "c"
    },
    {
     "id": "8.4",
     "type": "o",
     "q": "لو ولد البيت محتاجه يشتغل وهو لسه في المدرسة، الناس ليهم آراء مختلفة. رأيك أقرب لأنهي؟",
     "opts": [
      {
       "k": "a",
       "t": "يسيب المدرسة ويشتغل"
      },
      {
       "k": "b",
       "t": "يكمل تعليمه حتى لو البيت محتاج"
      },
      {
       "k": "c",
       "t": "يكمل لحد الإعدادية وبس"
      },
      {
       "k": "d",
       "t": "مش متأكدة"
      }
     ],
     "key": "b"
    },
    {
     "id": "8.5",
     "type": "p",
     "q": "آخر مرة سألتي فيها عن حضور ولادك أو مستواهم في المدرسة كانت إمتى؟",
     "opts": [
      {
       "k": "a",
       "t": "الأسبوع ده أو اللي قبله"
      },
      {
       "k": "b",
       "t": "من شهر أو أكتر"
      },
      {
       "k": "c",
       "t": "ما سألتش"
      },
      {
       "k": "n",
       "t": "مافيش ولاد في المدرسة"
      }
     ],
     "key": "a"
    }
   ],
   "aim": "أن تتابع الأم تعليم أولادها حتى لو هي ما اتعلمتش، وتعرف الخدمات التعليمية في المشروع.",
   "why": "في الأسر 71 طفلاً، ومسجل 6 حالات تسرب أو انقطاع بسبب الظروف الاقتصادية أو العمل المبكر أو المرض. والمشروع بيقدم فصول تقوية ومحو أمية وحضانة ومنح للمتفوقين. وحوالي 70% من الأمهات نفسهم أميات أو متسربات، فالمحاضرة بتركز على متابعة من غير قراءة، وبتشجع الأمهات على فصول محو الأمية في المشروع.",
   "axes": [
    "الأم الأمية تقدر تتابع: تسأل، تشوف الكشكول، تحضر مجلس الأمناء، تكافئ.",
    "علامات الخطر قبل التسرب: الغياب المتكرر، الكره المفاجئ للمدرسة، التنمر.",
    "العمل المبكر: مكسب النهارده مقابل خسارة العمر.",
    "خدمات المشروع: فصول التقوية والصيف، الحضانة لسن 3-5، المنح المشروطة بالتفوق، ومحو أمية للأمهات.",
    "روتين المذاكرة في بيت صغير: ركن ثابت، وقت ثابت، بعيد عن التلفزيون."
   ],
   "act": "«جدول أسبوع»: كل أم تعمل جدول بسيط بالرسوم لمتابعة ابن واحد، وتعرضه على جارتها.",
   "msgs": "السؤال اليومي «عملت إيه في المدرسة؟» متابعة. الغياب أول علامة. التعليم هو المشروع الأطول عمراً.",
   "quick": "اذكري علامتين للخطر قبل التسرب. إيه الخدمات التعليمية اللي المشروع بيقدمها؟ إزاي تتابعي الواجب لو مش بتقري؟",
   "note": ""
  },
  {
   "no": 9,
   "t": "التربية الإيجابية: نربي من غير ضرب ولا صريخ",
   "week": 9,
   "lecturer": "أخصائية نفسية",
   "goal": "رفع المستوى الثقافي",
   "qs": [
    {
     "id": "9.1",
     "type": "k",
     "q": "لما الطفل يتضرب على غلطة، إيه اللي بيحصل غالباً؟",
     "opts": [
      {
       "k": "a",
       "t": "بيبطلها على طول"
      },
      {
       "k": "b",
       "t": "بيبطلها ساعتها وممكن يرجع لها"
      },
      {
       "k": "c",
       "t": "بيفهم ليه هي غلط"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "b"
    },
    {
     "id": "9.2",
     "type": "k",
     "q": "أنهي جملة من دول بتشجع الطفل أكتر يكرر الحاجة الكويسة؟",
     "opts": [
      {
       "k": "a",
       "t": "«إنت أحسن من أخوك»"
      },
      {
       "k": "b",
       "t": "«إنت شاطر»"
      },
      {
       "k": "c",
       "t": "«شاطر إنك رتبت شنطتك»"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "c"
    },
    {
     "id": "9.3",
     "type": "k",
     "q": "لما الأم تكون متعصبة جداً من الطفل، إيه الأنفع؟",
     "opts": [
      {
       "k": "a",
       "t": "تعاقبه فوراً"
      },
      {
       "k": "b",
       "t": "تهدى الأول وبعدين تتكلم معاه"
      },
      {
       "k": "c",
       "t": "تسيبه وما تكلموش خالص"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "b"
    },
    {
     "id": "9.4",
     "type": "o",
     "q": "في موضوع ضرب العيال، الناس ليهم آراء مختلفة. رأيك أقرب لأنهي؟",
     "opts": [
      {
       "k": "a",
       "t": "فيه طرق تانية أنفع من الضرب"
      },
      {
       "k": "b",
       "t": "الضرب ساعات بيكون الحل الوحيد"
      },
      {
       "k": "c",
       "t": "الضرب ينفع مع الولاد بس"
      },
      {
       "k": "d",
       "t": "مش متأكدة"
      }
     ],
     "key": "a"
    },
    {
     "id": "9.5",
     "type": "p",
     "q": "آخر مرة واحد من العيال عمل غلطة كبيرة، اتصرفتي إزاي؟",
     "opts": [
      {
       "k": "a",
       "t": "ضربته"
      },
      {
       "k": "b",
       "t": "زعقت أو شتمت"
      },
      {
       "k": "c",
       "t": "اتكلمت معاه أو عاقبته من غير ضرب"
      },
      {
       "k": "n",
       "t": "مافيش أطفال"
      }
     ],
     "key": "c"
    }
   ],
   "aim": "أن تجرب الأم طرق بديلة للعقاب وتبني حوار أهدأ مع أولادها في كل سن.",
   "why": "الأسر كبيرة (5 أفراد في المتوسط، وأحياناً 7 أو 8) في بيوت صغيرة، والأم غالباً شايلة البيت لوحدها، وده بيزود العصبية واللجوء للضرب.",
   "axes": [
    "ليه الضرب والصريخ بيوقفوا السلوك لحظة ومش بيغيروه.",
    "احتياجات كل سن: الطفل الصغير، سن المدرسة، المراهق.",
    "المدح المحدد والقواعد القليلة الواضحة والعواقب الطبيعية.",
    "الأم تهدى الأول: الخروج من الموقف دقيقة، التنفس، الوضوء.",
    "المساواة بين الولد والبنت في الأكل والتعليم والمسؤولية.",
    "الأمان الرقمي ببساطة: الموبايل مع الأطفال والمراهقين."
   ],
   "act": "لعب أدوار: مواقف يومية (الولد رافض يذاكر، الأخوات بيتخانقوا)، مرة بالرد المعتاد ومرة بالطريقة الجديدة، والسيدات يقارنوا.",
   "msgs": "امدحي الفعل مش الطفل. اهدي الأول وبعدين اتكلمي. البنت زي الولد في الحق.",
   "quick": "اذكري بديلين للضرب. إيه الفرق بين «إنت شاطر» و«شاطر إنك رتبت شنطتك»؟ بتعملي إيه لما تتعصبي؟",
   "note": ""
  },
  {
   "no": 10,
   "t": "الأم اللي شايلة البيت: صحتها النفسية ورعاية المريض",
   "week": 10,
   "lecturer": "أخصائية نفسية",
   "goal": "رفع المستوى الثقافي",
   "qs": [
    {
     "id": "10.1",
     "type": "k",
     "q": "أنهي دول ممكن يكون علامة إن الأم مرهقة ومحتاجة مساعدة؟",
     "opts": [
      {
       "k": "a",
       "t": "قلة النوم والعصبية والبكا بسهولة"
      },
      {
       "k": "b",
       "t": "إنها بتاكل أكتر من الأول"
      },
      {
       "k": "c",
       "t": "إنها بتزور أهلها كتير"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "a"
    },
    {
     "id": "10.2",
     "type": "k",
     "q": "المرض النفسي هو:",
     "opts": [
      {
       "k": "a",
       "t": "ضعف في الشخصية"
      },
      {
       "k": "b",
       "t": "مرض ليه علاج زي أي مرض"
      },
      {
       "k": "c",
       "t": "حاجة مالهاش علاج"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "b"
    },
    {
     "id": "10.3",
     "type": "k",
     "q": "لو حد بياخد علاج نفسي وحس إنه بقى أحسن، يعمل إيه؟",
     "opts": [
      {
       "k": "a",
       "t": "يوقف العلاج على طول"
      },
      {
       "k": "b",
       "t": "يقلل الجرعة بنفسه"
      },
      {
       "k": "c",
       "t": "يكمل ويسأل الدكتور قبل أي تغيير"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "c"
    },
    {
     "id": "10.4",
     "type": "o",
     "q": "في موضوع إن الست تطلب مساعدة لما تكون تعبانة نفسياً، الناس ليهم آراء مختلفة. رأيك أقرب لأنهي؟",
     "opts": [
      {
       "k": "a",
       "t": "ده معناه إنها ضعيفة"
      },
      {
       "k": "b",
       "t": "تطلب من أهلها بس"
      },
      {
       "k": "c",
       "t": "ده طبيعي من أي حد أو متخصص"
      },
      {
       "k": "d",
       "t": "مش متأكدة"
      }
     ],
     "key": "c"
    },
    {
     "id": "10.5",
     "type": "p",
     "q": "آخر مرة حسيتي إنك مضغوطة جداً، عملتي إيه؟",
     "opts": [
      {
       "k": "a",
       "t": "اتكلمت مع حد أو طلبت مساعدة"
      },
      {
       "k": "b",
       "t": "كتمت في نفسي"
      },
      {
       "k": "c",
       "t": "اتعصبت على اللي حواليا"
      }
     ],
     "key": "a"
    }
   ],
   "aim": "أن تتعرف السيدة على علامات الإرهاق والضغط، وتعرف إن طلب المساعدة مش ضعف، وتعرف ترعى فرد مريض من غير ما تنهار.",
   "why": "في 11 من 15 أسرة فيه مرض مزمن أو إعاقة، غالباً عند الزوج (إصابات تمنع العمل، أورام، مشاكل نفسية وعصبية)، فالسيدة بقت العائل والممرضة والأم في نفس الوقت.",
   "axes": [
    "علامات الإرهاق: قلة النوم، العصبية، البكا بسهولة، الآلام الجسمية من غير سبب واضح.",
    "الفرق بين التعب العادي والاكتئاب اللي محتاج متخصص.",
    "رعاية المريض: نظام الدواء، المتابعة، وتوزيع المهام على الأبناء الكبار.",
    "التعامل مع فرد عنده مرض نفسي: الالتزام بالعلاج، ومتى نطلب مساعدة فورية.",
    "المساندة: الجارة، المجموعة، المؤسسة، والعيادات النفسية المتاحة في أسوان.",
    "دقايق لنفسي: تمارين تنفس واسترخاء بسيطة، والصلاة والذكر كمصدر سكينة."
   ],
   "act": "«الشنطة التقيلة»: كل سيدة تحط في شنطة رمزية كروت المسؤوليات، والمجموعة تفكر معاها إيه اللي ينفع يتشال عنها أو يتقسم. ثم تمرين تنفس جماعي 5 دقائق.",
   "msgs": "لو الأم وقعت البيت كله يقع. طلب المساعدة قوة. المرض النفسي مرض له علاج زي أي مرض.",
   "quick": "اذكري علامتين للإرهاق. مين تقدري تلجئي له لما تتضايقي؟ هل المرض النفسي له علاج؟",
   "note": "هذه المحاضرة تقدمها أخصائية نفسية، ويكون معها مسار إحالة واضح لأي سيدة تظهر عليها علامات شديدة، والكلام الشخصي يكون في جلسة فردية مش قدام المجموعة."
  },
  {
   "no": 11,
   "t": "صحتك وصحة بنتك: الصحة الإنجابية وختان الإناث",
   "week": 11,
   "lecturer": "طبيبة نساء أو طبيبة الوحدة + واعظة موثوقة",
   "goal": "رفع المستوى الثقافي + صحة الأم والطفل",
   "qs": [
    {
     "id": "11.1",
     "type": "k",
     "q": "إيه أنسب مدة بين الولادة والحمل اللي بعده؟",
     "opts": [
      {
       "k": "a",
       "t": "6 شهور"
      },
      {
       "k": "b",
       "t": "سنة"
      },
      {
       "k": "c",
       "t": "سنتين أو أكتر"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "c"
    },
    {
     "id": "11.2",
     "type": "k",
     "q": "الختان بالنسبة لصحة البنت:",
     "opts": [
      {
       "k": "a",
       "t": "بيحميها من أمراض"
      },
      {
       "k": "b",
       "t": "مالوش فايدة صحية وليه أضرار"
      },
      {
       "k": "c",
       "t": "مالوش فايدة ولا ضرر  د) مش عارفة"
      }
     ],
     "key": "b"
    },
    {
     "id": "11.3",
     "type": "k",
     "q": "القانون في مصر بيقول إيه عن ختان البنات؟",
     "opts": [
      {
       "k": "a",
       "t": "ممنوع حتى عند الدكتور ب) مسموح لو عند دكتور ج) مسموح لو الأهل موافقين"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "a"
    },
    {
     "id": "11.4",
     "type": "o",
     "q": "في موضوع ختان البنات، الناس ليهم آراء مختلفة. رأيك أقرب لأنهي؟",
     "opts": [
      {
       "k": "a",
       "t": "حسب عادة العيلة والبلد"
      },
      {
       "k": "b",
       "t": "البنت لازم تتختن عشان تتجوز"
      },
      {
       "k": "c",
       "t": "البنت ما تتختنش"
      },
      {
       "k": "d",
       "t": "مش متأكدة"
      }
     ],
     "key": "c"
    },
    {
     "id": "11.5",
     "type": "p",
     "q": "لو عندك بنت أو ربنا رزقك ببنت، ناوية تعملي إيه في موضوع الختان؟",
     "opts": [
      {
       "k": "a",
       "t": "أختنها"
      },
      {
       "k": "b",
       "t": "ما أختنهاش"
      },
      {
       "k": "c",
       "t": "لسه ما قررتش"
      }
     ],
     "key": "b"
    }
   ],
   "aim": "أن تعرف الأم أساسيات صحتها الإنجابية، وتنظيم الأسرة، وتقرر بقناعة ما تختنش بنتها.",
   "why": "ختان الإناث لسه منتشر في مصر، ومسح صحة الأسرة المصري 2021 بيقول إن 86% من السيدات اللي اتجوزوا في سن 15-49 اتختنوا (UNFPA مصر). والنسبة بتبقى أعلى في الريف والصعيد. والأمهات غالباً هم اللي بياخدوا قرار ختان البنت. في الأسر بنات كتير في المرحلة الابتدائية، وأمهات في سن الإنجاب ومعاهم رضع.",
   "axes": [
    "المباعدة بين الأحمال: سنتين على الأقل بين الولادة والحمل الجاي لصحة الأم والطفل، ووسائل تنظيم الأسرة المتاحة في وحدة صحة الأسرة.",
    "متابعة الحمل: زيارات منتظمة للوحدة، وعلامات الخطر اللي تستدعي الذهاب فوراً (نزيف، صداع شديد مع تورم، قلة حركة الجنين).",
    "البلوغ والدورة الشهرية: إزاي الأم تتكلم مع بنتها قبل ما تتفاجئ، والنظافة الشخصية.",
    "الحمل المبكر وأضراره على البنت والمولود.",
    "ختان الإناث: إيه هو، وإن مالوش أي فايدة صحية، وأضراره الفورية (نزيف، التهاب، صدمة) والمتأخرة (مشاكل في الولادة والعلاقة الزوجية وأثر نفسي).",
    "الختان عند الدكتور برضه ضرر: المشكلة في الفعل نفسه مش في مين بيعمله.",
    "الموقف الديني: المؤسسات الدينية الرسمية في مصر بترفضه، والأفضل يقدمه واعظ أو داعية موثوقة في المنطقة.",
    "الموقف القانوني: الختان جريمة بالمادة 242 مكرر من قانون العقوبات بعد تعديلها بالقانون 10 لسنة 2021، والعقوبة تبدأ من السجن 5 سنين وتزيد لو اللي عمله طبيب أو ممرض أو لو سبب عاهة أو وفاة (سكاي نيوز عربية).",
    "الحماية والإبلاغ: خط نجدة الطفل 16000، ومكتب شكاوى المجلس القومي للمرأة 15115 (أخبار اليوم)."
   ],
   "act": "«سؤال وجواب من غير أسامي»: صندوق تحط فيه السيدات أسئلتهم مكتوبة أو يقولوها للميسرة في البريك، والطبيبة ترد عليها كلها. ونقاش لأشهر المبررات (العفة، النظافة، الزواج، «اتعمل فينا وما حصلش حاجة») والرد على كل واحد.",
   "msgs": "عفة البنت في تربيتها مش في جسمها. الختان مالوش فايدة وممنوع بالقانون حتى عند الدكتور. سنتين بين كل حمل والتاني.",
   "quick": "هل للختان فايدة صحية؟ هل الختان عند الدكتور مسموح بيه؟ كام المدة المناسبة بين الحمل والتاني؟",
   "note": "تقدمها طبيبة نساء أو طبيبة الوحدة الصحية، والأفضل معها واعظة أو داعية موثوقة محلياً. الحضور سيدات فقط. أغلب السيدات الحاضرات غالباً اتختنوا، فالكلام ما يكونش لوم لأهاليهم ولا حكم على أجسادهم، التركيز على حماية البنات الجايين. لو ظهر إن فيه بنت معرضة للختان قريب، تتحول الحالة لأخصائي الحالة نفس اليوم."
  },
  {
   "no": 12,
   "t": "جهاز البنت: فرح من غير ديون، والتعليم قبل الجواز + ختام وتكريم",
   "week": 12,
   "lecturer": "واعظة أو داعية معروفة محلياً + أخصائية اجتماعية",
   "goal": "سداد الديون + رفع المستوى الثقافي",
   "qs": [
    {
     "id": "12.1",
     "type": "k",
     "q": "السن القانوني لجواز البنت في مصر كام؟",
     "opts": [
      {
       "k": "a",
       "t": "16 سنة"
      },
      {
       "k": "b",
       "t": "18 سنة"
      },
      {
       "k": "c",
       "t": "21 سنة"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "b"
    },
    {
     "id": "12.2",
     "type": "k",
     "q": "الحمل قبل سن 18:",
     "opts": [
      {
       "k": "a",
       "t": "فيه خطر أكبر على البنت والمولود"
      },
      {
       "k": "b",
       "t": "أحسن عشان البنت صغيرة وصحتها قوية"
      },
      {
       "k": "c",
       "t": "زيه زي أي سن"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "a"
    },
    {
     "id": "12.3",
     "type": "k",
     "q": "تعليم البنت أو تعلمها حرفة قبل الجواز بيفيدها في إيه؟",
     "opts": [
      {
       "k": "a",
       "t": "مالوش فايدة بعد الجواز"
      },
      {
       "k": "b",
       "t": "بيأخر جوازها بس"
      },
      {
       "k": "c",
       "t": "بيديها دخل وأمان لو الظروف اتغيرت"
      },
      {
       "k": "d",
       "t": "مش عارفة"
      }
     ],
     "key": "c"
    },
    {
     "id": "12.4",
     "type": "o",
     "q": "في موضوع جهاز البنت، الناس ليهم آراء مختلفة. رأيك أقرب لأنهي؟",
     "opts": [
      {
       "k": "a",
       "t": "الجهاز الكامل لازم حتى لو هنستلف"
      },
      {
       "k": "b",
       "t": "نجهز اللي نقدر عليه من غير دين"
      },
      {
       "k": "c",
       "t": "نجيب الجهاز بالقسط على سنين"
      },
      {
       "k": "d",
       "t": "مش متأكدة"
      }
     ],
     "key": "b"
    },
    {
     "id": "12.5",
     "type": "p",
     "q": "لو عندك بنت أو ربنا رزقك ببنت، تحبي تتجوز إمتى؟",
     "opts": [
      {
       "k": "a",
       "t": "أول ما ييجي عريس مناسب"
      },
      {
       "k": "b",
       "t": "بعد الإعدادية"
      },
      {
       "k": "c",
       "t": "بعد 18 وبعد ما تكمل تعليمها أو تتعلم حرفة"
      }
     ],
     "key": "c"
    }
   ],
   "aim": "فتح نقاش هادئ عن تكاليف الجهاز، وعن حق البنت في استكمال تعليمها والجواز بعد السن القانونية.",
   "why": "تجهيز البنات من أهم أسباب الدين في الأسر، وفي أسر أمهاتها بيجهزوا بنت تانية وهم لسه مدينين من جهاز الأولى. وفي بنات في سن 18-19 خرجوا من التعليم.",
   "axes": [
    "الجهاز بين العادة والضرورة: إيه اللي لازم فعلاً، وإيه اللي بنشتريه عشان كلام الناس.",
    "التيسير في الزواج من منظور ديني، يقدمه شخص موثوق في المنطقة.",
    "التعليم أو الحرفة قبل الجواز كأمان للبنت، وربط ذلك بمنح التدريب في المشروع.",
    "سن الزواج القانونية 18 سنة، والأضرار الصحية للحمل المبكر.",
    "بدائل عملية: جمعية ادخار مبكرة بدل القسط، والاتفاق مع أهل العريس على الأساسيات."
   ],
   "act": "«قائمة الجهاز»: المجموعات ترتب كروت الجهاز من الأهم للأقل، وتحسب الفرق بين القائمة الكاملة والأساسية. ثم ختام البرنامج: شهادات حضور وتكريم أكثر السيدات التزاماً.",
   "msgs": "بنتك مش هتفتكر النيش هتفتكر الدين. الشهادة أحسن جهاز. أقلهن مؤونة أكثرهن بركة.",
   "quick": "إيه أهم 3 حاجات في الجهاز؟ كام سن الجواز القانوني؟ هل ناوية تغيري حاجة في تجهيز بنتك؟ وبعد المحاضرة دي بأسبوع القياس البعدي للبرنامج كله (الأسبوع 13).",
   "note": "الموضوع حساس اجتماعياً، فالنبرة تكون تفهم ومش لوم، ويُفضل دعوة سيدة من المنطقة عملت جهاز مبسط تحكي تجربتها."
  }
 ]
}};
const LEC_TYPE = {k: 'معرفة', o: 'رأي', p: 'ممارسة'};
const LEC_LET = {a: 'أ', b: 'ب', c: 'ج', d: 'د', n: 'ن'};
// A ready-made programme keeps its own order (lecture 1 → 12); other sessions follow, newest first as before.
function lecOrder(list) { const a = list.filter(s => s.lec), b = list.filter(s => !s.lec); return a.length ? [...a.sort((x, y) => (x.lec.no || 0) - (y.lec.no || 0)), ...b] : list; }
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function nextWeekday(wd) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (((wd - d.getDay()) + 7) % 7 || 7)); return ymd(d); }
const WD = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
const lecDate = (d0, no) => { const d = new Date(d0 + 'T00:00:00'); d.setDate(d.getDate() + (no - 1) * 7); return ymd(d); };
const lecOf = s => s && s.lec && Array.isArray(s.lec.qs) ? s.lec : null;
function lecScore(lec, a) {
  let s = 0, n = 0, miss = 0;
  for (const q of lec.qs) { const v = a?.[q.id]; if (!v) { miss++; continue; } if (v === 'n') continue; n++; if (v === q.key) s++; }
  return {s, n, miss, five: n ? Math.round(s * 50 / n) / 10 : null};
}
const lecPct = (x) => x && x.n ? x.s * 100 / x.n : null;
const pctTxt = v => v == null ? '—' : Math.round(v) + '٪';

function lecPageSes(id) {
  if (!can('prog_view')) return deny();
  if (S.progs.get(S.ses.get(id)?.pid) && !progInScope(S.progs.get(S.ses.get(id).pid))) return '<div class="empty"><h3>المحاضرة دي خارج نطاقك</h3><p><a href="#programs">رجوع للبرامج</a></p></div>';
  const s = {id, ...S.ses.get(id)}, L = lecOf(s), pd = S.progs.get(s.pid), p = {id: s.pid, ...(pd || {})}, ppl = progPeople(p, s.place);
  const st = sesStat(s, ppl), ce = can('sess');
  const opt = (v, cur, l) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${l}</option>`;
  const dl = rows => `<dl>${rows.filter(r => r[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  const para = t => esc(t || '').replace(/\n+/g, '<br>');
  const scoreBtn = (x, ph) => {
    const r = s.ans?.[ph]?.[x.key], sc = numOf(s[ph]?.[x.key]);
    const lab = sc != null ? `${r1(sc)} / 5` : (ce ? 'تسجيل' : '—');
    return ce ? `<button type="button" class="btn sm ${sc != null ? '' : 'ghost'}" data-act="lec-q" data-key="${esc(x.key)}" data-ph="${ph}" title="${ph === 'pre' ? 'القياس القبلي' : 'القياس البعدي'}">${lab}</button>` : lab;
  };
  const showKey = !!S.ui.lecKey && ce;
  return `<a class="back" href="#prog-${esc(s.pid)}">→ ${esc(pd?.f?.name || 'البرنامج')}</a>
  <div class="fhead"><div><p class="sub" style="margin:0 0 4px">المحاضرة ${num(L.no)} من ${num(L.of || 12)} · الأسبوع ${num(L.week)}</p><h1>${esc(L.t || s.t)}</h1><p class="sub">${esc(fmtDay(s.date))}${s.time ? ' · ' + esc(s.time) : ''} · ${durTxt(s.dur)} · ${esc(s.place || 'كل الأماكن')}${s.tr?.n ? ' · المحاضر: ' + esc(s.tr.n) : ''}</p></div>
    <div class="acts">${ce ? '<button class="btn" data-act="ses-edit">تعديل البيانات</button><button class="btn danger" data-act="ses-del">حذف</button>' : ''}</div></div>
  <div class="kpis"><div class="kpi"><b>${st.pres} <small class="mute" style="font-size:.5em">/ ${st.n}</small></b><span>الحضور (${st.rate}٪)</span></div><div class="kpi"><b>${r1(st.pre)}</b><span>متوسط القبلي (من 5)</span></div><div class="kpi"><b>${r1(st.post)}</b><span>متوسط البعدي (من 5)</span></div><div class="kpi"><b style="color:${st.gain > 0 ? '#1f7a4a' : st.gain < 0 ? '#b23b3b' : 'inherit'}">${st.gain == null ? '—' : (st.gain > 0 ? '+' : '') + Math.round(st.gain * 20) + ' نقطة'}</b><span>التطور (${st.both} سيدة عندها القياسين)</span></div></div>
  <div class="cols"><section class="panel"><h2>عن المحاضرة</h2>${dl([['الهدف', para(L.aim)], ['ليه مهمة هنا', para(L.why)],
      ['المحاور', L.axes?.length ? `<ol style="margin:0;padding-inline-start:20px">${L.axes.map(a => `<li>${esc(a)}</li>`).join('')}</ol>` : ''],
      ['النشاط', para(L.act)], ['الرسائل الأساسية', para(L.msgs)], ['أسئلة شفهية سريعة (قبل وبعد)', para(L.quick)],
      ['تنبيه للميسرة', L.note ? `<span style="color:#8a4b12">${para(L.note)}</span>` : '']])}</section>
  <section class="panel"><h2>بيانات المحاضرة</h2>${dl([['رقم المحاضرة', `${num(L.no)} — الأسبوع ${num(L.week)}`], ['المحاضر المقترح', esc(L.lecturer)], ['المحاضر الفعلي', esc(s.tr?.n || '')],
      ['التليفون', s.tr?.ph ? `<bdi class="mono">${esc(s.tr.ph)}</bdi>` : ''], ['الهدف المرتبط في الخطة', esc(L.goal)], ['البرنامج', `<a href="#prog-${esc(s.pid)}">${esc(pd?.f?.name || 'برنامج محذوف')}</a>`],
      ['التاريخ', esc(fmtDay(s.date))], ['وقت البداية', esc(s.time || '')], ['المدة', durTxt(s.dur)], ['المكان', esc(s.place || 'كل الأماكن')], ['ملاحظات', para(s.note)], ['سجّلها', `${who(s.by)} · ${esc(fmtTime(s.at))}`]])}</section></div>
  <details class="panel" style="margin-bottom:16px"><summary style="cursor:pointer;font-weight:600">أسئلة المقياس (${L.qs.length}) — ${L.qs.map(q => LEC_TYPE[q.type]).join('، ')}</summary>
    ${ce ? `<p style="margin:10px 0"><button type="button" class="btn sm ghost" data-act="lec-key">${showKey ? 'إخفاء مفتاح التصحيح' : 'عرض مفتاح التصحيح'}</button></p>` : ''}
    <ol style="margin:10px 0 0;padding-inline-start:22px;display:grid;gap:10px">${L.qs.map(q => `<li><b>${esc(q.id)}</b> <span class="tag">${LEC_TYPE[q.type]}</span> ${esc(q.q)}<div class="mute" style="font-size:14px">${q.opts.map(o => `<span style="${showKey && o.k === q.key ? 'color:#1f7a4a;font-weight:700' : ''}">${LEC_LET[o.k]}) ${esc(o.t)}</span>`).join(' · ')}</div></li>`).join('')}</ol></details>
  <div class="phead" style="margin-top:8px;align-items:center"><h2>الحضور والمقياس القبلي والبعدي</h2>${ce && ppl.length ? '<span class="acts"><button class="btn" data-act="ses-all">حضور الكل</button><button class="btn" id="sesSave" data-act="lec-att-save">حفظ الحضور</button></span>' : ''}</div>
  <p class="mute" style="margin:-8px 0 12px;font-size:14px">لكل سيدة: اضغط «تسجيل» تحت «قبلي» أو «بعدي»، اقري كل سؤال واختياراته، واختاري الحرف اللي قالته. الدرجة بتتحسب لوحدها من مفتاح التصحيح (من 5). «ن» في أسئلة الممارسة يعني لا ينطبق ومش بيتحسب.</p>
  ${ppl.length ? `<div class="tw"><table class="stack" id="sesT"><thead><tr><th>السيدة</th><th>الأسرة</th><th>السن</th><th>الحضور</th><th>قبلي</th><th>بعدي</th><th>التطور</th></tr></thead><tbody>${ppl.map(x => { const a = s.att?.[x.key] || '', b = numOf(s.pre?.[x.key]), c = numOf(s.post?.[x.key]); return `<tr data-key="${esc(x.key)}"><td class="strong">${esc(x.name)} <small class="mute">${esc(x.rel)}</small></td><td><a class="code" href="#fam-${esc(x.fam.id)}">${esc(x.fam.code)}</a></td><td>${x.age ?? '—'}</td><td>${ce ? `<select data-k="a" aria-label="حضور ${esc(x.name)}">${opt('', a, '—')}${opt('p', a, 'حاضرة')}${opt('a', a, 'غائبة')}${opt('x', a, 'معتذرة')}</select>` : ({p: 'حاضرة', a: 'غائبة', x: 'معتذرة'}[a] || '—')}</td><td>${scoreBtn(x, 'pre')}</td><td>${scoreBtn(x, 'post')}</td><td class="nowrap">${b != null && c != null ? `${c - b > 0 ? '+' : ''}${r1(c - b)}` : '—'}</td></tr>`; }).join('')}</tbody></table></div>${ce ? '<p class="formerr" id="sesErr"></p>' : ''}` : '<div class="empty"><h3>مفيش سيدات مستهدفات للمحاضرة دي</h3><p>راجع المستهدفين في صفحة البرنامج أو مكان المحاضرة.</p></div>'}`;
}

function lecOpenQ(key, ph) {
  const id = route().slice(4), s = S.ses.get(id), L = lecOf(s); if (!L) return;
  const p = {id: s.pid, ...(S.progs.get(s.pid) || {})}, x = progPeople(p, s.place).find(y => y.key === key) || {name: ''};
  const cur = s.ans?.[ph]?.[key] || {}, a = {...(cur.a || {})};
  openModal(`<form id="lecQF" novalidate>${mh(`${ph === 'pre' ? 'القياس القبلي' : 'القياس البعدي'} — ${esc(x.name)}`)}
    <p class="mute" style="margin:0 0 12px">المحاضرة ${num(L.no)}: ${esc(L.t)}. اقري السؤال والاختيارات كلها بنفس النبرة وفي الآخر «ولا مش عارفة؟». ما تشرحيش وما تصححيش.</p>
    ${L.qs.map(q => `<fieldset class="panel" style="margin:0 0 10px;padding:12px"><legend style="font-weight:600;padding:0 6px">${esc(q.id)} <span class="tag">${LEC_TYPE[q.type]}</span></legend><p style="margin:0 0 8px">${esc(q.q)}</p>
      <div style="display:grid;gap:6px">${q.opts.map(o => `<label class="pick" style="display:flex;gap:8px;align-items:center;justify-content:flex-start;text-align:start;min-height:44px;cursor:pointer"><input type="radio" name="q_${esc(q.id)}" value="${o.k}" ${a[q.id] === o.k ? 'checked' : ''}> <b>${LEC_LET[o.k]})</b> ${esc(o.t)}</label>`).join('')}</div></fieldset>`).join('')}
    <label class="fld w"><span class="lab">ملاحظات (تردد، حد من البيت جاوب، السؤال اتعاد) — ما بتغيرش الدرجة</span><textarea name="note" rows="2">${esc(cur.note || '')}</textarea></label>
    <p class="formerr" id="lecQErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">حفظ الإجابات</button>${cur.a ? '<button type="button" class="btn danger" data-act="lec-q-clear">مسح القياس</button>' : ''}<button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`, true);
  S.ui.lecQ = {id, key, ph};
  $('#lecQF').onsubmit = async e => {
    e.preventDefault(); const fm = e.target, err = $('#lecQErr'), ans = {};
    for (const q of L.qs) { const v = $(`[name="q_${q.id}"]:checked`, fm)?.value; if (v) ans[q.id] = v; }
    const r = lecScore(L, ans);
    if (r.miss) { err.textContent = `فاضل ${r.miss} سؤال من غير إجابة. لو السيدة مش عارفة اختاري «د».`; return; }
    $('[type=submit]', fm).disabled = true;
    try {
      await enqueue('sessions/' + id, () => S.db.doc('sessions/' + id).update({ans: {[ph]: {[key]: {a: ans, s: r.s, n: r.n, note: fv(fm, 'note').trim(), at: Date.now(), by: S.uid}}}, [ph]: {[key]: r.five}, up: Date.now()}));
      closeModal(); toast(`اتسجل: ${r.s} من ${r.n}`); render();
    } catch (x2) { err.textContent = errMsg(x2); $('[type=submit]', fm).disabled = false; }
  };
}

function lecSummary(p) {
  const list = sesOf(p.id).filter(lecOf).sort((a, b) => lecOf(a).no - lecOf(b).no); if (!list.length) return '';
  const ppl = progPeople(p), per = new Map(ppl.map(x => [x.key, {x, pre: {s: 0, n: 0}, post: {s: 0, n: 0}, got: {pre: 0, post: 0}}]));
  const rows = list.map(s => {
    const L = lecOf(s), agg = {pre: [], post: []};
    for (const ph of ['pre', 'post']) for (const [k, r] of Object.entries(s.ans?.[ph] || {})) {
      if (!r || !r.n) continue; agg[ph].push(r.s * 100 / r.n);
      const w = per.get(k); if (w) { w[ph].s += r.s; w[ph].n += r.n; w.got[ph]++; }
    }
    const a = avgOf(agg.pre), b = avgOf(agg.post);
    return {s, L, a, b, d: a != null && b != null ? b - a : null, na: agg.pre.length, nb: agg.post.length};
  });
  const ws = [...per.values()], pa = ws.filter(w => w.pre.n).map(w => w.pre.s * 100 / w.pre.n), pb = ws.filter(w => w.post.n).map(w => w.post.s * 100 / w.post.n);
  const base = avgOf(pa), after = avgOf(pb), gainPts = base != null && after != null ? after - base : null, ratio = base ? gainPts * 100 / base : null;
  const hi = arr => arr.length ? Math.round(arr.filter(v => v >= 70).length * 100 / arr.length) : null;
  const fgm = ph => { const s = list.find(x => lecOf(x).no === 11), r = Object.values(s?.ans?.[ph] || {}).filter(x => x?.a); return r.length ? Math.round(r.filter(x => x.a['11.5'] === 'b').length * 100 / r.length) : null; };
  const pov = (ph) => avgOf(rows.filter(r => [4, 7].includes(r.L.no)).map(r => ph === 'pre' ? r.a : r.b).filter(v => v != null));
  const worst = rows.filter(r => r.d != null).sort((x, y) => x.d - y.d)[0];
  const sign = v => v == null ? '—' : (v > 0 ? '+' : '') + Math.round(v);
  return `<section class="panel" style="margin-top:22px"><h2>نتائج المقياس القبلي والبعدي</h2>
    <p class="mute" style="margin:-4px 0 12px;font-size:14px">كل محاضرة ليها 5 أسئلة بتتصحح من مفتاح ثابت. القبلي هو خط الأساس. المستهدف في الخطة: رفع المستوى الثقافي 50٪.</p>
    <div class="kpis"><div class="kpi"><b>${pctTxt(base)}</b><span>خط الأساس (متوسط القبلي)</span></div><div class="kpi"><b>${pctTxt(after)}</b><span>متوسط البعدي</span></div><div class="kpi"><b>${gainPts == null ? '—' : sign(gainPts) + ' نقطة'}</b><span>التطور بالنقاط</span></div><div class="kpi"><b style="color:${ratio >= 50 ? '#1f7a4a' : 'inherit'}">${ratio == null ? '—' : sign(ratio) + '٪'}</b><span>نسبة التحسن ${ratio == null ? '' : ratio >= 50 ? '— المستهدف اتحقق ✓' : '(المستهدف 50٪)'}</span></div></div>
    <div class="kpis"><div class="kpi"><b>${pctTxt(hi(pa))} ← ${pctTxt(hi(pb))}</b><span>سيدات وصلوا 70٪ أو أكتر (قبلي ← بعدي)</span></div><div class="kpi"><b>${pctTxt(pov('pre'))} ← ${pctTxt(pov('post'))}</b><span>مؤشر المحاضرتين 4 و7 (التمكين)</span></div><div class="kpi"><b>${pctTxt(fgm('pre'))} ← ${pctTxt(fgm('post'))}</b><span>مؤشر الختان (سؤال 11.5)</span></div><div class="kpi"><b>${worst ? num(worst.L.no) : '—'}</b><span>المحاضرة الأقل تحسناً${worst ? ' (' + sign(worst.d) + ' نقطة)' : ''}</span></div></div>
    ${base != null && base > 67 ? '<p class="note">خط الأساس عالي (فوق 67٪)، فزيادة 50٪ مش ممكنة. حددي المستهدف بالنقاط.</p>' : ''}
    <div class="tw"><table class="stack"><thead><tr><th>#</th><th>المحاضرة</th><th>الأسبوع</th><th>قبلي %</th><th>بعدي %</th><th>الفرق (نقاط)</th><th>اتقاسوا</th></tr></thead><tbody>${rows.map(r => `<tr data-go="ses-${esc(r.s.id)}" tabindex="0"><td>${num(r.L.no)}</td><td class="strong"><a href="#ses-${esc(r.s.id)}">${esc(r.L.t)}</a></td><td>${num(r.L.week)}</td><td>${pctTxt(r.a)}</td><td>${pctTxt(r.b)}</td><td>${sign(r.d)}</td><td class="nowrap">${num(r.na)} قبلي · ${num(r.nb)} بعدي</td></tr>`).join('')}</tbody></table></div>
    <details style="margin-top:12px"><summary style="cursor:pointer;font-weight:600">الدرجة الكلية لكل سيدة</summary><div class="tw" style="margin-top:10px"><table class="stack"><thead><tr><th>السيدة</th><th>الأسرة</th><th>قبلي</th><th>بعدي</th><th>الفرق</th></tr></thead><tbody>${ws.filter(w => w.pre.n || w.post.n).map(w => { const a = lecPct(w.pre), b = lecPct(w.post); return `<tr><td class="strong">${esc(w.x.name)}</td><td><a class="code" href="#fam-${esc(w.x.fam.id)}">${esc(w.x.fam.code)}</a></td><td>${w.pre.n ? `${w.pre.s} من ${w.pre.n} (${pctTxt(a)})` : '—'}</td><td>${w.post.n ? `${w.post.s} من ${w.post.n} (${pctTxt(b)})` : '—'}</td><td>${a != null && b != null ? sign(b - a) + ' نقطة' : '—'}</td></tr>`; }).join('') || '<tr><td colspan="5" class="mute">لسه مفيش قياسات</td></tr>'}</tbody></table></div></details></section>`;
}

function lecOpenImport(pid) {
  const P = LEC_PROGS.q1, places = [...new Set(famList().map(famPlace).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ar'));
  const have = pid ? new Set(sesOf(pid).filter(lecOf).map(s => lecOf(s).no)) : new Set();
  openModal(`<form id="lecImp" novalidate>${mh(P.name)}
    <p style="margin:0 0 10px">${esc(P.desc)}</p>
    <p class="mute" style="margin:0 0 12px">${pid ? `هيتضاف للبرنامج ده ${num(P.lectures.length - have.size)} محاضرة` : 'هيتعمل برنامج جديد تحت «توعية السيدات والأمهات» فيه 12 محاضرة'}، كل واحدة بصفحتها: الشرح والمحاور والنشاط والرسائل، والحضور من سيدات الأسر المسجلة، والمقياس القبلي والبعدي (5 أسئلة). المحاضرة كل أسبوع، 90 دقيقة.</p>
    <div class="grid">
      <label class="fld"><span class="lab">تاريخ أول محاضرة (والباقي كل أسبوع في نفس اليوم) <b class="req">*</b></span><input type="date" name="d0" value="${nextWeekday(3)}"></label>
      <label class="fld"><span class="lab">وقت البداية</span><input type="time" name="time" value="10:00"></label>
      <label class="fld w"><span class="lab">المكان (القرية)</span><select name="place"><option value="">كل الأماكن</option>${places.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></label>
    </div><p class="mute" style="font-size:13px">التواريخ تتعدل لكل محاضرة بعدين من «تعديل البيانات».</p><p class="formerr" id="lecImpErr"></p>
    <footer class="mf"><button class="btn pri" type="submit">${pid ? 'إضافة المحاضرات' : 'إنشاء البرنامج والمحاضرات'}</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`, true);
  $('#lecImp').onsubmit = async e => {
    e.preventDefault(); const fm = e.target, err = $('#lecImpErr'), d0 = fv(fm, 'd0');
    if (!d0) { err.textContent = 'اختاري تاريخ أول محاضرة.'; return; }
    $('[type=submit]', fm).disabled = true; err.textContent = '';
    try {
      let id = pid;
      if (!id) {
        id = uid('p');
        const f = {name: P.name, kind: 'توعية السيدات والأمهات', desc: P.desc, status: 'نشط', govs: curPrj() === BASE_PRJ ? ['أسوان'] : []};
        await enqueue('programs/' + id, () => S.db.doc('programs/' + id).set({prj: curPrj(), f, cat: 'cul_aware', aud: 'women', aMin: null, aMax: null, by: S.uid, at: Date.now(), up: Date.now()}));
      }
      const pd = S.progs.get(id) || {prj: curPrj()};
      for (const L of P.lectures) {
        if (have.has(L.no)) continue;
        const date = lecDate(d0, L.no);
        const sid = uid('m');
        await enqueue('sessions/' + sid, () => S.db.doc('sessions/' + sid).set({t: `${L.no}. ${L.t}`, date, time: fv(fm, 'time'), dur: 90, place: fv(fm, 'place'), tr: {n: '', ph: '', sp: L.lecturer, org: ''}, max: 5, note: '',
          lec: {...L, of: P.lectures.length, set: 'q1'}, pid: id, prj: prjOf(pd), att: {}, pre: {}, post: {}, ans: {pre: {}, post: {}}, by: S.uid, at: Date.now(), up: Date.now()}));
      }
      closeModal(); location.hash = 'prog-' + id; toast('اتضافت المحاضرات ✓');
    } catch (x) { err.textContent = errMsg(x); $('[type=submit]', fm).disabled = false; }
  };
}

{
  const basePageSes = pageSes;
  pageSes = id => lecOf(S.ses.get(id)) ? lecPageSes(id) : basePageSes(id);
  const baseSesHtml = sesHtml;
  sesHtml = p => {
    let h = baseSesHtml(p);
    if (progAud(p) === 'women' && can('sess') && sesOf(p.id).filter(lecOf).length < LEC_PROGS.q1.lectures.length)
      h = h.replace(`<button class="btn pri" data-act="ses-new" data-pid="${esc(p.id)}">`, `<span class="acts"><button class="btn" data-act="lec-import" data-pid="${esc(p.id)}">+ محاضرات الربع الأول (12) بالمقياس</button><button class="btn pri" data-act="ses-new" data-pid="${esc(p.id)}">`).replace('+ محاضرة / تدريب جديد</button>', '+ محاضرة / تدريب جديد</button></span>');
    const lecs = sesOf(p.id).filter(lecOf);
    if (lecs.length && can('sess')) h = h.replace('<h2>المحاضرات والتدريبات</h2>', `<h2>المحاضرات والتدريبات</h2><button class="btn sm" data-act="lec-redate" data-pid="${esc(p.id)}">ضبط مواعيد المحاضرات (كل أسبوع)</button>`);
    return h + lecSummary(p);
  };
  Object.assign(ACT, {
    'lec-q': b => lecOpenQ(b.dataset.key, b.dataset.ph),
    'lec-q-clear': async () => {
      const q = S.ui.lecQ; if (!q || !await ask('مسح القياس', 'هيتمسح القياس ده للسيدة دي.', 'مسح', true)) return;
      const s = S.ses.get(q.id); if (!s) return;
      try { await enqueue('sessions/' + q.id, () => S.db.doc('sessions/' + q.id).update({ans: {[q.ph]: {[q.key]: null}}, [q.ph]: {[q.key]: null}, up: Date.now()})); closeModal(); toast('اتمسح القياس'); render(); } catch (e) { toast(errMsg(e), 'bad'); }
    },
    'lec-redate': b => {
      const pid = b.dataset.pid, lecs = sesOf(pid).filter(lecOf).sort((x, y) => lecOf(x).no - lecOf(y).no);
      const first = lecs[0]?.date && new Date(lecs[0].date + 'T00:00:00') > new Date() ? lecs[0].date : nextWeekday(3);
      openModal(`<form id="lecRd" novalidate>${mh('ضبط مواعيد المحاضرات')}
        <p class="mute" style="margin:0 0 12px">المحاضرات بترتيب الملف (1 لحد ${num(lecs.length)})، محاضرة كل أسبوع في نفس اليوم ابتداءً من التاريخ ده.</p>
        <div class="grid"><label class="fld"><span class="lab">تاريخ المحاضرة الأولى <b class="req">*</b></span><input type="date" name="d0" value="${first}"></label>
        <label class="fld"><span class="lab">وقت البداية (اختياري — سيبيه فاضي علشان الوقت ما يتغيرش)</span><input type="time" name="time"></label></div>
        <div id="lecRdPrev" class="mute" style="font-size:14px;margin-top:6px"></div><p class="formerr" id="lecRdErr"></p>
        <footer class="mf"><button class="btn pri" type="submit">حفظ المواعيد</button><button type="button" class="btn ghost" data-act="modal-close">إلغاء</button></footer></form>`, true);
      const fm = $('#lecRd'), prev = () => { const d0 = fv(fm, 'd0'); $('#lecRdPrev').innerHTML = d0 ? `${WD[new Date(d0 + 'T00:00:00').getDay()]} من كل أسبوع: ${lecs.map(s => `${num(lecOf(s).no)}) ${esc(fmtDay(lecDate(d0, lecOf(s).no)))}`).join(' · ')}` : ''; };
      prev(); $('[name="d0"]', fm).addEventListener('input', prev); $('[name="d0"]', fm).addEventListener('change', prev);
      fm.onsubmit = async e => {
        e.preventDefault(); const d0 = fv(fm, 'd0'), tm = fv(fm, 'time'), err = $('#lecRdErr'); if (!d0) { err.textContent = 'اختاري تاريخ المحاضرة الأولى.'; return; }
        $('[type=submit]', fm).disabled = true;
        try { for (const s of lecs) await enqueue('sessions/' + s.id, () => S.db.doc('sessions/' + s.id).update({date: lecDate(d0, lecOf(s).no), ...(tm ? {time: tm} : {}), up: Date.now()})); closeModal(); toast('اتظبطت المواعيد ✓'); render(); }
        catch (x) { err.textContent = errMsg(x); $('[type=submit]', fm).disabled = false; }
      };
    },
    'lec-key': () => { S.ui.lecKey = !S.ui.lecKey; render(); },
    'lec-import': b => lecOpenImport(b.dataset.pid || null),
    'lec-att-save': async b => {
      const id = route().slice(4), s = S.ses.get(id); if (!s) return;
      const att = {}; for (const tr of $$('#sesT tbody tr[data-key]')) att[tr.dataset.key] = $('[data-k="a"]', tr)?.value || '';
      b.disabled = true;
      try { await enqueue('sessions/' + id, () => S.db.doc('sessions/' + id).update({att, up: Date.now()})); S.sesDirty = false; toast('تم حفظ الحضور'); render(); }
      catch (e) { const err = $('#sesErr'); if (err) err.textContent = errMsg(e); b.disabled = false; }
    },
  });
}

boot();
}