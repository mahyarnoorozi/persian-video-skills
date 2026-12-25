# All Answers · معمای تصویری

![سه نمای قالب: کدام در را انتخاب می‌کنی؟، یک در کنار رفت، اگر انتخابت را عوض کنی؟](references/overview.png)

برای دیدن تصویر اصلی در ابعاد ۱۰۸۰ × ۱۹۲۰، عنوان هر قاب را انتخاب کن.

| شروع | جزئیات | نتیجه |
| :---: | :---: | :---: |
| [کدام در را انتخاب می‌کنی؟](references/benchmarks/choose.png) | [یک در کنار رفت](references/benchmarks/eliminate.png) | [اگر انتخابت را عوض کنی؟](references/benchmarks/reveal.png) |
| `opening` | `detail` | `result` |

## ساخت پروژه

برای سفارش واقعی، `node create.mjs ../my-video motion` را اجرا کن تا ابزار موضوع، جهت قاب، زمان، زبان، صدا و زیرنویس را بپرسد. دستیار می‌تواند [پاسخ‌های قبلی](WORKFLOW.md) را با `--brief` وارد کند.

## اجرای نمونهٔ ثابت

از داخل پوشهٔ `all_answers_science` دستورهای زیر را اجرا کن. برای پروژهٔ تازه مسیری انتخاب کن که از قبل وجود نداشته باشد.

```sh
node create.mjs ../my-video motion --demo
cd ../my-video
npm ci
npm test
npm run scan
```

`motion` هر سه نما را در شش ثانیه اجرا می‌کند. برای تک‌تصویر، نام یکی از قالب‌های جدول را جایگزین کن. برای تغییر موضوع، پروژهٔ تازه‌ای بدون `--demo` بساز. متن و زمان‌بندی را در `qa/plan.json` و سوژه و حرکت را در `components/scene.js` تنظیم کن. پیش از خروجی، [مراحل بازبینی و رندر](WORKFLOW.md) را انجام بده.

[راهنمای سبک](DESIGN-SYSTEM.md) · [دستورهای اسکیل](SKILL.md) · [کنترل کیفیت فارسی](video-qa/README-FA.md) · [گالری ۱۲ سبک](../README.md)
