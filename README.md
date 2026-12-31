# Coach Abdullah

موقع كابتن عبدالله صلاح بهيج: صفحة تعريفية، ولوحة للكابتن، ولوحة لكل متدرب. عربي وإنجليزي.

HTML وCSS وJavaScript من غير build، وقاعدة البيانات على Supabase.

## الصفحات

| الملف | الصفحة | الكود |
|---|---|---|
| `index.html` | التعريفية | `js/landing.js` |
| `login.html` | تسجيل الدخول | `js/login.js` |
| `join.html` | استمارة الاشتراك | `js/form.js` |
| `coach.html` | لوحة الكابتن | `js/coach.js` |
| `trainee.html` | لوحة المتدرب | `js/trainee.js` |
| `exercises.html` | مكتبة التمارين | `js/moves.js` |
| `calories.html` | حاسبة السعرات، من غير حساب | `js/calc.js` |
| `privacy.html`، `credits.html` | الخصوصية، وأصحاب الرسومات | |
| `preview-coach.html`، `preview-trainee.html` | معاينة ببيانات تجريبية من غير حساب | `js/preview.js` |

ملفات مشتركة: `js/store.js` (البيانات)، `js/ui.js` (التنقل والهيدر والتقرير)، `js/pdf.js` (ملفات PDF)، `js/subs.js` (الاشتراكات وكلمات السر)، `js/progress.js` (الوزن وملخص الأسبوع)، `js/energy.js` (معادلات السعرات)، `js/health.js` (تنبيهات الوزن والوسط ومصادرها)، `js/rest.js` (عداد الراحة)، `js/backup.js` (النسخة الاحتياطية)، `js/i18n.js` (الترجمة)، `css/base.css` (الألوان والخطوط).

## التشغيل

شغّل سيرفر محلي من جوه الفولدر، وافتح `http://localhost:8000`:

```
python3 -m http.server 8000
```

## التطبيق

الموقع بيتنزل كتطبيق من كروم. `manifest.webmanifest` فيه الاسم والأيقونة، و`js/app.js` فيه زرار التنزيل، و`sw.js` بيفتح الموقع من غير نت. لو ضفت ملف جديد للموقع ضيفه في قايمة `FILES` جوه `sw.js`.

## قاعدة البيانات

- `js/config.js`: عنوان المشروع والمفتاح العام. المفتاح ده معمول إنه يظهر في المتصفح، والحماية بقواعد جوه قاعدة البيانات.
- `supabase/migrations`: الجداول وقواعد الوصول، بترتيب الأرقام.
- `supabase/functions/accounts`: إنشاء الحسابات وتغيير كلمات السر والحذف. بتتنشر من غير التحقق من JWT لأنها بتتحقق بنفسها.
- `supabase/functions/push`: إرسال الإشعارات. بتتنشر بنفس الطريقة، وبتشتغل بعد تنفيذ 004 و005.
- رقم واتساب الكابتن وطرق الدفع متخزنين في `private.coaches`، مش في الملفات.
- **متحطش أبدا مفتاح `service_role` في الملفات دي.**

### تفعيل حساب الكابتن (مرة واحدة)

1. في Supabase SQL Editor: `select code from private.coach_setup where used_at is null;`
2. افتح `login.html#login/setup` واكتب الكود ورقم الموبايل وكلمة السر.

## قبل النشر للناس

- امسح `preview-coach.html` و`preview-trainee.html` و`js/preview.js` لو مش عايز الزوار يشوفوا المعاينة.

## Credits
- 3D body (`assets/body.bin`): BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution-Share Alike 2.1 Japan. Simplified and packed for the web; this file is shared under the same licence.
- Exercise drawings (`assets/moves/`): [Everkinetic](https://github.com/everkinetic/data), CC BY-SA 4.0. Recoloured and animated; these files are shared under the same licence.

## Colours
All colours are variables in `css/base.css`. `?theme=petrol` on any page shows the second version on that device, `?theme=blue` goes back.
