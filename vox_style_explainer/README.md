# Vox · کلاژ خبری

![سه نمای قالب: تنگهٔ هرمز، مقایسهٔ دو مقدار، یک سهم از پنج سهم](references/overview.png)

برای دیدن تصویر اصلی در ابعاد ۱۰۸۰ × ۱۹۲۰، عنوان هر قاب را انتخاب کن.

| شروع | جزئیات | نتیجه |
| :---: | :---: | :---: |
| [تنگهٔ هرمز](references/benchmarks/geography.png) | [مقایسهٔ دو مقدار](references/benchmarks/columns.png) | [یک سهم از پنج سهم](references/benchmarks/share.png) |
| `opening` | `detail` | `result` |

## قاب ویژهٔ تنگهٔ هرمز

در این نمونه، نقشه، پرچم‌های سه کشور، مسیر کشتی‌ها و سهم مصرف نفت در یک قاب آمده‌اند. برای بازسازی همین تصویر، در دستور ساخت پروژه به جای `motion --demo` از `hormuz --demo` استفاده کن. [منابع نقشه و آمار](references/hormuz.md)

<a href="references/approved-frames/hormuz.png"><img src="references/approved-frames/hormuz.png" alt="گزارش تصویری تنگهٔ هرمز و سهم آن در مصرف نفت جهان" width="405"></a>

## ساخت پروژه

برای سفارش واقعی، `node create.mjs ../my-video motion` را اجرا کن تا ابزار موضوع، جهت قاب، زمان، زبان، صدا و زیرنویس را بپرسد. دستیار می‌تواند [پاسخ‌های قبلی](WORKFLOW.md) را با `--brief` وارد کند.

## اجرای نمونهٔ ثابت

از داخل پوشهٔ `vox_style_explainer` دستورهای زیر را اجرا کن. برای پروژهٔ تازه مسیری انتخاب کن که از قبل وجود نداشته باشد.

```sh
node create.mjs ../my-video motion --demo
cd ../my-video
npm ci
npm test
npm run scan
```

`motion` هر سه نما را در شش ثانیه اجرا می‌کند. برای تک‌تصویر، نام یکی از قالب‌های جدول را جایگزین کن. برای تغییر موضوع، پروژهٔ تازه‌ای بدون `--demo` بساز. متن و زمان‌بندی را در `qa/plan.json` و سوژه و حرکت را در `components/scene.js` تنظیم کن. پیش از خروجی، [مراحل بازبینی و رندر](WORKFLOW.md) را انجام بده.

[راهنمای سبک](DESIGN-SYSTEM.md) · [دستورهای اسکیل](SKILL.md) · [کنترل کیفیت فارسی](video-qa/README-FA.md) · [گالری ۱۲ سبک](../README.md)
