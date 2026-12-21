'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

// كل قضية لها حكاية وثلاثة أدلة متدرجة. الأدلة عامة ولا تكشف الحل مباشرة.
const STORIES = [
{
"place": "المطعم",
"title": "سر الترابيزة رقم 7",
"story": "المطعم مطبخه مفتوح على الصالة، وحجوزاته بتتسجل على دفتر ورق، ومخزنه ليه مفتاح واحد مع الشيف. الدفتر اختفى قبل ما ناقد أكل مشهور يوصل.",
"roles": [
"الشيف",
"الجرسون",
"الكاشير",
"مدير المطعم",
"مسؤول الحجوزات",
"عامل التوصيل",
"ناقد الأكل",
"مساعد المطبخ"
],
"clues": [
"الدليل الأول: اللي اختفى حاجة ماكانتش بتتشاف من بره، بس كل واحد شغال هنا كان بيعدّي عليها كل شوية.",
"الدليل التاني: الواقعة حصلت في وقت المكان فيه صوت عالي وحركة كتير، مش وقت هدوء.",
"الدليل التالت: اللي مش عارف المكان هيهرب من أي سؤال عن التفاصيل اللي بتتغير من ساعة لساعة، وهيرد بكلام يصلح لأي مكان."
],
"questions": [
"لو قفلت عينك جوه المكان ده، أول حاجة هتسمعها أو تشمها إيه؟",
"إيه الحاجة الوحيدة اللي لو اتغيّرت هنا، الزبون هياخد باله منها قبل الموظف؟",
"مين أكتر شخص ممكن الناس تتعرف عليه هنا من غير ما يتكلم، وإزاي؟"
]
},
{
"place": "المطار",
"title": "آخر رحلة",
"story": "المطار بواباته بتتغيّر في آخر لحظة، وفيه شاشات بتعرض الرحلات، وبوابة جوازات لازم تعدّي عليها قبل الطيارة. كارت صعود مسافر اتبدّل وسجل التعديل اختفى.",
"roles": [
"الكابتن",
"موظف الجوازات",
"المضيف",
"عامل الحقائب",
"موظف البوابة",
"مسؤول الأمن",
"موظف الاستعلامات",
"موظف خدمات أرضية"
],
"clues": [
"الدليل الأول: اللي اتبدّل شيء صغير وخفيف، لكن من غيره محدش بيعدّي خطوة واحدة.",
"الدليل التاني: التغيير حصل في وقت الناس فيه مستعجلة ومحدش بيراجع حاجة بدقة.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن الزحمة بس، وهيتجنب أي كلام عن الإجراءات اللي بتحصل بالترتيب."
],
"questions": [
"إيه أول خطوة بتحصل مع أي حد جديد يوصل المكان ده؟",
"إيه اللي بيتحرك طول الوقت هنا ومحدش بيلمسه بإيده؟",
"لو الكهربا قطعت خمس دقايق، مين أول واحد هيتوتر وليه؟"
]
},
{
"place": "الفندق",
"title": "لغز أوضة 404",
"story": "الفندق فيه 6 أدوار والمفاتيح كروت إلكترونية، والدور الرابع محجوز لضيوف مهمين. وصلت رسالة من أوضة فاضية بتسأل مين دخل الدور الرابع.",
"roles": [
"موظف الريسبشن",
"مدير الفندق",
"عامل الأوض",
"مسؤول الأمن",
"عامل الصيانة",
"النزيل",
"موظف المطعم",
"موظف الاستقبال الليلي"
],
"clues": [
"الدليل الأول: اللي بعت الرسالة عارف المكان من جوه، بس مش عايز حد يعرفه.",
"الدليل التاني: الرسالة اتبعتت في وقت الفندق فيه هادي لكن مش فاضي.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن النزلاء بس، ومش هيجيب سيرة اللي بيتحرك ورا الكواليس."
],
"questions": [
"إيه الحاجة اللي بتفرّق الليل عن النهار في المكان ده؟",
"لو حد عايز يدخل مكان ممنوع هنا، إيه أضعف نقطة ممكن يستغلها؟",
"إيه الحاجة اللي الضيف مش بيشوفها أبدًا، بس من غيرها المكان يقف؟"
]
},
{
"place": "المتحف",
"title": "اللوحة الضايعة",
"story": "المتحف قاعاته مقسومة بالعصور، وفيه كاميرات في كل قاعة ومخزن تحت الأرض للمعروضات اللي مش معروضة. كارت تعريف لوحة مشهورة مش زي اللي في الأرشيف.",
"roles": [
"المرشد",
"أمين المتحف",
"المرمم",
"الحارس",
"المصوّر",
"الباحث",
"موظف التذاكر",
"موظف استقبال الزوار"
],
"clues": [
"الدليل الأول: اللي اتغيّر في الكارت مش اللوحة نفسها، بس اللي يبص بسرعة مش هياخد باله.",
"الدليل التاني: التغيير اتعمل بإيد حد ماحدش بيستغرب يلمس الحاجات دي.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن الجمال والفن، ومش هيجيب سيرة التفاصيل الفنية والحفظ."
],
"questions": [
"إيه الحاجة الممنوعة هنا والمكتوبة بشكل واضح في كل ركن؟",
"لو زائر سأل سؤال غريب، مين فيكم أنسب واحد يجاوبه وليه؟",
"إيه الحاجة اللي بتتحرك هنا بحذر شديد أكتر من أي حاجة تانية؟"
]
},
{
"place": "الجامعة",
"title": "ورقة قبل الامتحان",
"story": "الجامعة فيها مدرجات كبيرة ومكتبة من 3 أدوار، والامتحانات بتتسلّم في مظاريف مقفولة. ورقة الأسئلة اتسرّبت قبل الميعاد.",
"roles": [
"الدكتور",
"المعيد",
"موظف المكتبة",
"مسؤول الأمن",
"سكرتير الكلية",
"الطالب المتفوق",
"مسؤول الامتحانات",
"عامل الكافتيريا"
],
"clues": [
"الدليل الأول: اللي اتسرّب ماكانش في إيد ناس كتير، وماحدش كان متوقع يوصله.",
"الدليل التاني: التسريب حصل قبل الامتحان بساعات، في وقت المكان كان هادي.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن المذاكرة عمومًا، وهيتجنب الكلام عن ترتيبات الامتحان نفسها."
],
"questions": [
"إيه اللي بيتغيّر في المكان ده قبل أي امتحان؟",
"مين أكتر واحد بيعرف أسرار المكان وماحدش بياخد باله منه؟",
"لو عايز تدخل من غير ما حد يسألك، هتعدّي من فين؟"
]
},
{
"place": "البنك",
"title": "التحويل الغامض",
"story": "البنك فيه خزنة ليها ميعاد فتح، وشاشات بتسجل كل عملية، وكاميرات على كل شباك. حوالة كبيرة اتحوّلت لحساب مش معروف والسجل اتمسح.",
"roles": [
"مدير الفرع",
"الصراف",
"موظف خدمة العملاء",
"موظف الاستقبال",
"مسؤول الأمن",
"المحاسب",
"مسؤول القروض",
"موظف الخزنة"
],
"clues": [
"الدليل الأول: اللي اتمسح كان في مكان محدش بيفتحه إلا بصلاحية، يعني اللي عمل كده كان عارف طريقه.",
"الدليل التاني: وقت العملية كان قبل القفل بشوية، لما الكل بيراجع حساباته.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن الفلوس بس، وهيتجنب أي كلام عن الإجراءات والصلاحيات."
],
"questions": [
"إيه الحاجة اللي لازم تتأكد منها قبل ما تعمل أي حاجة هنا؟",
"مين فيكم أكتر واحد صوته بيعلى لو حاجة مش مظبوطة، وليه؟",
"إيه الحاجة اللي بتفضل مقفولة أغلب الوقت هنا؟"
]
},
{
"place": "السفينة",
"title": "الصندوق في العنبر",
"story": "السفينة فيها عنبر تحت الدور الأرضي وغرفة قيادة فوق ومطبخ شغال طول اليوم. صندوق غريب ظهر في العنبر من غير ما حد يعرف مين نزّله.",
"roles": [
"القبطان",
"الضابط",
"مساعد الطباخ",
"البحار",
"الميكانيكي",
"موظف الاستقبال",
"مسؤول الأمن",
"المسافر"
],
"clues": [
"الدليل الأول: الصندوق ماكانش تقيل، يعني اللي نزّله ماكانش محتاج مساعدة.",
"الدليل التاني: اللي نزّله عدّى في وقت الكل فيه نايم تقريبًا.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن البحر والسفر، ومش هيجيب سيرة حياة الطاقم جوه."
],
"questions": [
"إيه أكتر حاجة بتحسها هنا لما تنزل لتحت؟",
"لو عايز تبعت رسالة لحد في الطرف التاني من المكان، هتعمل إيه؟",
"إيه الحاجة اللي مبتبطلش شغل هنا حتى بالليل؟"
]
},
{
"place": "السينما",
"title": "آخر عرض",
"story": "السينما فيها 5 قاعات وكابينة تشغيل فوق وشباك تذاكر قدام. فيلم اتعرض قبل ميعاده بنص ساعة من غير تصريح، وحد غيّر جدول العروض.",
"roles": [
"مدير السينما",
"موظف الشباك",
"عامل التشغيل",
"مسؤول الأمن",
"عامل الكافتيريا",
"عامل النظافة",
"موظف الاستقبال",
"مسؤول البرمجة"
],
"clues": [
"الدليل الأول: الجدول اتغيّر من مكان محدش بيدخله غير ناس معينة.",
"الدليل التاني: التغيير اتعمل في وقت الزحمة فيه خفيفة، قبل ما الناس تيجي.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن الأفلام نفسها، ومش هيجيب سيرة اللي بيحصل ورا الشاشة."
],
"questions": [
"إيه الحاجة اللي بتحصل قبل ما العرض يبدأ ومحدش بيتفرج عليها؟",
"لو حد دخل من غير تذكرة، مين أول واحد هياخد باله؟",
"إيه الصوت اللي بتسمعه هنا ومش بتسمعه في أي مكان تاني؟"
]
},
{
"place": "المول",
"title": "المحل المقفول",
"story": "المول فيه 3 أدوار وملاهي وسوبرماركت، وبوابات الأمن بتتقفل الساعة 12. محل مقفول اتفتح بالليل وفضلت فيه علامات إن حد كان جواه.",
"roles": [
"مدير المول",
"مسؤول الأمن",
"عامل النظافة",
"موظف خدمة العملاء",
"البائع",
"عامل الصيانة",
"مسؤول الكاميرات",
"عامل التوصيل"
],
"clues": [
"الدليل الأول: اللي دخل ماكسرش حاجة، يعني كان معاه طريقة تفتح من غير ما تبان.",
"الدليل التاني: الدخول حصل في وقت المول فاضي وأنواره نصها مطفية.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن الشراء والعروض، ومش هيجيب سيرة اللي بيحصل بعد القفل."
],
"questions": [
"إيه اللي بيتغيّر في المكان ده أول ما الزباين تمشي؟",
"لو عايز تروح من أول المكان لآخره بأسرع طريقة، هتعدّي بإيه؟",
"مين فيكم أكتر واحد بيعرف مكان كل حاجة هنا، وليه؟"
]
},
{
"place": "الفرح",
"title": "الهدية الأخيرة",
"story": "الفرح فيه كوشة وقاعة ومطبخ ورا الكواليس وترابيزة هدايا جنب الباب. هدية غالية اختفت من على الترابيزة قبل ما العروسة تفتحها.",
"roles": [
"منظم الحفل",
"الدي جي",
"المصوّر",
"الجرسون",
"مسؤول الأمن",
"عامل الإضاءة",
"قريب العروسة",
"مساعد منظم الحفل"
],
"clues": [
"الدليل الأول: اللي أخد الهدية ماكانش مستعجل، كان مستني اللحظة اللي الكل فيها بيبص على حاجة تانية.",
"الدليل التاني: اللحظة دي كان فيها صوت عالي وأضواء بتتحرك.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن الفرحة والرقص، ومش هيجيب سيرة اللي بيشتغلوا ورا الكواليس."
],
"questions": [
"إيه اللحظة اللي كل الناس هنا بتبص فيها لنفس الاتجاه؟",
"إيه اللي لو اتأخر هنا، الكل هيعرف إن في مشكلة؟",
"مين أكتر واحد بيشوف كل حاجة وماحدش بياخد باله منه؟"
]
},
{
"place": "المترو",
"title": "تذكرة من غير صاحب",
"story": "المترو فيه رصيف ومحطة تحويل وشباك تذاكر وبوابات إلكترونية. تذكرة سايبينها على الرصيف وفيها ملاحظة غريبة.",
"roles": [
"بائع المحطة",
"مسؤول الأمن",
"سواق القطر",
"موظف التذاكر",
"عامل النظافة",
"المراقب",
"المسافر الدايم",
"عامل الصيانة"
],
"clues": [
"الدليل الأول: الملاحظة اتكتبت بسرعة، يعني اللي كتبها كان واقف مش قاعد.",
"الدليل التاني: اللي سابها عارف إن الرصيف ده بيتزحم في وقت معين.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن السفر والتأخير، ومش هيجيب سيرة اللي بيحصل في الأنفاق."
],
"questions": [
"إيه الحاجة اللي بتتكرر هنا كل دقيقتين ومحدش بيتضايق منها؟",
"لو سمعت صوت غريب هنا، هتعرف مصدره منين؟",
"مين فيكم أكتر واحد بيحفظ وشوش الناس اللي بتعدّي كل يوم؟"
]
},
{
"place": "المطعم الفاخر",
"title": "قايمة الضيوف",
"story": "المطعم الفاخر فيه ترابيزات محجوزة بالاسم وصالة خاصة للضيوف المهمين، وسومولييه بيختار المشروبات. قايمة الضيوف المهمين اتغيّرت في آخر لحظة.",
"roles": [
"مدير الصالة",
"السومولييه",
"الشيف التنفيذي",
"الجرسون",
"مسؤول الحجوزات",
"مساعد الصالة",
"عامل الصالة الخاصة",
"ناقد الأكل"
],
"clues": [
"الدليل الأول: اللي ضاف الاسم عارف إن القايمة محدش بيراجعها بدقة في آخر ساعة.",
"الدليل التاني: الاسم اتضاف بخط شبه خط الباقي، يعني اللي عمل كده كان بيقلّد.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن الفخامة والأكل، ومش هيجيب سيرة الترتيبات اللي بتتعمل قبل وصول الضيوف."
],
"questions": [
"إيه اللي بيتعمل هنا قبل ما أول ضيف يدخل بساعتين؟",
"إيه الحاجة اللي لو غلطت فيها هنا مش بتتصلّح؟",
"مين أكتر واحد بيعرف أسرار الضيوف وماحدش بيسأله؟"
]
},
{
"place": "مسرح الأوبرا",
"title": "المشهد الناقص",
"story": "الأوبرا فيها خشبة وكواليس وغرف ملابس وكابينة إضاءة فوق. صفحة من سيناريو العرض اختفت قبل البروفة الأخيرة.",
"roles": [
"المخرج",
"البطل",
"العازف",
"مصمم الإضاءة",
"مصمم الملابس",
"مدير الخشبة",
"موظف التذاكر",
"المساعد"
],
"clues": [
"الدليل الأول: الصفحة اتشالت من نسخة واحدة بس، يعني اللي شالها كان عارف أي نسخة هتتفحص.",
"الدليل التاني: اللي شالها كان عارف إن البروفة هتتأخر، فكان عنده وقت.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن الفن والعرض، ومش هيجيب سيرة اللي بيحصل قبل ما الستارة تتفتح."
],
"questions": [
"إيه اللي بيحصل بالظبط قبل ما الستارة تتفتح بدقيقة؟",
"لو حاجة اتغيّرت في آخر لحظة، مين أول واحد هيعرف؟",
"إيه الحاجة اللي الجمهور مبيشوفهاش بس هي اللي بتشغّل العرض؟"
]
},
{
"place": "المستشفى",
"title": "ملف المريض",
"story": "المستشفى فيه طوارئ وغرف عمليات وصيدلية وسجلات مرضى مرقمة. ملف مريض مهم اتبدّل بملف تاني وماحدش عارف مين عمل كده.",
"roles": [
"الدكتور",
"الممرضة",
"الصيدلي",
"موظف الاستقبال",
"عامل النظافة",
"مسؤول الأمن",
"فني التحاليل",
"مدير المستشفى"
],
"clues": [
"الدليل الأول: اللي بدّل الملف كان عارف فين بيتحط، وماحدش بيستغرب وجوده هناك.",
"الدليل التاني: التبديل حصل في وقت المستشفى فيه زحمة طوارئ.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن المرضى والعلاج، ومش هيجيب سيرة الإجراءات الورقية."
],
"questions": [
"إيه الحاجة الوحيدة اللي مينفعش تتأخر هنا ولا ثانية؟",
"إيه أول حاجة بتتعمل لما حد جديد يدخل المكان ده؟",
"مين أكتر واحد بيشوف كل حاجة هنا وصوته أقل واحد؟"
]
},
{
"place": "المحكمة",
"title": "ورقة القضية",
"story": "المحكمة فيها قاعات وجلسات وأرشيف ورق وحراس على البوابات. ورقة مهمة من ملف قضية اختفت من الأرشيف قبل الجلسة.",
"roles": [
"القاضي",
"المحامي",
"سكرتير الجلسة",
"الحارس",
"موظف الأرشيف",
"المتهم",
"الشاهد",
"عامل النظافة"
],
"clues": [
"الدليل الأول: الورقة اتشالت من مكان فيه ورق كتير، يعني اللي شالها عارف يفرّق بين الملفات.",
"الدليل التاني: اللي شالها استغل وقت الاستراحة اللي كل الناس بتتحرك فيه.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن العدالة والأحكام، ومش هيجيب سيرة الورق والإجراءات اللي قبل الجلسة."
],
"questions": [
"إيه الحاجة اللي بتحصل لما الكل بيقف مرة واحدة هنا؟",
"إيه اللي بيتعمل بعد الجلسة وماحدش بيتفرج عليه؟",
"مين فيكم أكتر واحد بيسأل أسئلة صعبة وليه؟"
]
},
{
"place": "الملعب",
"title": "صافرة النهاية",
"story": "الملعب فيه مدرجات وغرف ملابس وكابينة تحكيم وبوابات تذاكر. تذاكر مدرج كامل اتباعت مرتين، والمباراة اتأخرت عشان حد غيّر ميعادها.",
"roles": [
"الحكم",
"المدرب",
"اللاعب",
"مسؤول الأمن",
"موظف التذاكر",
"المصوّر",
"مسؤول الإذاعة",
"مدير الملعب"
],
"clues": [
"الدليل الأول: اللي غيّر الميعاد كان عارف النظام اللي بيبعت الإشعارات للكل.",
"الدليل التاني: التغيير اتعمل في وقت الملعب فيه تجهيزات وماحدش بيبص على الشاشات.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن الجمهور والكورة، ومش هيجيب سيرة اللي بيحصل قبل الماتش."
],
"questions": [
"إيه اللي بيحصل هنا قبل الماتش بساعتين ومحدش بيتفرج عليه؟",
"إيه الحاجة اللي لو سكتت فجأة الكل هيحس إن في مصيبة؟",
"مين أكتر واحد بيتحرك طول الماتش من غير ما حد يتفرج عليه؟"
]
},
{
"place": "شركة البرمجة",
"title": "السيرفر اللي وقف",
"story": "الشركة فيها مكاتب مفتوحة وغرفة سيرفرات بباب بكارت وفريق دعم شغال بالليل. السيرفر الرئيسي وقف ساعة وبيانات عميل مهم اتنقلت من غير إذن.",
"roles": [
"مدير الشركة",
"مهندس السيرفرات",
"المبرمج",
"فني الدعم",
"مسؤول الأمن",
"موظف الاستقبال",
"محلل البيانات",
"مدير المشاريع"
],
"clues": [
"الدليل الأول: اللي نقل البيانات ماحتاجش يدخل غرفة السيرفر، يعني عنده طريقة من بعيد.",
"الدليل التاني: العملية حصلت في وقت الشغل كله قايم بمكالمة جماعية.",
"الدليل التالت: اللي مش عارف المكان هيتكلم عن الشغل والبرمجة، ومش هيجيب سيرة الصلاحيات والنظام الداخلي."
],
"questions": [
"إيه الحاجة اللي بتحصل هنا الصبح قبل ما أي حد يبدأ شغل؟",
"إيه أسوأ حاجة ممكن تحصل هنا الساعة 3 الفجر؟",
"مين فيكم أكتر واحد بيعرف أسرار الكل من غير ما يتكلم؟"
]
}
];
const rooms=new Map();
const CHARACTER_IDS=['femme-fatale','male-chef','male-concierge','male-airport','male-curator','male-office','male-security'];
const DEFAULT_CHARACTER=null;
function rolePortrait(role,gender){
 const r=String(role||'');
 let kind='office';
 if(/شيف|طباخ|مطبخ|جرسون|نادل|ساقي/.test(r))kind='chef';
 else if(/مطار|طيار|جوازات|حقائب|بوابة|أرضية|مضيف/.test(r))kind='airport';
 else if(/متحف|مرشد|مرمم|أمين المتحف|باحث|فنان/.test(r))kind='curator';
 else if(/أمن|حارس|مفتش|شرطة/.test(r))kind='security';
 else if(/مدير|استقبال|محاسب|مكتب|شؤون|مسؤول|موظف|سكرتير|حجوزات/.test(r))kind='concierge';
 if(gender==='female'){
  // مظهر أنثوي واضح؛ نختار بين صور الشخصيات النسائية المتاحة بحسب طبيعة الدور.
  return 'femme-fatale';
 }
 return ({chef:'male-chef',airport:'male-airport',curator:'male-curator',security:'male-security',concierge:'male-concierge',office:'male-office'})[kind]||'male-office';
}
function assignUniqueCharacters(players,story,roles,spyId){
 for(const p of players){
  const role=roles[p.id];
  const publicJob=role==='SPY'?story.spyRole:role;
  p.character=rolePortrait(publicJob,p.gender||'male');
 }
}
const durations=[1,2,3,5,7,10,15];
const voteDurations=[30,45,60,90,120];
const pick=a=>a[Math.floor(Math.random()*a.length)];
function chooseStory(room){if(room.pick>=0){room.recentStories=room.recentStories||[];room.recentStories.push(room.pick);return room.pick;}room.recentStories=room.recentStories||[];const used=new Set(room.recentStories.slice(-7));const pool=STORIES.map((s,i)=>i).filter(i=>!used.has(i));const chosen=pick(pool.length?pool:STORIES.map((s,i)=>i));room.recentStories.push(chosen);if(room.recentStories.length>12)room.recentStories=room.recentStories.slice(-12);return chosen;}
const online=room=>[...room.players.values()].filter(p=>p.ws&&p.ws.readyState===1);
const send=(ws,data)=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify(data));};
function publicState(room,player){
 const story=STORIES[room.storyIndex];
 const state={t:'state',code:room.code,me:player.id,host:room.host,map:room.map||'understairs',phase:room.phase,round:room.round,dur:room.dur,voteDur:room.voteDur,maxPlayers:room.maxPlayers,pick:room.pick,started:room.started,reading:!!room.reading,clueIndex:room.clueIndex,clueCount:story?story.clues.length:0,clue:(room.reading||room.started||room.phase==='vote'||room.phase==='end')&&story&&room.clueIndex>=0?story.clues[Math.min(room.clueIndex,story.clues.length-1)]:null,caseTitle:room.roles[player.id]==='SPY'?'ملف القضية':story?story.title:null,question:(room.reading||room.started||room.phase==='vote'||room.phase==='end')&&story&&story.questions&&room.clueIndex>=0?story.questions[Math.min(room.clueIndex,story.questions.length-1)]:null,lastVote:room.lastVote||null,chat:(room.chat||[]).slice(-30),attempt:room.attempt||0,myVote:(room.votes&&room.votes[player.id])||null,left:room.started?Math.max(0,room.endAt-Date.now()):0,voteLeft:room.phase==='vote'?Math.max(0,room.voteEndAt-Date.now()):0,places:room.phase==='lobby'?STORIES.map(s=>s.place):[],players:[...room.players.values()].map(p=>({id:p.id,name:p.name,character:DEFAULT_CHARACTER,gender:p.gender||'male',ready:p.ready===room.round,dead:!!(room.dead&&room.dead[p.id]),bell:!!(room.bells&&room.bells[p.id]),read:!!(room.readBy&&room.readBy[p.id]),skip:!!(room.skips&&room.skips[p.id]),score:p.score,on:!!p.ws,voted:room.votes[p.id]!==undefined}))};
 const role=room.roles[player.id];
 if(room.phase!=='lobby'&&role){
  if(role==='SPY')state.you={spy:true,role:'جاسوس',displayRole:'الجاسوس',character:player.character,coverRole:room.spyJob};
  else state.you={spy:false,role:'مواطن',displayRole:'مواطن',profession:role,character:player.character,place:story.place,story:story.story};
 }
 if(room.phase==='end')state.res=room.result;
 return state;
}
function broadcast(room){for(const p of room.players.values())send(p.ws,publicState(room,p));}
function finish(room,winner,reason){clearTimeout(room.timer);clearTimeout(room.voteTimer);room.phase='end';room.started=false;const spy=room.players.get(room.spyId);for(const p of room.players.values()){if(!room.roles[p.id])continue;if(winner==='spy'&&p.id===room.spyId)p.score+=2;if(winner==='civilians'&&p.id!==room.spyId)p.score+=1;}const story=STORIES[room.storyIndex];room.result={spy:room.spyId,spyName:spy?spy.name:'غير معروف',place:story.place,story:story.story,winner,reason,attempt:room.attempt||0};broadcast(room);}
function beginVote(room){if(room.phase!=='play'||!room.started)return;clearTimeout(room.timer);room.started=false;room.phase='vote';room.votes={};room.skips={};room.voteEndAt=Date.now()+room.voteDur*1000;room.voteTimer=setTimeout(()=>tally(room),room.voteDur*1000);broadcast(room);}
function tally(room){if(room.phase!=='vote')return;clearTimeout(room.voteTimer);const counts={};for(const target of Object.values(room.votes))counts[target]=(counts[target]||0)+1;const max=Object.values(counts).length?Math.max(...Object.values(counts)):0;const leaders=Object.keys(counts).filter(id=>counts[id]===max);const aliveN=[...room.players.values()].filter(p=>room.roles[p.id]&&!room.dead[p.id]).length;const win=leaders.length===1&&counts[leaders[0]]*2>aliveN?leaders[0]:null;
 if(win&&win===room.spyId){finish(room,'civilians','caught');return;}
 room.attempt=(room.attempt||0)+1;const accused=win?room.players.get(win):null;if(accused&&accused.id!==room.spyId)room.dead[accused.id]=true;room.lastVote={name:accused?accused.name:null,tie:!win,correct:false,dead:!!accused,round:room.attempt};
 if([...room.players.values()].filter(p=>room.roles[p.id]&&!room.dead[p.id]).length<=2){finish(room,'spy','outnumbered');return;}
 if(room.attempt>=STORIES[room.storyIndex].clues.length){finish(room,'spy','escaped');return;}
 room.clueIndex=Math.min(room.attempt,STORIES[room.storyIndex].clues.length-1);room.phase='play';room.started=false;room.reading=true;room.readBy={};room.round++;room.bells={};room.votes={};for(const p of room.players.values())p.ready=0;broadcast(room);
}
function checkVote(room){if(room.phase!=='vote')return;const a=alive(room);if(a.length&&a.every(p=>room.votes[p.id]!==undefined&&room.skips&&room.skips[p.id]))tally(room);}
function alive(room){return online(room).filter(p=>room.roles[p.id]&&!room.dead[p.id]);}
function checkRead(room){if(!room.reading)return;const a=alive(room);if(a.length&&a.every(p=>room.readBy[p.id])){room.reading=false;room.started=true;room.bells={};room.endAt=Date.now()+room.dur*60000;room.timer=setTimeout(()=>beginVote(room),room.dur*60000);broadcast(room);}}
function checkBell(room){if(room.phase!=='play'||!room.started)return;const a=alive(room);if(a.length&&a.every(p=>room.bells[p.id]))beginVote(room);}
function checkReady(room){if(room.phase!=='play'||room.started||room.reading)return;const active=alive(room);if(active.length>=2&&active.every(p=>p.ready===room.round)){room.reading=true;room.readBy={};broadcast(room);}}
function makeCode(){let code;do{code='';for(let i=0;i<4;i++)code+='ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random()*24)];}while(rooms.has(code));return code;}
function error(ws,message){send(ws,{t:'err',m:message});}
const PUBLIC_DIR=path.join(__dirname,'public');
const MIME={'.glb':'model/gltf-binary','.html':'text/html; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{if(req.url==='/api/ai'&&req.method==='POST')return aiStory(req,res);if(req.url==='/api/rooms'){res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify([...rooms.values()].filter(r=>r.phase==='lobby').map(r=>({code:r.code,n:r.players.size,max:r.maxPlayers}))));}if(req.url==='/health'){res.writeHead(200,{'Content-Type':'text/plain'});return res.end('ok');}let pathname;try{pathname=decodeURIComponent((req.url||'/').split('?')[0]);}catch{return res.writeHead(400).end('Bad request');}if(pathname==='/'||pathname==='/index.html'){const page=fs.readFileSync(path.join(PUBLIC_DIR,'index.html'));res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});return res.end(page);}const file=path.resolve(PUBLIC_DIR,'.'+pathname);if(!file.startsWith(PUBLIC_DIR+path.sep))return res.writeHead(403).end('Forbidden');fs.stat(file,(err,stat)=>{if(err||!stat.isFile())return res.writeHead(404).end('Not found');res.writeHead(200,{'Content-Type':MIME[path.extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':'public, max-age=86400'});fs.createReadStream(file).pipe(res);});});
const wss=new WebSocketServer({server});
function bo(){const m=JSON.stringify({t:'online',n:wss.clients.size});for(const c of wss.clients)if(c.readyState===1)c.send(m);}
const BAD=['شرموط','متناك','منيك','كسمك','كس امك','كس أمك','قحب','ابن الكلب','fuck','shit','bitch','dick','nigg'];
function clean(t){let o=String(t).replace(/[\u064B-\u0652\u0640]/g,'');for(const w of BAD)o=o.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),'***');return o;}
wss.on('connection',ws=>{let room=null,player=null;setTimeout(bo,60);ws.on('message',raw=>{let msg;try{msg=JSON.parse(raw);}catch{return error(ws,'طلب غير مفهوم');}
 if(msg.t==='create'||msg.t==='join'){const name=clean(String(msg.name||'').trim().slice(0,14)),id=String(msg.pid||'').slice(0,24);if(!name||!id)return error(ws,'اكتب اسمك الأول');if(msg.t==='create'){room={code:makeCode(),host:id,players:new Map(),map:'understairs',phase:'lobby',round:0,dur:3,voteDur:60,maxPlayers:10,pick:-1,recentStories:[],roles:{},votes:{},started:false,reading:false,dead:{},bells:{},readBy:{},clueIndex:-1,attempt:0,lastVote:null,last:Date.now()};rooms.set(room.code,room);}else{room=rooms.get(String(msg.code||'').toUpperCase());if(!room)return error(ws,'الروم مش موجود');}let existing=room.players.get(id);if(existing){if(existing.ws&&existing.ws!==ws)existing.ws.close();player=existing;player.ws=ws;player.name=name;player.gender=msg.gender==='female'?'female':'male';}else{if(room.phase!=='lobby')return error(ws,'الجولة بدأت بالفعل، استنى الجولة الجاية');if(room.players.size>=room.maxPlayers)return error(ws,'الروم وصل للعدد المحدد');player={id,name,ws,score:0,ready:0,character:DEFAULT_CHARACTER,gender:msg.gender==='female'?'female':'male'};room.players.set(id,player);}if(!online(room).some(p=>p.id===room.host))room.host=id;room.last=Date.now();broadcast(room);return;}
 if(!room||!player)return;room.last=Date.now();const isHost=room.host===player.id;
 if(msg.t==='chat'){const text=clean(String(msg.text||'').trim().slice(0,200)),nowT=Date.now();if(text&&nowT-(player.lastChat||0)>800){player.lastChat=nowT;room.chat=room.chat||[];room.chat.push({n:player.name,id:player.id,x:text});if(room.chat.length>50)room.chat.shift();broadcast(room);}return;}
 if(msg.t==='gender'&&room.phase==='lobby'){player.gender=msg.g==='female'?'female':'male';broadcast(room);return;}
 if(msg.t==='config'&&isHost&&room.phase==='lobby'){if(Number.isInteger(msg.pick)&&msg.pick>=-1&&msg.pick<STORIES.length)room.pick=msg.pick;if(['understairs','beach','mountain','abandoned'].includes(msg.map))room.map=msg.map;if(durations.includes(msg.dur))room.dur=msg.dur;if(voteDurations.includes(msg.voteDur))room.voteDur=msg.voteDur;if(Number.isInteger(msg.maxPlayers)&&msg.maxPlayers>=3&&msg.maxPlayers<=12&&msg.maxPlayers>=room.players.size)room.maxPlayers=msg.maxPlayers;broadcast(room);
 }else if(msg.t==='deal'&&isHost&&(room.phase==='lobby'||room.phase==='end')){const players=online(room);if(players.length<3)return error(ws,'اللعبة محتاجة 3 لاعبين على الأقل');if(players.length>room.maxPlayers)return error(ws,'عدد اللاعبين أكبر من إعدادات الروم');clearTimeout(room.timer);clearTimeout(room.voteTimer);room.round=1;room.storyIndex=chooseStory(room);room.spyId=pick(players).id;room.roles={};room.votes={};room.clueIndex=0;room.attempt=0;room.lastVote=null;room.dead={};room.bells={};room.readBy={};room.reading=false;const roles=STORIES[room.storyIndex].roles.slice().sort(()=>Math.random()-.5);let i=0;for(const p of players){const jb=roles[i++%roles.length];room.roles[p.id]=p.id===room.spyId?'SPY':jb;if(p.id===room.spyId)room.spyJob=jb;p.ready=0;}assignUniqueCharacters(players,{spyRole:room.spyJob},room.roles,room.spyId);room.phase='play';room.started=false;room.result=null;broadcast(room);
 }else if(msg.t==='back'&&isHost&&room.phase==='end'){room.phase='lobby';room.started=false;room.roles={};room.votes={};for(const p of room.players.values())p.character=null;broadcast(room);
 }else if(msg.t==='ready'&&room.phase==='play'&&room.roles[player.id]&&!room.dead[player.id]){player.ready=room.round;broadcast(room);checkReady(room);
 }else if(msg.t==='read'&&room.phase==='play'&&room.reading&&room.roles[player.id]&&!room.dead[player.id]){room.readBy[player.id]=true;broadcast(room);checkRead(room);
 }else if(msg.t==='bell'&&room.phase==='play'&&room.started&&room.roles[player.id]&&!room.dead[player.id]){room.bells[player.id]=true;broadcast(room);checkBell(room);
 }else if(msg.t==='vote'&&room.phase==='vote'&&room.roles[player.id]&&room.roles[msg.target]&&msg.target!==player.id&&!room.dead[player.id]&&!room.dead[msg.target]){room.votes[player.id]=msg.target;room.skips[player.id]=false;broadcast(room);checkVote(room);
 }else if(msg.t==='skipvote'&&room.phase==='vote'&&room.roles[player.id]&&!room.dead[player.id]&&room.votes[player.id]!==undefined){room.skips[player.id]=!room.skips[player.id];broadcast(room);checkVote(room);
 }else if(msg.t==='leave'){room.players.delete(player.id);if(room.host===player.id){const next=online(room)[0];if(next)room.host=next.id;}const old=room;room=null;player=null;broadcast(old);if(!old.players.size)rooms.delete(old.code);}
 });ws.on('close',()=>{setTimeout(bo,60);if(!room||!player||player.ws!==ws)return;player.ws=null;if(room.host===player.id){const next=online(room)[0];if(next)room.host=next.id;}broadcast(room);if(room.phase==='play'){checkReady(room);checkRead(room);checkBell(room);}if(room.phase==='vote'){checkVote(room);}});});
setInterval(()=>{for(const client of wss.clients){if(client.readyState===1)client.ping();}for(const [code,room] of rooms)if(!online(room).length&&Date.now()-room.last>3600000){clearTimeout(room.timer);clearTimeout(room.voteTimer);rooms.delete(code);}},30000);
server.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('Mafioso running on port '+(process.env.PORT||3000)));

// ===== أدلة صعبة =====
const HARD=[["الدليل الأول: حد كان مستني ضيف رأيه بيتنشر، ومش عايزه يعرف مين حاجز قبله.", "الدليل التاني: اللي ضاع مكتوب بالإيد، فمفيش نسخة منه على أي جهاز.", "الدليل التالت: واحد بس معاه مفتاح المكان اللي ينفع يستخبى فيه، ومع ذلك غيره دخله."], ["الدليل الأول: المسافر ماغلطش في طريقه، الورقة اللي في إيده هي اللي ودّته غلط.", "الدليل التاني: التغيير اتعمل وقت ما الأرقام على الشاشة كانت بتتبدل، فمحدش استغرب.", "الدليل التالت: اللي عملها يقدر يعدّل ويمسح أثره، ومش محتاج يعدّي من الختم."], ["الدليل الأول: اللي سأل بعت من مكان المفروض مفيهوش حد.", "الدليل التاني: الدخول هنا بيسيب أثر، فاللي طلع استخدم حاجة مش متسجلة باسمه.", "الدليل التالت: الناس اللي فوق مدفوع لهم عشان محدش يعدّي، وحد عدّى."], ["الدليل الأول: الكل بيبص على الحاجة نفسها ومحدش بيقرا اللي مكتوب جنبها.", "الدليل التاني: الأصل عمره ما خرج للزوار من الورق القديم، فالمقارنة بدأت من تحت.", "الدليل التالت: اللي عملها عارف أنهي عين في السقف بتبص على العصر ده."], ["الدليل الأول: الحاجة خرجت وهي المفروض لسه مقفولة، والمقفول شكله سليم.", "الدليل التاني: اللي سرّبها لمسها قبل يومها، مش يومها.", "الدليل التالت: المكان اللي الناس بتذاكر فيه فوق بعضها استقبل صورة قبل الميعاد."], ["الدليل الأول: المبلغ مشي في وقت الباب التقيل بيبقى فيه مفتوح، والعيون كلها عليه.", "الدليل التاني: كل حركة بتتكتب لوحدها، فاللي مسحها مستواه أعلى من اللي عملها.", "الدليل التالت: عين الشباك شافت العميل، بس العملية ماتعملتش من عنده."], ["الدليل الأول: الحاجة نزلت تحت من غير ما تتكتب في أي كشف.", "الدليل التاني: اللي فوق ماسكين الدفة ماشافوش، لأن النقل كان وقت الأكل.", "الدليل التالت: اللي نزّلها محدش يسأله لو شايل صناديق."], ["الدليل الأول: الناس دخلت على ميعاد مش هو اللي مطبوع.", "الدليل التاني: التغيير حصل من فوق، من مكان بيشوف الكل ومحدش بيشوفه.", "الدليل التالت: اللي اتفرجوا بدري دفعوا، فحد كان عارف أنهي قاعة هتبقى فاضية."], ["الدليل الأول: اللي دخل كان جوه أصلًا قبل ما البوابات تتقفل.", "الدليل التاني: العلامات بتقول إنه قعد ومستعجلش، يعني عارف لفة الأمن.", "الدليل التالت: الباب ماتكسرش، مع إن صاحبه روّح بدري."], ["الدليل الأول: اللي اختفت كانت لسه بشريطها.", "الدليل التاني: أحسن وقت لأخدها لما كل العيون على اللي قاعدين فوق على الكراسي المزينة.", "الدليل التالت: اللي شالها خرج من ورا، من سكة الأكل مش من سكة المعازيم."], ["الدليل الأول: اللي كتب الملاحظة ماركبش، رغم إنه دفع.", "الدليل التاني: المكان اللي اتسابت فيه بيتملي ويفضى كل كام دقيقة، واللي سابها حافظ الميعاد.", "الدليل التالت: عشان يغير اتجاهه من غير ما يطلع، راح للنقطة اللي الخطوط بتتقابل فيها."], ["الدليل الأول: اسم اتشال واسم اتحط، والكرسي هو هو.", "الدليل التاني: اللي عمل التغيير شاف الورقة قبل ما تتقدم، والضيوف ورا باب لوحدهم.", "الدليل التالت: اللي بيرشح المشروب سمع اسم ماكانش مستنيه."], ["الدليل الأول: الناقص حتة من الكلام، واللي حافظ دوره بس هو اللي يعرف أهميتها.", "الدليل التاني: اتاخدت من مكان الناس بتقلع فيه شخصيتها وتلبس تانية.", "الدليل التالت: اللي فوق مع النور شاف حركة في الجنب قبل الإعادة الأخيرة."], ["الدليل الأول: الاسم اللي على الغلاف صح، واللي جوه لحد تاني.", "الدليل التاني: الأرقام بتتكرر مرتين لما حد يستعجل، وده حصل وقت زحمة المستعجلين.", "الدليل التالت: اللي عملها لو اتشاف ماسك أدوية وورق محدش يستغرب."], ["الدليل الأول: الدوسيه سليم من بره وناقص من جوه.", "الدليل التاني: اللي عدّى على الحراسة كان معاه سبب يدخل الورق القديم.", "الدليل التالت: التوقيت مش صدفة: لو اتأخر يوم كان القاضي قرأها."], ["الدليل الأول: فيه ناس وصلت لقت غيرها قاعد مكانها بنفس الورقة.", "الدليل التاني: الميعاد اتزحلق من ناحية اللي بيصفّروا أو اللي بينظموا، مش من الجمهور.", "الدليل التالت: اللي كسب من التأخير كان محتاج وقت في أوضة اللبس."], ["الدليل الأول: الوقفة ماكانتش عطل، كانت غطا لحاجة بتتنقل.", "الدليل التاني: الباب اللي محدش يعدّيه من غير كارت اتفتح بكارت حقيقي.", "الدليل التالت: اللي صاحي بالليل بيرد على الشكاوى لاحظ متأخر ساعة."]];
HARD.forEach((c,i)=>{STORIES[i].clues=c;});
// مكتبة القضايا الأساسية: 20 قضية مترابطة باللهجة المصرية.
try{
 const curated=JSON.parse(fs.readFileSync(path.join(__dirname,'story-library.json'),'utf8'));
 if(Array.isArray(curated)&&curated.length>=10)STORIES.splice(0,STORIES.length,...curated);
}catch(e){console.error('Curated story library load failed:',e.message);}

// ===== MAFIOSO AI =====
const AI_FILE=require('path').join(__dirname,'ai-stories.json');
try{STORIES.push(...JSON.parse(require('fs').readFileSync(AI_FILE,'utf8')));}catch{}
function aiStory(req,res){let body='';req.on('data',d=>{body+=d;if(body.length>5000)req.destroy();});req.on('end',async()=>{
 const say=(c,t)=>{res.writeHead(c,{'Content-Type':'text/plain; charset=utf-8'});res.end(t);};
 try{const{key,idea}=JSON.parse(body);const{ADMIN_KEY,ANTHROPIC_API_KEY}=process.env;
  if(!ADMIN_KEY||!ANTHROPIC_API_KEY)return say(500,'لازم تضيف ADMIN_KEY و ANTHROPIC_API_KEY');
  if(key!==ADMIN_KEY)return say(403,'كلمة السر غلط');
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:'claude-sonnet-4-5',max_tokens:4000,messages:[{role:'user',content:'اكتب قضية جديدة للعبة جاسوس بالعامية المصرية. المستوى صعب جدًا: الأدلة غير مباشرة وتنطبق على أكتر من مكان، والأدوار متوازنة. الفكرة: '+String(idea||'').slice(0,300)+'\nرد بـ JSON فقط بنفس شكل المثال وعدد العناصر:\n'+JSON.stringify(STORIES[0])}]})});
  if(!r.ok)return say(502,'خطأ من الـ AI: '+r.status);
  const text=(await r.json()).content.map(c=>c.text||'').join('');
  const s=JSON.parse(text.slice(text.indexOf('{'),text.lastIndexOf('}')+1));
  const ok=Object.entries(STORIES[0]).every(([k,v])=>Array.isArray(v)?Array.isArray(s[k])&&s[k].length===v.length&&s[k].every(x=>typeof x==='string'):typeof s[k]===typeof v);
  if(!ok)return say(502,'القصة طلعت ناقصة، جرّب تاني');
  STORIES.push(s);let old=[];try{old=JSON.parse(require('fs').readFileSync(AI_FILE,'utf8'));}catch{}
  require('fs').writeFileSync(AI_FILE,JSON.stringify([...old,s]));say(200,'اتضافت للعبة:\n'+JSON.stringify(s,null,1));
 }catch{say(500,'حصل خطأ، جرّب تاني');}});}
