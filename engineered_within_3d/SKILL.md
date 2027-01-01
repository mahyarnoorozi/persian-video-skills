---
name: engineered_within_3d
description: "⚙️ Three.js production kit for 3D mechanical engineering cutaway & exploded-view explainers: procedural mechanisms, meshed gears, X-ray shells, glowing energy/fluid flows, neural TTS with word-level sync, headless Chrome WebGL capture, and -14 LUFS FFmpeg MP4 muxing. Use whenever the user wants a 3D mechanical cutaway or how-machines-work explainer. فارسی: برش سه‌بعدی قطعات و طرز کار دستگاه؛ راست‌به‌چپ، سنجش متن و کنترل اجباری پیش از رندر. کیت اجرایی مستقل از مدل، نمونه و مقایسهٔ تصویری. پیش از ساخت فقط مشخصات نامعلوم مثل قاب، مدت، زبان، صدا و زیرنویس را بپرس."
---

# ⚙️ EngineeredWithin — 3D Mechanical Engineering Cutaway

A self-contained, end-to-end production lineup built on **Three.js + Vite + procedural 3D mechanisms & cutaway shaders**, **neural TTS** (when requested, with verified timing events), **headless Chrome / Playwright WebGL capture**, and **FFmpeg MP4 muxing**.

## گفتار واقعی و زیرنویس با TinyASR

برای گرفتن متن از فایل صوتی یا ویدیو، زیرنویس SRT/VTT و زمان واژه‌ها، [اسکیل TinyASR](../tinyasr-subtitles/SKILL.md) و [راهنمای اجرا](../tinyasr-subtitles/references/workflow.md) را بخوان. پوشه tinyasr-subtitles باید همراه این سبک نصب شود؛ در نصب تکی آن را از همین مخزن در کنار این پوشه بگذار. برای تک‌تصویر، کار بی‌صدا یا وقتی زیرنویس و متن گفتار لازم نیست، این مرحله را اجرا نکن.

TinyASR روی دستگاه اجرا می‌شود؛ راهنمای آن استخراج از فایل، ورودی زنده PCM، تشخیص زبان، واژه‌های تخصصی و پاراگراف‌بندی را پوشش می‌دهد. مدل فارسی سبک پیش‌فرض است؛ زبان دیگر با مدل مناسب انتخاب می‌شود. خروجی ASR پیش‌نویس است: نام‌ها، اعداد و همگامی را با صدای واقعی بررسی کن. برای اتصال به این کیت از propose-plan.mjs استفاده کن؛ متن ترجمه را با زمان واژه‌های زبان اصلی اشتباه نگیر. انتخاب صریح موتور دیگر و مشخصات سفارش محفوظ‌اند و گیت‌های بررسی و خروجی این سبک همچنان لازم‌اند.

## قاب خروجی و ناحیهٔ امن — اصلاح تمام‌قاب

سفارش تازه به‌صورت پیش‌فرض framing: "fullbleed" است. بوم و رندر سه‌بعدی دقیقاً ابعاد خروجی را دارند؛ پس‌زمینه و محیط تا لبه‌ها ادامه پیدا می‌کنند. نسبت دوربین از عرض تقسیم بر ارتفاع همان خروجی گرفته می‌شود. ناحیهٔ امن عنوان و زیرنویس فقط فضای سوژه و نوشته را تنظیم می‌کند و قاب رندر را کوچک نمی‌کند. در صحنه‌های دوبعدی، local(bounds, draw) محدودهٔ واقعی سوژه را می‌گیرد؛ نسبت ثابت ۱۰۰۰×۹۰۰ محدودیت بوم نیست. جای متن را با هندسهٔ واقعی نگه دار.

برای نمای تصویری تمام‌قاب، تصاویر محلی به‌صورت cover رسم می‌شوند؛ params.artFit: "contain" انتخاب صریح برای نمایش کامل سند است. اگر تصویر سوژهٔ حساس دارد، params.artFocus: [x,y,w,h] را در مختصات نرمال‌شدهٔ تصویر مشخص کن و برش را واقعاً بررسی کن. تصاویر پس‌زمینه را به‌جای سوژهٔ اصلی محافظت‌شده ثبت نکن.

framing: "inset" فقط برای سفارش صریحِ قاب داخل قاب یا بازتولید مراجع قدیمی است؛ آن را برای رفع آزمون به سفارش جدید تحمیل نکن. نمونه‌های فنی قدیمی در templates با همین حالت صریح حفظ شده‌اند؛ create.mjs با فایل سفارش برای پروژهٔ تازه حالت تمام‌قاب را اعمال می‌کند. مراجع قدیمی دستور ترکیب‌بندی تمام سفارش‌ها نیستند. فضای سفید وایت‌برد یا کاغذ کلاژ یک انتخاب هنری است، نه الزام محصورکردن همهٔ سبک‌ها در کادر مرکزی. پس از تغییر قاب، اسکن و مشاهدهٔ واقعی در نسبت خروجی و اندازهٔ گوشی لازم است.

## Before production · اول سفارش را مشخص کن

**First action for a new video:** ask the user in their language for all missing choices in one short message, then WAIT. Do this before setup, scripting, generating assets, creating a project or rendering. Read the conversation and supplied files first. Preserve known choices. Never substitute a preset, example duration or demo for an answer. If everything is clear, proceed without a second confirmation.

برای سفارش تازه، فقط پرسش‌های بی‌پاسخ را **یک‌جا** بپرس. اگر ابزار پرسش چندگزینه‌ای در دسترس است از آن استفاده کن و پاسخ دلخواه را هم باز بگذار؛ وگرنه همین‌ها را در چت بپرس. از کاربر فایل JSON، فرمان یا انتخاب مدل نخواه.

1. **موضوع و متن:** موضوع چیه؟ متن یا سناریوی آماده داری، یا از روی ایده‌ات بنویسم؟
2. **محل انتشار و قاب:** کجا منتشر می‌کنی؟ عمودی `9:16`، افقی `16:9`، مربعی `1:1`، پست `4:5` یا ابعاد دلخواه (عرض × ارتفاع)؟
3. **مدت:** چند ثانیه باشه؟ مثلاً ۱۵، ۳۰، ۴۵، ۶۰، ۹۰ یا هر زمان دیگه. اگه باید با فایل صدات تموم بشه، بگو تا زمان واقعی رو از فایل بگیرم.
4. **زبان و صدا:** نوشته و گفتار به چه زبانی باشن؟ نریشن جدید می‌خوای، صدای آماده داری، فقط موسیقی یا افکت می‌خوای، یا کاملاً بی‌صدا؟
5. **زیرنویس و جزئیات:** زیرنویس روی تصویر باشه؟ اگه لحن، مخاطب، گوینده، لوگو، رنگ، منبع یا نمونهٔ خاصی مدنظرته، همین‌جا بفرست.

موضوع، قاب، مدت ویدیو، زبان، نوع صدا و وضعیت زیرنویس را روشن کن. جزئیات سلیقه‌ای و بستر انتشار اختیاری‌اند. وقتی کاربر مثلاً «افقی» می‌گوید، همان انتخاب را با `1920×1080` اعمال کن. عدد دقیق مثل `1080×1350` جهت را هم مشخص می‌کند. فقط از اسم پلتفرم، جهت یا ثانیه را قطعی فرض نکن. اگر دو خواسته ناسازگارند فقط همان تعارض را روشن کن. اگر کاربر انتخابی را به خودت سپرده، انتخابت را کوتاه اعلام و ثبت کن. تفویض انتخاب مجوز ارسال داده به سرویس خارجی نیست.

برای **تک‌تصویر** فقط موضوع، ابعاد، زبان و متن یا دارایی لازم را بپرس. برای **ویرایش** مشخصات موجود را حفظ کن و فقط تغییر نامعلوم را بپرس. برای درخواست راهنما، ایده، متن یا نقد، فرم ساخت و رندر را اجرا نکن. اگر فقط مدت نامشخص است، تمام سؤال تو همین است: «چند ثانیه باشه؟»

پاسخ‌ها را در یک جمله جمع‌بندی کن و اگر درخواست ساخت روشن است ادامه بده. اگر متن تأییدشده با مدت جا نمی‌شود، پیش از کوتاه‌کردن متن یا تغییر مدت اجازه بگیر. دستورهای این بخش بر پیشنهادهای زمان، پیش‌فرض نمونه و تعداد ایده‌های پایین مقدم‌اند.

## Ready-to-run kit v2.1 · کیت اجرایی مستقل از مدل

**Use the user's current model, any other model they choose, or a human-operated CLI.** No particular AI model, provider, account, service, cloud, API key, companion skill or automatic model switch is required. Never select or change a model on the user's behalf. The same layout and evidence rules apply to everyone. Preserve explicit user choices.

۱. پیش از ساخت، `DESIGN-SYSTEM.md`، `WORKFLOW.md`، `video-qa/README-FA.md`، `references/overview.png` و نمونهٔ خطای `references/rejected-frames/collision.png` را واقعاً بخوان یا مشاهده کن. نمونه‌های فنی را به عنوان انتخاب یا تأیید کاربر معرفی نکن.
۲. پس از مشخص شدن سفارش، طبق `WORKFLOW.md` از پوشهٔ اسکیل فرمان `node create.mjs <new-directory> motion --brief <brief.json>` را برای پروژهٔ تازه اجرا کن. تک‌تصویر: `opening`، `detail` یا `result`. طراحی را از اجزای `components/`، حرکت `animations/timeline.js` و قالب‌های `templates/` آغاز کن. متن و دادهٔ آزمایشی را با موضوع سفارش جایگزین کن. برای پروژهٔ موجود، اجزای مرتبط را در نسخهٔ کاری جداگانه یکپارچه کن.
۳. در پروژه `npm ci`، `npm test` و `npm run scan` را اجرا کن. از مسیر `qa/compare/` مرجع هر نما را با نتیجه کنار هم ببین. هر تغییر ناموجه را برطرف کن. فقط پس از بررسی واقعی، `qa/visual.json` با `comparison` و توضیح تک‌تک هشدارها را تکمیل کن. مسیر `npm run verify` و `npm run export` اجباری است. اگر اجرای ابزار، مشاهده یا شنیدن ممکن نیست، محدودیت را گزارش کن؛ تأییدیهٔ ساختگی ممنوع است.
۴. فقط در محدودهٔ خواستهٔ کاربر کار کن. مثال‌های موضوع، طول، ابزارهای اختیاری و سبک گفتار در ادامه، انتخاب صریح کاربر را لغو نمی‌کنند. این فرایند برای متن یا طرح صرف، رندر رسانه انجام نمی‌دهد.

## Mandatory production checks · قواعد الزامی فارسی و جلوگیری از حدس

**Every creator, every language, including drafts, samples, revisions and single stills.** Read [video-qa/README-FA.md](video-qa/README-FA.md) before production. Apply this section throughout Steps 0–2. For a request limited to planning, critique or text, stay within that scope; never render unsolicited media.

1. **Establish evidence.** Read the brief, prior approvals, actual assets and relevant references. Verify sources, figures, units and timings. Separate facts, reconstructions and design choices. Record the evidence and assumptions in `qa/record.md` once production is authorized. If evidence is missing, retrieve it, omit or qualify the claim, or ask a focused question if it blocks the result. Never invent a measurement, inspection, source, approval or completed render.
2. **فارسی:** اگر درخواست یا محتوای خروجی فارسی است، پیش‌فرض `fa-IR` است؛ زبان صریح سفارش مقدم است. این قواعد فارسی بر مثال‌های لاتین، سرعت گفتار، تعداد کلمات، فونت و مختصات نمونهٔ پایین اولویت دارند. همهٔ نوشته‌ها از جمله زیرنویس، تابلو، نقشه، بافت، برچسب و منبع را فارسی کن، مگر استثنای صریح کاربر. «ی»، «ک»، نیم‌فاصله، ارقام فارسی، ممیز، درصد، واحد و جهت عبارت ترکیبی را کنترل کن. گفتار فارسی را بشنو و مرزهای واقعی واژه یا عبارت را با صوت نهایی تطبیق بده. متن عیناً تأییدشده را حفظ کن.
3. **اندازه‌گیری اجباری:** از وزیرمتن محلی یا فونت فارسی تأییدشده، `lang="fa" dir="rtl"`، `await loadFa()` و وزن واقعی استفاده کن. با `measureText` و `actualBoundingBox*` یا هندسهٔ واقعی DOM/SVG بسنج. عرض حدسی، جای ثابتِ آزمایش‌نشده، جدا کردن حروف و فشردن متن ممنوع است. در `zones()` ابتدا فضای سوژه و زیرنویس را رزرو کن. عنوان و زیرنویس حداکثر دو سطر، در مجموع حداکثر سه گروه متن. پس از حرکت، چرخش و تغییر دوربین، محدودهٔ واقعی نوشته و مانع را دوباره به دست بیاور. برچسب سه‌بعدی به نقطهٔ محلیِ قابل دید روی شیء وصل شود. جا نشد، متن یا زمان یا ترکیب‌بندی را اصلاح کن و دوباره بسنج.
4. **Enforce before rendering.** Use the complete project produced by `create.mjs`; the QA module depends on its sibling directories. Instrument the real renderer, bind `await verify()` from `./video-qa/gate.mjs` at its final Node entry point and follow Stages 2–5 below. Missing files, stale evidence, clipping, overlap, fallback fonts, wrong language, uncertain sync or unreadable content block release. Repair and rerun. Never bypass a failing check, fabricate a review or present a draft as verified.

**کنترل اختصاصی این سبک:** نسبت چرخ‌دنده، جهت حرکت، واحد و تفاوت سرعت با گشتاور را از مدل و محاسبه بررسی کن. مثلاً با ۲۲ دندانهٔ محرک و ۱۰ دندانهٔ متحرک، نسبت سرعت خروجی به ورودی ۲٫۲ است. اتصال خط راهنما را از مختصات محلی همان قطعه پس از دوران و باز شدن پوسته بسنج. برچسب قطعهٔ پنهان را از آن بازه حذف و زمان مناسب را جدا کن. جای درگیری دندانه‌ها باید دیده شود.

---

## 🛠️ Step 0 — Environment & Companion Skills Audit *(after intake)*

### 🔍 0.1 Identify the Platform
Detect whether the machine runs **macOS / Windows / Linux**, then check the toolchain and companion skills in the tables below.

### 📦 0.2 Core Runtime Tools

| 🧰 Tool | 🎯 What It's For |
| :--- | :--- |
| **Node.js (v20+) & npm** | Vite project, rendering engine, Playwright/Puppeteer capture scripts |
| **Python 3 & pip** | Voiceover generation, word-timestamp extraction, DSP SFX / audio mixing |
| **Narration, if requested** | Supplied speech, recorded audio or any approved service with verified alignment. Check locale, timestamps and units. |
| **FFmpeg** | System `ffmpeg` on PATH, or `ffmpeg-static` via npm fallback — `-14 LUFS` mastering and H.264/AAC MP4 muxing |
| **Google Chrome / Chromium** | System browser binary, or Playwright/Puppeteer Chromium — headless 1080p / vertical capture |
| **`yt-dlp`** | Pulling reference YouTube keyframes and metadata for Step 1 |

### 0.3 Optional integrations

The kit is self-contained apart from its documented software dependencies. All named tools or companion skills below are optional examples. Use available equivalents, the supplied reference, or the bundled deterministic renderer. Never silently install agents, change permissions, or upload project data. A reference video is optional if a direct project reference is available.

### ✅ 0.4 Install & Readiness Report
- Check the local runtime and required dependencies only for the requested deliverable.
- Output a short **Environment Readiness Summary** tagged `✅ Ready` / `⚠️ Fallback` / `❌ Needs Action`.
- Then roll straight into Step 1 — or jump directly to Step 2 → Stage 1 if the Style Bible below already covers things and the user wants to start producing right away.

---

## 🎨 Step 1 — Reference Inspection & Style Bible Lock

Start with the bundled references and the user’s examples. If a separate reference study is requested and accessible, these resources may supplement them:

**🎞️ Reference Videos:**
- https://www.youtube.com/shorts/vwdqP2WA7QI
- https://www.youtube.com/shorts/ZMKY7DHjnvI
- https://www.youtube.com/shorts/oxcE3Id2pts
- https://www.youtube.com/shorts/XgBsw_r1nY8
- https://www.youtube.com/shorts/bR8jcgHzDVI
- https://www.youtube.com/shorts/3xoC_6DCePQ

Treat example copy, coordinates, word counts, named fonts and shot-specific numbers as reference material. Validate against this output and its language. For Persian, use the mandatory rules above.

**🔒 Locked Style Bible Pillars** (validate and tighten against the inspected frames):

| 🏛️ Pillar | 📌 What to Lock |
| :--- | :--- |
| **1 · Storytelling & Cause-and-Effect Formula** | Cold-open hook (0–4s: familiar everyday device); step-by-step mechanical causality chain (Input → Energy Conversion → Internal Mechanism → Final Output); 3–5s beats; clear curious narration; "aha" closing payoff |
| **2 · 3D Model Style, Voxel/CAD Aesthetic & Cutaway Grammar** | Geometry language (chunky tactile voxel/pixel-art vs. clean stylized CAD); functional part color-coding (copper coils, brushed steel gears, matte colored shells, rubber grips); shell-slide / X-ray ghosting / exploded-view reveal rules |
| **3 · Kinematics, Physics & Energy-Flow VFX (Three.js-ready)** | Meshed gear ratios; rotary-to-reciprocating linkages/pistons; spring compression; switch clicks; visual flow indicators (glowing electric current pulses, steam/heat/pressure particles, directional force arrows) |
| **4 · Studio Lighting, Materials & Post-Processing** | Clean neutral/dark studio cyclorama backdrop; three-point studio + rim lighting; soft contact shadows/AO; selective bloom on glowing circuits/heat/steam; subtle vignette; ACES tone mapping |
| **5 · Framing, Camera Moves, Callouts & Sound Design** | Safe-zone framing; smooth orbital camera moves & macro mechanism dives informed by **`cinematic-skills`**; crisp component callout tags/leader lines; burned-in speech-aligned whole-word or phrase captions; satisfying mechanical foley SFX (clicks, whirs, gear hums, steam hisses) |

---

## 🚀 Step 2 — 5-Stage Video Production Pipeline

### 🟡 Stage 1 — Apply the answers already given

Use the brief collected at the start. Keep the user's aspect ratio, exact runtime, language, audio, captions, source material and prior decisions. A supplied topic is enough to develop the requested script. The examples below are optional. Only pitch topics if requested or if the user wants help choosing one. Adapt pitch count, runtime, shot count and audio to the brief. Never ask for a second approval of settled choices.

Optional example, only for a request for ideas: pitch **5 compelling 45–60s 'How Everyday Machines Actually Work' topics** suited to 3D cutaway & exploded-view visualization (e.g., mechanical watches, retractable ballpoint pens, pin-tumbler locks, washing machine transmissions, noise-canceling headphones, jet engines, espresso machines). Each idea needs: **Title**, **1-line Hook**, **Core Internal Mechanism Shown**, **Satisfying Visual Payoff**.

### 🟢 Stage 2 — Beat Sheet, Voiceover / Audio & Word-Level Timing

**Required before layout:** Prepare independent `qa/plan.json` cues, beats, protected details, brief and review points as specified in the guide. For narration, use the supplied audio or an available voice for the target language. Verify the actual event units and audio duration. Normalize real alignment to `qa/timings.json` in seconds. Phrase-only alignment permits phrase-level emphasis only. For silent or still work omit audio steps. Explicit user choices override example durations, pitch counts and formats.

Once the brief is clear and production requested, apply only the relevant steps:

1. **Cause-and-Effect Script & Beat Map** — write a tight, crystal-clear 45–60s script (or map the user's custom script) into **3–5s mechanical beats** tracing user trigger → power source → internal gears/linkages/circuits → final motion.
2. **Voiceover & Word-Level Timing** — synthesize engaging narration with the selected voice when needed and use measured speech alignment (`qa/timings.json`) to drive cutaway reveals, component callouts, energy pulses, and burned-in captions.
3. **Mechanical Sound Design** — build and mix satisfying mechanical foley SFX (switch clicks, motor hum, gear ticks, pressure/energy whooshes) plus a minimalist clean underscore beneath the voiceover, mastered to **`-14 LUFS`**.

### 🔵 Stage 3 — Modular Visual Engine Build (matched to the chosen aspect ratio)

**Required instrumentation:** Use `video-qa/layout.mjs` to fit Persian text. Expose `window.videoQA.measure(frameIndex)` from the live composition, returning actual output-pixel boxes, transformed ink, cards, protected areas and projected anchors. Include text on props and maps. Measure the longest and most crowded state before scaling production. For other languages retain their typography and provide measured geometry via the same interface.

Assemble a complete, self-contained Vite project framed for the selected canvas (including `1080×1920`, `1920×1080`, `1080×1080`, `1080×1350` or a custom size):
- Apply **`threejs-skills`** to build an authentic, multi-part 3D mechanical assembly with accurate kinematics (meshed gears, cams, pistons, springs, coils, and an outer casing that smoothly slides away, explodes, or ghosts into X-ray cutaway mode), plus glowing energy/current/fluid particle flows, studio lighting, shadows, bloom, and ACES tone mapping.
- Apply **`cinematic-skills`** for smooth 3D camera choreography (hero orbit → shell cutaway push-in → macro close-up → reassembly pull-back) with aspect-aware safe zones and clean floating component labels.
- Build a deterministic, beat-driven **`DirectorTimeline`** (`setTime(t)`) synced to `qa/timings.json` with lower-middle speech-aligned whole-word or phrase captions and verified forward/reverse seeking.

### 🟣 Stage 4 — Visual, Technical & Sync QA *(self-check and fix)*

**Blocking check:** Run `npm test` and `npm run scan` in the project. Follow the visual comparison contract in `WORKFLOW.md`. Check `qa/geometry.jsonl` and `qa/scan.json`. Actually open every required PNG in `qa/inspect/`, inspect at full and phone size, review the transition peaks, check copy and listen to the aligned speech. Only then write observations and the matching scan ID to `qa/visual.json`. Run `node video-qa/gate.mjs verify`. A unit test or build alone cannot clear this step. Every edit requires fresh evidence.

- During the scan above, use the built-in headless browser harness to capture exact target-resolution PNG screenshots of **every beat / shot** (plus a contact sheet), while checking **forward and reverse seeking** on `window.DirectorTimeline.setTime(t)`.
- Make sure you see **0 console / WebGL errors**, zero mesh clipping or detached mechanical parts, clear cutaway visibility, readable component callouts, balanced studio lighting / bloom, safe-zone caption clearance, and tight audio-caption sync.
- Use the image-reading tool to inspect scan samples and a contact sheet before signing the review. If any issue appears, fix the source, rebuild, rescan, inspect and verify again. Keep review files outside `dist/`.

### 🔴 Stage 5 — Final Render, Verification & Handoff

**Release condition:** Use `npm run export`; the entry point calls `await verify()` before capture; a nonzero exit stops the final render. For an MP4, also run `node video-qa/gate.mjs final path/to/output.mp4` after encoding. Compare measured stream and loudness results to the brief and inspect actual encoded samples and audio. For a requested still, verify its exported dimensions and inspect the actual still instead. Report output path, checked scope, evidence paths, decisions and any limitations. With missing evidence, give the specific blocker and no success claim.

- Capture all frames at **30fps** (or **60fps** if requested) and pipe them into FFmpeg to mux the final **MP4** (`libx264`, `-crf 18`, `-pix_fmt yuv420p`, `aac 192k`, `-movflags +faststart`) with the mastered **`-14 LUFS`** audio mix.
- Run final verification: FFmpeg stream / codec / resolution / loudness check plus an encoded-MP4 spot-check frame strip.
- **Deliver the result:** provide the requested artifact and evidence paths. Open it locally only when appropriate for the current environment.
