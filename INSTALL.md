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
