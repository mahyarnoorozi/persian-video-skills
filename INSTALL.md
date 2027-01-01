# نصب اسکیل‌ها

منبع نصب و به‌روزرسانی، شاخهٔ `main` همین مخزن است. برای نصب با دستیار هوش مصنوعی، این راهنما را پیش از کپی فایل‌ها بخوان.

## دریافت سورس

```sh
git clone --branch main --single-branch https://github.com/mahyarnoorozi/persian-video-skills.git
cd persian-video-skills
```

اگر قبلاً clone کرده‌ای، ابتدا تغییرات محلی را بررسی و حفظ کن؛ برای به‌روزرسانی یک checkout تمیزِ شاخهٔ main از `git pull --ff-only` استفاده کن. فایل‌های کاربر را با reset یا overwrite حذف نکن. دانلود ZIP شاخهٔ main از صفحهٔ مخزن هم ممکن است.

## ثبت در دستیار

مسیر skills را از تنظیمات یا دستورهای همان دستیار مشخص کن؛ مسیر نصب همهٔ دستیارها یکسان نیست. برای مثال، در Codex معمولاً `~/.codex/skills/` و در OpenCode `~/.config/opencode/skills/` است. مسیر سفارشیِ تعیین‌شده توسط کاربر مقدم است. اگر محیط مقصد معلوم نیست، آن را مشخص کن.

این ۱۴ پوشه را به‌صورت کامل و در کنار هم در مسیر skills مقصد کپی کن:

```text
3d-map-explainer
all_answers_science
cgp-grey-style
engineered_within_3d
fern_3d_documentary
minutephysics_explainer
paint_explainer
rick_clips_3d_explainer
roblox_style_3d
vox_style_explainer
zackd_films_explainer
zelva_parallax_story
mano-motion
tinyasr-subtitles
```

اگر کاربر فقط یک سبک می‌خواهد، همان پوشه را کامل نصب کن؛ برای استخراج گفتار و زیرنویس، tinyasr-subtitles را هم کنارش قرار بده. کل مخزن را به‌عنوان یک اسکیل واحد و SKILL.md را بدون فایل‌های همراه نصب نکن. در به‌روزرسانی نصب موجود، تغییرات شخصی را پیش از جایگزینی حفظ کن.

پس از کپی، وجود SKILL.md و فایل‌های همراه هر پوشه را بررسی کن. اگر دستیار اسکیل‌های تازه را در جلسهٔ جاری نمی‌بیند، جلسهٔ تازه باز کن.

## پایان نصب: معرفی سبک‌ها به کاربر

بعد از کپی و بررسی موفق فایل‌های اسکیل‌ها، در پاسخ پایان نصب ابتدا نتیجهٔ نصب را کوتاه بگو و سپس فهرست زیر را به فارسی نشان بده. نام هر سبک باید کنار توضیح کوتاه و ساده‌اش باشد؛ فقط نام پوشه‌ها یا لینک مخزن کافی نیست. پیش از انتخاب سبک، سؤال‌های موضوع، ابعاد و مدت را مطرح نکن.

| شماره | سبک | توضیح ساده |
| --- | --- | --- |
| ۱ | [3D Map](3d-map-explainer/SKILL.md) | نقشهٔ سه‌بعدی برای نمایش مکان‌ها و مسیرها |
| ۲ | [All Answers](all_answers_science/SKILL.md) | توضیح علمی با معما و تصویرهای ساده |
| ۳ | [CGP Grey](cgp-grey-style/SKILL.md) | توضیح ساده با آدمک کارتونی و نمودار |
| ۴ | [Engineered Within](engineered_within_3d/SKILL.md) | نمایش سه‌بعدی قطعات و طرز کار دستگاه‌ها |
| ۵ | [Fern](fern_3d_documentary/SKILL.md) | مستند سه‌بعدی با نور و فضای سینمایی |
| ۶ | [MinutePhysics](minutephysics_explainer/SKILL.md) | توضیح علمی با نقاشی روی تختهٔ سفید |
| ۷ | [Paint Explainer](paint_explainer/SKILL.md) | کارتون رنگی با خط‌های ضخیم و شوخی تصویری |
| ۸ | [Rick Clips](rick_clips_3d_explainer/SKILL.md) | شخصیت کارتونی در محیط سه‌بعدی |
| ۹ | [Roblox Style](roblox_style_3d/SKILL.md) | شخصیت‌های مکعبی در فضای شبیه بازی |
| ۱۰ | [Vox](vox_style_explainer/SKILL.md) | گزارش تصویری با عکس، نقشه و نمودار |
| ۱۱ | [Zack D. Films](zackd_films_explainer/SKILL.md) | نمایش سه‌بعدی اجسام و اتفاق‌ها برای توضیح یک موضوع |
| ۱۲ | [Zelva](zelva_parallax_story/SKILL.md) | قصه با تصویرهای آبرنگی و حرکت لایه‌های تصویر |
| ۱۳ | [Mano Motion · پلاک ۲۷](mano-motion/SKILL.md) | داستان مشاغل با کارتون دوبعدی و راهنمای ضبط صدا |

TinyASR ابزار مشترک استخراج گفتار و زیرنویس است، نه سبک چهاردهم؛ آن را جدا از فهرست سبک‌ها معرفی کن. اگر فقط بخشی از مجموعه نصب شده، وضعیت نصب گزینه‌ها را دقیق بگو و گزینهٔ نصب‌نشده را نصب‌شده معرفی نکن. محدودیت فعلی Mano Motion قاب عمودی ۹:۱۶ است؛ آن را هنگام انتخاب این سبک روشن کن.

اگر سبک هنوز مشخص نیست، بعد از فهرست فقط بپرس: «کدام سبک را می‌خواهی؟ شماره یا اسمش را بگو.» و منتظر پاسخ بمان. اگر کاربر قبلاً سبک را انتخاب کرده، انتخابش را حفظ کن و دوباره نپرس. نمایش فهرست پس از نصب به‌تنهایی درخواست ساخت ویدیو نیست.

پس از انتخاب سبک، روال فعلی همان اسکیل را ادامه بده: سؤال‌های بی‌پاسخ دربارهٔ موضوع و متن، ابعاد، ثانیه، زبان، صدا و زیرنویس را **یک‌جا** بپرس، نه در چند مرحلهٔ جدا. مواردی را که کاربر قبلاً گفته دوباره نپرس. انتخاب سبک را نیز همراه سفارش ثبت کن.

## وابستگی‌ها و اولین اجرا

برای ۱۲ کیت JavaScript، Node.js ۲۰ یا جدیدتر، npm و Chrome/Chromium لازم است؛ صحنه‌های سه‌بعدی WebGL2 و خروجی MP4 به FFmpeg و FFprobe نیاز دارند. اگر مرورگر پیدا نشد، CHROME_PATH را به فایل اجرایی آن تنظیم کن.

ساخت پروژه از داخل پوشهٔ سبک نصب‌شده انجام می‌شود. برای مثال:

```sh
node create.mjs /path/to/new-video motion
cd /path/to/new-video
npm ci
npm test
npm run scan
```

مقصد پروژه باید تازه باشد. مشخصات سفارش در اجرای create پرسیده می‌شود و می‌توان آن‌ها را طبق WORKFLOW.md با `--brief` هم وارد کرد. پروژهٔ تازه پیش‌فرض تمام‌صفحه دارد؛ `--demo` برای بازسازی نمونهٔ مرجع است. اسکن هندسه جای بازبینی تصاویر و صوت را نمی‌گیرد؛ مراحل verify و export را طبق WORKFLOW.md همان سبک انجام بده.

TinyASR نصب جداگانهٔ Python یا PyTorch و کلید API نمی‌خواهد. برای گفتار فارسی، یک‌بار از داخل پوشهٔ tinyasr-subtitles اجرا کن:

```sh
node scripts/setup.mjs --model fa
```

مدل در کش کاربر ذخیره می‌شود؛ آن را داخل پوشهٔ اسکیل یا Git کپی نکن. مدل‌های تکمیلی و فرمان استخراج متن در references/workflow.md همین اسکیل توضیح داده شده‌اند. برای ساخت تصویر یا ویدیوی بی‌صدا، اجرای مدل گفتار لازم نیست.

## نصب و اجرای mano-motion

این سبک موتور Python/Canvas دارد و create.mjs ندارد. پوشهٔ کامل mano-motion شامل assets، new.py، build.py و WORKFLOW.md را نصب کن. Python 3.10+، Chrome/Chromium، FFmpeg و FFprobe لازم‌اند. از پوشهٔ mano-motion:

~~~sh
python3 -m venv /path/to/venv
/path/to/venv/bin/python -m pip install -r assets/requirements.txt
python3 -B new.py /path/to/new-episode/motion
~~~

ادامهٔ ساخت، بازبینی و رندر در [WORKFLOW.md](mano-motion/WORKFLOW.md) است. با فایل‌های پروژهٔ شخصی یا صوت کاربر نصب عمومی نساز. نمونهٔ همراه گفتار ندارد و به مسیر شخصی سازنده وابسته نیست.
