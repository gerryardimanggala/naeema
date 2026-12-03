const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + __dirname + '/panduan.html'); await p.waitForLoadState('networkidle');
  await p.pdf({ path: __dirname + '/panduan-mg-pos.pdf', format: 'A4', printBackground: true, displayHeaderFooter: true,
    headerTemplate: '<div></div>',
    footerTemplate: '<div style="font-family:Inter,Arial;font-size:7.5pt;color:#a8a29e;width:100%;padding:0 16mm;display:flex;justify-content:space-between"><span>Panduan MG-POS</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
    margin: { top: '16mm', bottom: '18mm', left: '16mm', right: '16mm' } });
  await b.close();
})();
