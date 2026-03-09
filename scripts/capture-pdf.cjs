const puppeteer = require('puppeteer-core');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 2048, height: 700, deviceScaleFactor: 1 });

  const pdfPath = path.join(process.cwd(), 'tmp-downloads', 'itel-energy-sign.pdf');
  const pdfUrl = `file:///${pdfPath.replace(/\\/g, '/')}`;

  await page.goto(pdfUrl, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((resolve) => setTimeout(resolve, 10000));
  await page.screenshot({ path: path.join(process.cwd(), 'tmp-downloads', 'pdf-preview.png'), fullPage: true });

  await browser.close();
})();
