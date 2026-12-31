# راهنمای TinyASR برای اسکیل‌های ویدیویی

فرمان‌های زیر از ریشهٔ مخزن‌اند. برای نصب اسکیل مستقل، پوشهٔ tinyasr-subtitles را کامل در کنار سبک دلخواه در پوشهٔ skills قرار بده؛ مسیرهای scripts به همین اسکیل تعلق دارند. این مسیر برای هر مدل و دستیار یا اجرای مستقیم CLI یکسان است و کلید API نمی‌خواهد.

## نصب یک‌باره

~~~sh
node tinyasr-subtitles/scripts/setup.mjs --model fa
~~~

فقط اجرای setup به شبکه نیاز دارد. fa.tzf.gz در نسخهٔ ثابت حدود ۳۴٫۲ MiB (۳۵٫۸ MB)، فایل VAD حدود ۱٫۹ MB و موتور WebAssembly کمتر از ۱ MB است. حجم فشرده با مصرف RAM یکسان نیست. برنامه Rust، Python یا PyTorch نصب نمی‌کند. مسیر cache با --cache یا TINYASR_CACHE قابل تغییر است. runtime و مدل‌ها در assets.json با commit، تعداد بایت و SHA-256 ثابت شده‌اند؛ خطای یکپارچگی متوقف می‌شود و خودکار با فایل دیگری جایگزین نمی‌شود.

برای فایل انگلیسی نیز مدل مربوط را یک‌بار بگیر:

~~~sh
node tinyasr-subtitles/scripts/setup.mjs --model en-fa
~~~

مدل دو زبان در این نسخه حدود ۳۰٫۱ MB است و هر بار --language en یا --language fa می‌گیرد. cache مشترک است؛ آن را به Git یا بستهٔ هر سبک اضافه نکن. منابع: [کد TinyASR](https://github.com/dkaraush/tinyasr)، [مدل‌ها](https://huggingface.co/TelegramMessenger/TinyASR). مجوز upstream و مدل‌ها Apache-2.0 است؛ نسخهٔ مجوز در licenses/ قرار دارد. ارجاع دادهٔ آموزشی و Silero VAD در README اصلی آمده است. موتور تغییر داده نشده و فایل اجراییِ upstream دانلود می‌شود.

## استخراج متن و زیرنویس

~~~sh
node tinyasr-subtitles/scripts/transcribe.mjs \
  --input /path/to/local-video.mp4 --output /path/to/new-speech-folder \
  --model fa --language fa
~~~

ورودی باید فایل محلی باشد. اولین stream صوتی با FFmpeg به PCM شناور تک‌کانالهٔ ۱۶ کیلوهرتز برای ASR تبدیل می‌شود؛ مبدأ زمان فایل حفظ می‌شود و سکوت‌های بین گفتار حذف نمی‌شوند. فایل اصلی تغییر نمی‌کند. قطعه‌های حداکثر پنج‌ثانیه‌ای وارد API فایل TinyASR می‌شوند؛ خود موتور پنجرهٔ پیوسته را مدیریت می‌کند. در این مسیر درخواست شبکه وجود ندارد. با --audio-stream 1 می‌توان دومین stream صوتی را انتخاب کرد (صفرمبنا). Node.js با پشتیبانی WebAssembly SIMD و FFmpeg لازم‌اند؛ عملکرد هر دستگاه باید همان‌جا سنجیده شود.

پوشهٔ خروجی باید تازه باشد:

| فایل | کاربرد |
| --- | --- |
| transcript.txt | تمام متن گفتار |
| transcript.json | واژه‌های خام، زمان‌ها بر حسب ثانیه، عبارت‌ها و مشخصات نسخه |
| timings.json | واژه و start/end برای ابزار زمان‌بندی پروژه |
| captions.srt / captions.vtt | عبارت‌های زیرنویس با زمان‌های ASR |
| translations.template.json | متن هر شناسهٔ ثابت برای ترجمهٔ اختیاری |

مرز واژه، مکث و پایان جمله برای تقسیم عبارت استفاده می‌شوند. سقف طول متن معیار تقسیم است؛ اندازه‌گیری فونت و خوانایی با ابزار چیدمان انجام می‌شود. نام خاص، عدد، مرز زمانی، نویز، لهجه و گفتار چندزبانه را بازبینی کن. فایل بدون گفتار متن و زیرنویس خالی می‌دهد؛ متن ساختگی تولید نمی‌شود. زمان نامعتبر یا هم‌پوشان خطاست و با زمان فرضی اصلاح نمی‌شود. متن تأییدشده را بی‌اجازه بازنویسی نکن.

آزمون یک نمونه، برتری عمومی دقت نسبت به Whisper را اثبات نمی‌کند. TinyASR مسیر سبک پیش‌فرض این اسکیل برای کار آفلاین است؛ مقایسهٔ دقت به فایل هدف و شاهد مستقل نیاز دارد.

## اتصال به پروژهٔ یکی از ۱۲ سبک

ابتدا فایل گفتار نهایی و طول آن را آماده کن؛ در صورت لزوم طبق سفارش سکوت ابتدا/انتها را به صوت نهایی اضافه کن. ASR را روی همین نسخه اجرا کن:

~~~sh
node tinyasr-subtitles/scripts/propose-plan.mjs \
  --plan /path/to/video-project/qa/plan.json \
  --transcript /path/to/new-speech-folder/transcript.json \
  --narration public/voice.wav \
  --output /path/to/video-project/qa/plan.proposed.json
~~~

مسیر narration نسبت به پروژه است و باید به فایل واقعی گفتار اشاره کند. طرح فعلی، brief، صوت و تأییدیه‌های QA تغییر نمی‌کنند. طول صوت بیشتر از مدت پروژه خطاست. نام نماها، قاب، مدت و نوشته‌های غیرزیرنویس حفظ می‌شوند. طرح پیشنهادی زیرنویس‌های قبلی را با عبارت‌های ASR جایگزین می‌کند و speech=[اولین‌واژه،آخرین‌واژه] را صفرمبنا می‌گذارد.

متن را اصلاح و مرزها را با شنیدن کنترل کن. پس از پذیرش تغییر، timings.json را به qa/timings.json و طرح بازبینی‌شده را به qa/plan.json منتقل کن. صوت واقعی را در مسیر narration نگه دار. سپس npm test، npm run scan، بازبینی واقعی، npm run verify و npm run export طبق WORKFLOW همان سبک اجرا شوند. این ابزار مجوز عبور از گیت یا ثبت خودکار شنیدن/دیدن نمی‌دهد.

## ترجمهٔ زیرنویس با حفظ زمان‌ها

TinyASR گفتار را تشخیص می‌دهد؛ ترجمه را انجام نمی‌دهد. پس از مشخص‌شدن زبان مقصد، با مترجم منتخب کاربر یک کپی از translations.template.json را ترجمه کن. هر شناسه دقیقاً یک متن غیرخالی داشته باشد؛ شناسه را تغییر نده. ترجمه فقط متن می‌خواهد؛ صوت خصوصی را خودکار آپلود نکن.

~~~sh
node tinyasr-subtitles/scripts/translate.mjs \
  --transcript /path/to/new-speech-folder/transcript.json \
  --translations /path/to/translated-text.json \
  --language en --output /path/to/new-speech-folder/english
~~~

خروجی english.srt، english.vtt و english.json است. همهٔ start/end و speech منبع حفظ می‌شوند. ترجمهٔ ناقص، شناسهٔ اضافه، متن خالی و شکستن ساختار فایل رد می‌شوند. برای نمایش ترجمه روی ویدیو، متن cue را با نگه‌داشتن speech و مرز عبارت عوض کن؛ timings.json همچنان واژه‌های زبان صوت منبع است. زبان نوشتهٔ plan و brief را با خواستهٔ مالک هماهنگ و چیدمان را دوباره بررسی کن. برای ترجمه تأکید واژه‌ای نساز؛ نگاشت واژه‌های ترجمه به صوت موجود نیست.

## آزمون ابزار

~~~sh
cd tinyasr-subtitles
npm test
~~~

این آزمون‌ها به دانلود مدل نیاز ندارند. اجرای واقعی مدل، بررسی متن/صدا و پذیرش ویدیو مراحل جدا هستند. پس از setup می‌توان مدل را با شبکهٔ مسدود اجرا کرد؛ نبود asset نباید دانلود خودکار یا جایگزینی موتور ایجاد کند.

## همه قابلیت‌های موتور و مرز آن‌ها

| قابلیت | مسیر این اسکیل |
| --- | --- |
| متن، نشانه‌گذاری و زمان واژه از فایل‌های ضبط‌شده | transcribe.mjs؛ گذر دوم full-context با پنجره محدود؛ --beam از ۱ تا ۱۶، پیش‌فرض ۴ |
| متن زنده، مکث و پایان نوبت گفتار | stream.mjs؛ رویدادهای partial / commit / eou / replace، همراه --low-cpu true |
| مدل‌های زبان و گونه‌های نوشتاری | کل کاتالوگ رسمی همان نسخه در assets.json؛ فقط مدل لازم دانلود می‌شود |
| راهنمای نام‌ها و اصطلاحات تخصصی | --context فایل JSON؛ title، description، caption و score اختیاری |
| تشخیص زبان از گفتار با حذف سکوت و نویز از ورودی تشخیص | detect-language.mjs و مدل اختیاری tinylid + Silero VAD |
| پاراگراف‌بندی متن طولانی | --paragraphs true و مدل اختیاری tinypar؛ خط‌ها در متن و rawWords حفظ می‌شوند |
| SRT/VTT، تقسیم عبارت، قالب ترجمه و اتصال به طرح | ابزارهای همین اسکیل؛ خروجی مشتق از زمان‌های واقعی ASR |
| اجرای native یا مرورگر و چندنخی | API رسمی upstream؛ CLI همراه این اسکیل Node/WASM تک‌نخی است |

برای انتخاب زبان [جدول مدل‌ها و کدهای دقیق](models.md) را بخوان؛ SHA-256 و نسخه ثابت در assets.json هستند. برای مثال ar، tr-az، fr-de، en-ru-uk و zh قابل انتخاب‌اند. برای گونه نوشتاری کد دقیق همان فهرست را بده. این کاتالوگ وعده آزمون واقعی تک‌تک زبان‌ها نیست. هر اجرا فقط یک زبان تشخیص گفتار دارد؛ تشخیص زبان، ترجمه یا تشخیص گوینده‌های مختلف نیست. تفکیک هویت گویندگان، حذف موسیقی، بازسازی صدا، خلاصه‌سازی و هم‌ترازی اجباری متن دلخواه قابلیت این ابزار نیستند. از ترنسکریپت بازبینی‌شده می‌توان برای خلاصه، جستجو، فصل‌بندی و انتخاب کلیپ در دستیار استفاده کرد؛ این‌ها مراحل بعدی‌اند و نباید کلمه یا زمان ساختگی به ASR نسبت داده شود.

### نام‌ها و پاراگراف‌بندی

~~~sh
node tinyasr-subtitles/scripts/setup.mjs --model fa --extras paragraph
node tinyasr-subtitles/scripts/transcribe.mjs --input /path/to/speech.wav --output /path/to/new-result --model fa --language fa --paragraphs true --context /path/to/context.json
~~~

نمونه context.json: {"title":"OpenCode TinyASR", "description":"نام ابزارهای این آموزش", "caption":"وزیرمتن", "score":1.5}. score مثبت است و افزایش آن تضمین دقت نمی‌دهد. متن راهنما را از موضوع و نام‌های مجاز بگیر؛ ASR همچنان باید آنچه گفته شده را گزارش کند. فایل راهنما محلی می‌ماند. tinypar حدود ۷۱۵ KB و اختیاری است؛ مرز پاراگراف واژه گفتاری جدید نیست و به timings.json وارد نمی‌شود.

### تشخیص زبان محلی

~~~sh
node tinyasr-subtitles/scripts/setup.mjs --model fa --extras lid
node tinyasr-subtitles/scripts/detect-language.mjs --input /path/to/video.mp4 --candidates fa,en
~~~

tinylid حدود ۳٫۹ MB است. حداکثر ۶۰ ثانیه اول فایل خوانده می‌شود و موتور روی نخستین ۳۰ ثانیه گفتار کار می‌کند. خروجی شامل language، confidence و speechDetected است. candidates اختیاری است؛ محدودکردن آن به زبان‌های واقعا محتمل مفید است. زبان بیرون فهرست هم ممکن است به نزدیک‌ترین گزینه نسبت داده شود، پس امتیاز را قطعیت نگیر. با سکوت، language و confidence خالی‌اند؛ خودسرانه فارسی یا انگلیسی فرض نمی‌شود. پس از تشخیص، مدل مناسب را صریح انتخاب و در صورت نیاز setup کن؛ خود فرمان تشخیص دانلود نمی‌کند.

### گفتار زنده یا پخش مرحله‌ای

~~~sh
# شبیه‌سازی پردازش زنده از فایل؛ خروجی NDJSON است
node tinyasr-subtitles/scripts/stream.mjs --input /path/to/speech.wav --model fa --language fa > /path/to/new-events.jsonl
# PCM خام: mono، f32le، 16000Hz؛ ورودی را اجراکننده مجاز فراهم می‌کند
node tinyasr-subtitles/scripts/stream.mjs --input - --model fa --language fa < /path/to/audio.f32 > /path/to/new-events.jsonl
~~~

هر خط یک رویداد JSON است. partial فقط پیش‌نویس لحظه جاری است و باید جایگزین شود، نه به متن نهایی چسبانده شود؛ commit واژه‌های نهایی را اضافه می‌کند. eou زمان و امتیاز پایان نوبت است؛ احتمال پایان جمله به معنی شناسایی گوینده نیست. اگر tinypar فعال باشد، replace در پایان کل واژه‌های نهایی را با متن پاراگراف‌بندی‌شده جایگزین می‌کند. زمان‌ها از ابتدای PCM یا فایل‌اند. برای خروجی زیرنویس فایل کامل، transcribe.mjs انتخاب معمول است. میکروفن، وب‌سوکت یا ضبط تماس توسط این اسکیل فعال نمی‌شوند. redirect ترمینال ممکن است فایل موجود را بازنویسی کند؛ مقصد تازه بده.

### مسیرهای native و مرورگر

برای ادغام در محصول از [هدر API نسخه ثابت](https://github.com/dkaraush/tinyasr/blob/c2e03f26442ab2e4b9e14c3919a85eede2f86d84/include/tinyasr.h)، [API تشخیص زبان](https://github.com/dkaraush/tinyasr/blob/c2e03f26442ab2e4b9e14c3919a85eede2f86d84/include/tinylid.h) و [نمونه مرورگر](https://github.com/dkaraush/tinyasr/tree/c2e03f26442ab2e4b9e14c3919a85eede2f86d84/web) استفاده کن. Rust با c-api، SIMD و اجرای چندنخی upstream اختیاری‌اند؛ این CLI برای نصب سبک به آن‌ها نیاز ندارد. نوشتن اپ native یا رابط میکروفن مرحله جداگانه مطابق سفارش است؛ این تغییر اسکیل چنین محصولی را ساخته یا آزمایش‌شده اعلام نمی‌کند. نوع استفاده، مجوز Apache-2.0 موتور و مدل‌ها و اعتبار Silero VAD (MIT) را حفظ کن.

## اجرای دوباره آزمون واقعی

~~~sh
TINYASR_CACHE=/path/to/verified-cache ASR_TEST_AUDIO=/path/to/authorized-persian-speech.wav node --test tinyasr-subtitles/tests/real-engine.test.mjs
~~~

برای این مجموعه، setup فارسی با extras برابر lid,paragraph را قبلا اجرا کن. ورودی گفتار محلی باید فارسی و دارای بیش از ۲۰ واژه باشد. بدون این متغیرها آزمون‌های واقعی skip می‌شوند؛ npm test به‌تنهایی اجرای مدل را ثابت نمی‌کند. [گزارش اجرای این نسخه](../test-results.json) تفاوت آزمون آفلاین، مدل واقعی، زبان‌های آزموده و پذیرش انسانی را ثبت می‌کند. صوت و ترنسکریپت آزمون را وارد commit نکن.
