---
name: minutephysics_explainer
description: "✏️ Vite production kit for MinutePhysics-style 2D whiteboard & hand-drawn marker doodle explainers: SVG stroke-dashoffset live felt-tip drawing with organic ink wobble, warm physical paper texture, sparse Sharpie color-coding, enthusiastic neural TTS with word-level sync, headless Chrome capture, and -14 LUFS FFmpeg MP4 muxing. Use whenever the user wants a MinutePhysics, AsapSCIENCE, or whiteboard doodle explainer video. فارسی: توضیح علمی با نقاشی روی وایت‌برد؛ راست‌به‌چپ، سنجش متن و کنترل اجباری پیش از رندر. کیت اجرایی مستقل از مدل، نمونه و مقایسهٔ تصویری."
---

# ✏️ MinutePhysics — 2D Whiteboard Hand-Drawn Marker Doodle

A self-contained, end-to-end production lineup built on **Vite + crisp SVG `stroke-dashoffset` live marker-drawing engine with organic ink wobble & optional animated marker nib**, **neural TTS** (when requested, with verified timing events), **headless Chrome / Playwright capture**, and **FFmpeg MP4 muxing**.

🧭 **How to operate:** run the 3 steps below in sequence — `Step 0: Environment Check` ➜ `Step 1: Style Bible Lock` ➜ `Step 2: 5-Stage Production`. The QA gate is non-negotiable; never skip it. Confirm missing choices at Stage 1. Existing user-provided choices count as confirmation.

## Ready-to-run kit v2 · کیت اجرایی مستقل از مدل

**Use the user's current model, any other model they choose, or a human-operated CLI.** No particular AI model, provider, account, service, cloud, API key, companion skill or automatic model switch is required. Never select or change a model on the user's behalf. The same layout and evidence rules apply to everyone. Preserve explicit user choices.

۱. پیش از ساخت، `DESIGN-SYSTEM.md`، `WORKFLOW.md`، `video-qa/README-FA.md`، `references/overview.png` و نمونهٔ خطای `references/rejected-frames/collision.png` را واقعاً بخوان یا مشاهده کن. نمونه‌های فنی را به عنوان انتخاب یا تأیید کاربر معرفی نکن.
۲. پس از مشخص شدن سفارش، از پوشهٔ اسکیل `node create.mjs <new-directory> motion` را برای پروژهٔ تازه اجرا کن. تک‌تصویر: `opening`، `detail` یا `result`. طراحی را از اجزای `components/`، حرکت `animations/timeline.js` و قالب‌های `templates/` آغاز کن. متن و دادهٔ آزمایشی را با موضوع سفارش جایگزین کن. برای پروژهٔ موجود، اجزای مرتبط را در نسخهٔ کاری جداگانه یکپارچه کن.
۳. در پروژه `npm ci`، `npm test` و `npm run scan` را اجرا کن. از مسیر `qa/compare/` مرجع هر نما را با نتیجه کنار هم ببین. هر تغییر ناموجه را برطرف کن. فقط پس از بررسی واقعی، `qa/visual.json` با `comparison` و توضیح تک‌تک هشدارها را تکمیل کن. مسیر `npm run verify` و `npm run export` اجباری است. اگر اجرای ابزار، مشاهده یا شنیدن ممکن نیست، محدودیت را گزارش کن؛ تأییدیهٔ ساختگی ممنوع است.
۴. فقط در محدودهٔ خواستهٔ کاربر کار کن. مثال‌های موضوع، طول، ابزارهای اختیاری و سبک گفتار در ادامه، انتخاب صریح کاربر را لغو نمی‌کنند. این فرایند برای متن یا طرح صرف، رندر رسانه انجام نمی‌دهد.

## Mandatory production checks · قواعد الزامی فارسی و جلوگیری از حدس

**Every creator, every language, including drafts, samples, revisions and single stills.** Read [video-qa/README-FA.md](video-qa/README-FA.md) before production. Apply this section throughout Steps 0–2. For a request limited to planning, critique or text, stay within that scope; never render unsolicited media.

1. **Establish evidence.** Read the brief, prior approvals, actual assets and relevant references. Verify sources, figures, units and timings. Separate facts, reconstructions and design choices. Record the evidence and assumptions in `qa/record.md` once production is authorized. If evidence is missing, retrieve it, omit or qualify the claim, or ask a focused question if it blocks the result. Never invent a measurement, inspection, source, approval or completed render.
2. **فارسی:** اگر درخواست یا محتوای خروجی فارسی است، پیش‌فرض `fa-IR` است؛ زبان صریح سفارش مقدم است. این قواعد فارسی بر مثال‌های لاتین، سرعت گفتار، تعداد کلمات، فونت و مختصات نمونهٔ پایین اولویت دارند. همهٔ نوشته‌ها از جمله زیرنویس، تابلو، نقشه، بافت، برچسب و منبع را فارسی کن، مگر استثنای صریح کاربر. «ی»، «ک»، نیم‌فاصله، ارقام فارسی، ممیز، درصد، واحد و جهت عبارت ترکیبی را کنترل کن. گفتار فارسی را بشنو و مرزهای واقعی واژه یا عبارت را با صوت نهایی تطبیق بده. متن عیناً تأییدشده را حفظ کن.
3. **اندازه‌گیری اجباری:** از وزیرمتن محلی یا فونت فارسی تأییدشده، `lang="fa" dir="rtl"`، `await loadFa()` و وزن واقعی استفاده کن. با `measureText` و `actualBoundingBox*` یا هندسهٔ واقعی DOM/SVG بسنج. عرض حدسی، جای ثابتِ آزمایش‌نشده، جدا کردن حروف و فشردن متن ممنوع است. در `zones()` ابتدا فضای سوژه و زیرنویس را رزرو کن. عنوان و زیرنویس حداکثر دو سطر، در مجموع حداکثر سه گروه متن. پس از حرکت، چرخش و تغییر دوربین، محدودهٔ واقعی نوشته و مانع را دوباره به دست بیاور. برچسب سه‌بعدی به نقطهٔ محلیِ قابل دید روی شیء وصل شود. جا نشد، متن یا زمان یا ترکیب‌بندی را اصلاح کن و دوباره بسنج.
4. **Enforce before rendering.** Use the complete project produced by `create.mjs`; the QA module depends on its sibling directories. Instrument the real renderer, bind `await verify()` from `./video-qa/gate.mjs` at its final Node entry point and follow Stages 2–5 below. Missing files, stale evidence, clipping, overlap, fallback fonts, wrong language, uncertain sync or unreadable content block release. Repair and rerun. Never bypass a failing check, fabricate a review or present a draft as verified.

**کنترل اختصاصی این سبک:** متن کامل را با حروف پیوسته بساز و آشکارسازی را با ماسک از راست اجرا کن. لرزش قلم برای شکل‌هاست؛ نقطه و دندانهٔ حرف باید خوانا بماند. دور حباب را از اندازهٔ واقعی نوشته بساز. زیرخط، پیکان، نوک ماژیک و ضربدر در طول رسم از کلمه فاصله داشته باشند. فضای خالی کاغذ را حفظ کن و نتیجهٔ علمی را پیش از نوشتن روی تخته بررسی کن.

---

## 🛠️ Step 0 — Environment & Companion Skills Audit *(auto-run first)*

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
- https://www.youtube.com/watch?v=tmNXKqeUtJM
- https://www.youtube.com/watch?v=xgFKxFX3IwY
- https://www.youtube.com/watch?v=5qYRfCnIITk
- https://www.youtube.com/watch?v=8wDha-G35KA
- https://www.youtube.com/watch?v=QXXqSh5qAuA

Treat example copy, coordinates, word counts, named fonts and shot-specific numbers as reference material. Validate against this output and its language. For Persian, use the mandatory rules above.

**🔒 Locked Style Bible Pillars** (validate and tighten against the inspected frames):

| 🏛️ Pillar | 📌 What to Lock |
| :--- | :--- |
| **1 · Curiosity-First Science Storytelling Formula** | Direct intriguing question/paradox hook (0–5s); step-by-step intuitive setup (`The Setup`); competing hypotheses or decision-matrix breakdown (`Argument for A` vs. `Argument for B`); clear visual *"aha!"* proof; concise conceptual punchline |
| **2 · Physical Paper Canvas & Felt-Tip Ink Aesthetic** | Warm off-white physical paper/whiteboard surface (`#F5F4EF`–`#EFEFE9`) with subtle paper grain and soft vignette; generous **60–75% clean whitespace**; chunky charcoal-black felt-tip marker ink (`#1C1C1C`) with subtle organic hand-drawn wobble (`feTurbulence`) and rounded stroke caps |
| **3 · Sparse Sharpie Color-Coding & Mixed-Media Cutouts** | Royal Blue (`#2563EB`) vs. Tangerine Orange (`#EA580C`) for contrasting choices/forces; Emerald Green (`#16A34A`) for checkmarks/valid zones; Crimson Red (`#DC2626`) for X-marks/contradictions; Sun Yellow (`#FACC15`) for energy/stars; occasional drop-shadowed paper-cutout definition/chart strips |
| **4 · Live Stroke-Drawing Mechanics & Handwritten Typography** | Real-time progressive `stroke-dashoffset` line drawing (optionally traced by a subtle felt-tip marker tip) synced directly to spoken phrases; clean handwritten marker headers with hand-drawn underlines; minimalist doodle figures, thought bubbles, 2×2 payoff grids, orbital/force arrows |
| **5 · Infinite-Whiteboard Framing & Tactile Sound Design** | Overhead tabletop framing with smooth infinite-canvas pans to fresh paper informed by **`cinematic-skills`**; crisp marker-scratch & paper-slide micro-SFX over a light cheerful acoustic-pluck/piano underscore mixed under **`-14 LUFS`** enthusiastic science narration |

---

## 🚀 Step 2 — 5-Stage Video Production Pipeline

### 🟡 Stage 1 — Format, Topic Pitch & Custom Script *(use the confirmed brief)*

Hold off on creating any project files until the user confirms both points below.

1. **Aspect Ratio & Resolution**
   - Horizontal `16:9` (`1920×1080`) — **Default**, classic YouTube whiteboard science explainer
   - Alternative options: `9:16` (`1080×1920`), `16:9` (`1920×1080`), `1:1` (`1080×1080`)
2. **Content Source — pick a pitch or bring your own script**
   - Pitch **5 viral 60–95s MinutePhysics-style whiteboard explainer topics** (counterintuitive physics, decision-theory paradoxes like Newcomb's Problem, astronomy quirks, optics, everyday math puzzles). Each idea needs: **Title**, **0–5s Question Hook**, **Key Hand-Drawn Whiteboard Diagrams / Matrices**, **Crisp 'Aha!' Payoff**.
   - Make it clear the user can either choose one of the five pitches **or** paste their own script / concept (verbatim or rough draft).

> 🛑 **Stop here only if a required choice is still missing. Honor established selections.**

### 🟢 Stage 2 — Beat Sheet, Voiceover / Audio & Word-Level Timing

**Required before layout:** Prepare independent `qa/plan.json` cues, beats, protected details, brief and review points as specified in the guide. For narration, use the supplied audio or an available voice for the target language. Verify the actual event units and audio duration. Normalize real alignment to `qa/timings.json` in seconds. Phrase-only alignment permits phrase-level emphasis only. For silent or still work omit audio steps. Explicit user choices override example durations, pitch counts and formats.

Once the user gives the go-ahead:

1. **Stroke-by-Stroke Whiteboard Beat Sheet** — write a clear, enthusiastic 60–95s script (or map the user's custom script) into **3–5s sketch-note beats**, pinning down each handwritten heading, live-drawn doodle figure/diagram/matrix, Sharpie color-coding, and paper-cutout callout.
2. **Voiceover & Word-Level Timing** — synthesize warm, curious science narration with the selected voice when needed and use measured speech alignment (`qa/timings.json`) so every marker stroke, underline, arrow, and checkmark draws live on the exact spoken words.
3. **Tactile Whiteboard Sound Design** — build and mix subtle felt-tip marker-scratch / paper-wipe SFX and a light upbeat acoustic-pluck/piano underscore beneath the voiceover, mastered to **`-14 LUFS`**.

### 🔵 Stage 3 — Modular Visual Engine Build (matched to the chosen aspect ratio)

**Required instrumentation:** Use `video-qa/layout.mjs` to fit Persian text. Expose `window.videoQA.measure(frameIndex)` from the live composition, returning actual output-pixel boxes, transformed ink, cards, protected areas and projected anchors. Include text on props and maps. Measure the longest and most crowded state before scaling production. For other languages retain their typography and provide measured geometry via the same interface.

Assemble a complete, self-contained Vite project framed for the selected canvas (`1080×1920`, `1920×1080`, or `1080×1080`):
- Build reusable **Hand-Drawn Whiteboard Modules**: progressive `drawPath(d, progress)` strokes with optional moving marker nib, handwritten underlined headers, minimalist doodle figures, thought bubbles, 2×2 comparison matrices, force/orbit arrows, Sharpie color accents, and drop-shadowed paper-cutout strips.
- Apply **`cinematic-skills`** for smooth infinite-whiteboard pans/wipes to fresh paper, motivated zoom-ins onto key sketches, Frame 0 clean poster title, and aspect-aware safe zones.
- Build a deterministic, beat-driven **`DirectorTimeline`** (`setTime(t)`) synced to `qa/timings.json` and verified for forward/reverse seeking.

### 🟣 Stage 4 — Visual, Technical & Sync QA *(self-check and fix)*

**Blocking check:** Run `npm test` and `npm run scan` in the project. Follow the visual comparison contract in `WORKFLOW.md`. Check `qa/geometry.jsonl` and `qa/scan.json`. Actually open every required PNG in `qa/inspect/`, inspect at full and phone size, review the transition peaks, check copy and listen to the aligned speech. Only then write observations and the matching scan ID to `qa/visual.json`. Run `node video-qa/gate.mjs verify`. A unit test or build alone cannot clear this step. Every edit requires fresh evidence.

- During the scan above, use the built-in headless browser harness to capture exact target-resolution PNG screenshots of **every beat / shot** (plus a contact sheet), while checking **forward and reverse seeking** on `window.DirectorTimeline.setTime(t)`.
- Make sure you see **0 console / runtime errors**, authentic hand-drawn ink contrast on warm paper, generous uncluttered whitespace, zero overlapping handwritten labels or clipped diagrams, and tight word-to-stroke drawing sync.
- Use the image-reading tool to inspect scan samples and a contact sheet before signing the review. If any issue appears, fix the source, rebuild, rescan, inspect and verify again. Keep review files outside `dist/`.

### 🔴 Stage 5 — Final Render, Verification & Handoff

**Release condition:** Use `npm run export`; the entry point calls `await verify()` before capture; a nonzero exit stops the final render. For an MP4, also run `node video-qa/gate.mjs final path/to/output.mp4` after encoding. Compare measured stream and loudness results to the brief and inspect actual encoded samples and audio. For a requested still, verify its exported dimensions and inspect the actual still instead. Report output path, checked scope, evidence paths, decisions and any limitations. With missing evidence, give the specific blocker and no success claim.

- Capture all frames at **30fps** (or **60fps** if requested) and pipe them into FFmpeg to mux the final **MP4** (`libx264`, `-crf 18`, `-pix_fmt yuv420p`, `aac 192k`, `-movflags +faststart`) with the mastered **`-14 LUFS`** audio mix.
- Run final verification: FFmpeg stream / codec / resolution / loudness check plus an encoded-MP4 spot-check frame strip.
- **Deliver the result:** provide the requested artifact and evidence paths. Open it locally only when appropriate for the current environment.
