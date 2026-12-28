# أراضينا | Aradina

[الموقع](https://hashoum360.github.io/aradina/) · [حزمة الموقع](deliverables/Aradina.zip) · [معاينة](deliverables/Aradina-full.jpg)

تقدم الواجهة العربية والإنجليزية نشاط الشركة في زراعة الفراولة والبروكلي وتصنيعهما وتجميدهما وتصديرهما. الصور مولدة لأغراض العرض. يحتفظ المتصفح بالكميات والمنتجات المختارة فقط. يستطيع المشتري نسخ الطلب أو تنزيله. يمكن ضبط بريد الشركة المعتمد في salesEmail لإتاحة رابط المراسلة.

The editable site is at the root of aradina-site. The Pages release contains only index.html, harvest.css, harvest.js, mark.svg and assets/. The original skill reference in 3d/ is independent of the site. The previous implementation is available in Git history.

The harvest workflow converts the three original images to WebP and packages Cairo and Manrope with their licenses. After extracting the site, open index.html directly or run `python3 -m http.server 8080`. Run `python3 test_site.py` with Playwright and Chromium installed to check the UI at five viewport widths. No data is submitted by these tests.
