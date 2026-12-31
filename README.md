# اسکیل‌های ویدیوسازی فارسی | Persian Video Skills

۱۲ اسکیل برای ساخت ویدیوهای آموزشی، مستند و داستانی. هر اسکیل قالب‌های قابل ویرایش، موتور حرکت، فونت وزیرمتن و ابزار بررسی چیدمان دارد. اجرای پروژه‌ها به مدل هوش مصنوعی یا کلید API خاصی وابسته نیست.

[**دانلود نسخهٔ ۲٫۱**](https://github.com/mahyarnoorozi/persian-video-skills/releases/tag/v2.1.0) · [راهنمای فارسی](README-FA.md) · [گزارش آزمون‌ها](test-results.json)

## TinyASR: متن و زیرنویس از صوت و ویدیو

علاوه بر ۱۲ سبک تصویری، [tinyasr-subtitles](tinyasr-subtitles/SKILL.md) ابزار مشترک گفتار است. می‌توانی بگویی «متن این ویدیو را بگیر»، «برای صدای من زیرنویس فارسی بساز» یا «گفتار را به طرح همین سبک وصل کن». دستیار فایل محلی را پردازش می‌کند و متن، زمان واژه‌ها، SRT و VTT می‌دهد؛ برای این کار کلید API لازم نیست.

پوشه tinyasr-subtitles را کامل در کنار سبک‌ها نصب کن. در نصب از ZIP یا صفحه Releases، آخرین سورس مخزن را بگیر؛ بسته‌های قدیمی نسخه ۲٫۱ این قابلیت تازه را ندارند. راهنمای مستقل [فرمان‌ها و امکانات](tinyasr-subtitles/references/workflow.md) شامل پردازش زنده، تشخیص زبان، مدل‌های دیگر، پاراگراف‌بندی، واژه‌های تخصصی و اتصال به هر ۱۲ سبک است. ترجمه متن یا خلاصه‌سازی را دستیار منتخب انجام می‌دهد؛ TinyASR خودش مترجم، خلاصه‌ساز یا تولیدکننده صدا نیست.

~~~sh
# از ریشه مخزن؛ فقط نصب اولیه به شبکه نیاز دارد
node tinyasr-subtitles/scripts/setup.mjs --model fa
node tinyasr-subtitles/scripts/transcribe.mjs --input /path/to/video.mp4 --output /path/to/new-transcript --model fa --language fa
~~~

فایل ورودی و مدل دانلودشده را در مخزن عمومی نگذار. مدل‌ها در کش کاربر می‌مانند و استخراج متن به شبکه نیاز ندارد. نام‌ها، اعداد و زمان‌ها باید با صدای واقعی بازبینی شوند؛ ساخت زیرنویس به‌تنهایی تایید ویدیوی نهایی نیست.

## گالری ۱۲ سبک

برای دیدن قاب‌های **۱۰۸۰ × ۱۹۲۰** و راهنمای هر سبک، روی تصویر یا نام آن بزن. هر ردیفِ سه‌قابی از چپ به راست، شروع، جزئیات و نتیجه را نشان می‌دهد. این تصاویر خروجی قالب‌های همین مجموعه‌اند.

### نقشه و گزارش تصویری

| [Vox · کلاژ خبری](./vox_style_explainer/) | [3D Map · نقشهٔ رومیزی](./3d-map-explainer/) |
| :---: | :---: |
| [![نقشهٔ هرمز، نمودار ستونی و سهم یک قطره از پنج قطره روی کاغذ](vox_style_explainer/references/overview.png)](./vox_style_explainer/) | [![حرکت کشتی روی نقشهٔ سه‌بعدی تنگهٔ هرمز](3d-map-explainer/references/overview.png)](./3d-map-explainer/) |
| بافت کاغذ، ماژیک زرد و نمایش سهم‌ها | نقشهٔ مایل، پین و حرکت روی مسیر |

[مشاهدهٔ قاب کامل گزارش تنگهٔ هرمز با نقشه، پرچم‌ها و آمار مصرف نفت](vox_style_explainer/references/approved-frames/hormuz.png)

### مستند و داستان تصویری

| [Fern · مستند معمایی](./fern_3d_documentary/) | [Zelva · روایت چندلایه](./zelva_parallax_story/) |
| :---: | :---: |
| [![نور روی قفل صندوق و نمای شمش‌ها پس از باز شدن در](fern_3d_documentary/references/overview.png)](./fern_3d_documentary/) | [![فانوس دریایی میان لایه‌های کوه و جنگل در غروب](zelva_parallax_story/references/overview.png)](./zelva_parallax_story/) |
| نورپردازی کم‌نور، نمای نزدیک و کشف سرنخ | تصویرسازی گرم و حرکت لایه‌ها در عمق |

### مهندسی و فیزیک سه‌بعدی

| [Engineered Within · سازوکارها](./engineered_within_3d/) | [Zack D. Films · فیزیک اجسام](./zackd_films_explainer/) |
| :---: | :---: |
| [![دو چرخ‌دندهٔ فلزی با تعداد دندانه‌های متفاوت](engineered_within_3d/references/overview.png)](./engineered_within_3d/) | [![کشتی باری، پیکان وزن و شناوری و نمای سطح آب](zackd_films_explainer/references/overview.png)](./zackd_films_explainer/) |
| حرکت قطعات، نسبت سرعت و جداسازی پوسته | نمایش جسم، نیروها و تعادل روی آب |

### معما و آموزش علمی

| [All Answers · معمای تصویری](./all_answers_science/) | [MinutePhysics · وایت‌برد علمی](./minutephysics_explainer/) |
| :---: | :---: |
| [![سه در، کنار رفتن یک گزینه و آشکار شدن جایزه](all_answers_science/references/overview.png)](./all_answers_science/) | [![طرح ماژیکی آونگ، نیروهای روی گوی و دو نخ با طول‌های متفاوت](minutephysics_explainer/references/overview.png)](./minutephysics_explainer/) |
| رنگ‌بندی انتخاب، حذف و پاسخ | خط ماژیکی، مسیر حرکت و پیکان‌های نیرو |

### کارتون و طنز

| [CGP Grey · کلاس مصور](./cgp-grey-style/) | [Paint Explainer · کمیک نقاشی](./paint_explainer/) |
| :---: | :---: |
| [![مدرس عینکی در کنار نمودار سه گزینه](cgp-grey-style/references/overview.png)](./cgp-grey-style/) | [![واکنش نگهبان قلعه به سطلی که از زمین بلند می‌شود](paint_explainer/references/overview.png)](./paint_explainer/) |
| مدرس کارتونی، اشاره‌گر و نمودار | دورخط ضخیم، حالت چهره و شوخی تصویری |

### شخصیت‌ها در صحنهٔ سه‌بعدی

| [Rick Clips · کمیک سه‌بعدی](./rick_clips_3d_explainer/) | [Roblox Style · داستان مکعبی](./roblox_style_3d/) |
| :---: | :---: |
| [![شخصیت جوهری در کوچه و باز شدن در جعبه](rick_clips_3d_explainer/references/overview.png)](./rick_clips_3d_explainer/) | [![دو شخصیت مکعبی آبی و نارنجی در دو سوی خط خیابان](roblox_style_3d/references/overview.png)](./roblox_style_3d/) |
| شخصیت دوبعدی با محیط و اشیای سه‌بعدی | حرکت دست، چرخش سر و واکنش شخصیت‌ها |

## قبل از ساخت چه می‌پرسد؟

برای هر ویدیوی تازه، دستیار موضوع و متن، محل انتشار، قاب، مدت، زبان، صدا و زیرنویس را بررسی می‌کند. فقط جاهای خالی را یک‌جا می‌پرسد. اگر فقط مدت نامعلوم باشد، می‌پرسد «چند ثانیه باشه؟» برای تصویر ثابت سؤال زمان یا نریشن ندارد. در اجرای مستقیم، ترمینال همین مشخصات را می‌گیرد. [نمونهٔ ثبت سفارش و توضیح گزینه‌ها](vox_style_explainer/WORKFLOW.md)

قاب‌های عمودی، افقی، مربع، ۴:۵ و ابعاد سفارشی قابل انتخاب‌اند. تعداد فریم‌ها از مدت و نرخ فریم محاسبه می‌شود. کیفیت و تناسب محتوای جدید همچنان به کار روی صحنه، منابع و بازبینی نیاز دارد.

## ساخت ویدیوی خودت

برای استفاده در OpenCode، پوشهٔ کامل سبک دلخواه را در `~/.config/opencode/skills/` یا `.opencode/skills/` پروژه قرار بده. بعد کافی است در گفتگو بنویسی:

> با اسکیل Vox دربارهٔ کمبود آب یک ویدیوی فارسی بساز. سناریو رو خودت بنویس.

دستیار باید قبل از ساخت دربارهٔ قاب، مدت، صدا و زیرنویس سؤال کند. اگر مستقیم در ترمینال هستی، از ریشهٔ مخزن این فرمان را اجرا کن و به پرسش‌ها جواب بده:

```sh
node vox_style_explainer/create.mjs ../my-video motion
```

فرمان بالا پروژهٔ قابل ویرایش را آماده می‌کند. موضوع و خواسته‌ها در `qa/brief.json` ذخیره می‌شوند. خودت یا دستیار باید محتوای نمونه، صحنه و منابع را با موضوع تازه هماهنگ کنید. [مراحل ساخت و بازبینی](vox_style_explainer/WORKFLOW.md)

## تست نمونهٔ آماده

```sh
node vox_style_explainer/create.mjs ../vox-demo motion --demo
cd ../vox-demo
npm ci
npm test
npm run scan
```

`motion --demo` یک نمونهٔ شش‌ثانیه‌ای بدون صداست. برای تک‌تصویر، `opening`، `detail` یا `result` را انتخاب کن. در اسکیل Vox، قالب `hormuz --demo` قاب کامل گزارش هرمز را بازسازی می‌کند.

**پیش‌نیازها:** Node.js ۲۰ یا جدیدتر، npm و Chrome یا Chromium. برای صحنه‌های سه‌بعدی WebGL2 و برای خروجی ویدیو FFmpeg و FFprobe لازم است. نصب اولیهٔ بسته‌ها به شبکه یا کش npm نیاز دارد.

متن و زمان‌بندی در `qa/plan.json` و کد صحنه در `components/scene.js` است. پس از هر تغییر دوباره `npm run scan` را اجرا کن. تصاویر و گزارش‌ها را طبق [راهنمای بازبینی](README-FA.md) بررسی کن و سپس `npm run verify` و `npm run export` را اجرا کن.
