# أراضينا | Aradina

[زيارة الموقع على GitHub Pages](https://hashoum360.github.io/aradina/)

موقع تصدير الفراولة والبروكلي من مصر بالعربية والإنجليزية. افتح [index.html](index.html) محليًا بعد تنزيل الفرع، أو فك ضغط [نسخة الموقع المستقلة](deliverables/Aradina.zip) وافتح ملف index.html بداخلها.

- [المصدر وتعليمات البناء](aradina/README.md) تشمل المحرّك ومجسمات C++ واختبارات المتصفح.
- [معاينة الصفحة](deliverables/Aradina-full.png) و[معاينة الهاتف](deliverables/start390.png).
- [تقرير الأصول](deliverables/build.json) و[فحص المتصفح](deliverables/browser.json).
- [مهارة صقل](3d/skill/SKILL.md) موجودة في مكانها الأصلي.

## Development

Edit the files in `aradina/`. The root holds the ready-to-run static build. The branch workflow runs the native asset audit and Chromium tests, then refreshes the root and downloads on `aradina-site` only. GitHub Pages serves the independent static release on the `gh-pages` branch. Updating the source branch alone does not change the live site.

The independent source archive is [Aradina-source.zip](deliverables/Aradina-source.zip). The original before/after study remains in [deliverables/review](deliverables/review). New motion checks run locally in CI. Mobile tests simulate a 390 px viewport.

The form prepares a quotation request for copying or download. Set the verified business address in `aradina/aradina.js` to enable the mail client link.

Migrated from the tested Aradina release at [8771b0c](https://github.com/hashoum360/AuraWebSite/commit/8771b0ccbd21d317bc29d60050b709e87d941187). The build does not require that repository.
