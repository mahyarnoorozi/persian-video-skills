# 3D Map · نقشهٔ رومیزی

![سه نمای قالب: از خلیج فارس، میان ایران و عمان، به سوی دریای عمان](references/overview.png)

برای دیدن تصویر اصلی در ابعاد ۱۰۸۰ × ۱۹۲۰، عنوان هر قاب را انتخاب کن.

| شروع | جزئیات | نتیجه |
| :---: | :---: | :---: |
| [از خلیج فارس](references/benchmarks/approach.png) | [میان ایران و عمان](references/benchmarks/passage.png) | [به سوی دریای عمان](references/benchmarks/departure.png) |
| `opening` | `detail` | `result` |

## ساخت پروژه

برای سفارش واقعی، `node create.mjs ../my-video motion` را اجرا کن تا ابزار موضوع، جهت قاب، زمان، زبان، صدا و زیرنویس را بپرسد. دستیار می‌تواند [پاسخ‌های قبلی](WORKFLOW.md) را با `--brief` وارد کند.

## اجرای نمونهٔ ثابت

از داخل پوشهٔ `3d-map-explainer` دستورهای زیر را اجرا کن. برای پروژهٔ تازه مسیری انتخاب کن که از قبل وجود نداشته باشد.

```sh
node create.mjs ../my-video motion --demo
cd ../my-video
npm ci
npm test
npm run scan
```

`motion` هر سه نما را در شش ثانیه اجرا می‌کند. برای تک‌تصویر، نام یکی از قالب‌های جدول را جایگزین کن. برای تغییر موضوع، پروژهٔ تازه‌ای بدون `--demo` بساز. متن و زمان‌بندی را در `qa/plan.json` و سوژه و حرکت را در `components/scene.js` تنظیم کن. پیش از خروجی، [مراحل بازبینی و رندر](WORKFLOW.md) را انجام بده.

[راهنمای سبک](DESIGN-SYSTEM.md) · [دستورهای اسکیل](SKILL.md) · [کنترل کیفیت فارسی](video-qa/README-FA.md) · [گالری ۱۲ سبک](../README.md)
