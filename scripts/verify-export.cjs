const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox'],
  });

  const page = await browser.newPage();
  const client = await page.target().createCDPSession();
  const downloadPath = path.join(process.cwd(), 'tmp-downloads');
  fs.mkdirSync(downloadPath, { recursive: true });

  for (const file of fs.readdirSync(downloadPath)) {
    fs.rmSync(path.join(downloadPath, file), { force: true, recursive: true });
  }

  await client.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath });

  page.on('console', (msg) => console.log('BROWSER:', msg.type(), msg.text()));
  page.on('pageerror', (err) => console.log('PAGEERROR:', err.message));

  await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle2', timeout: 60000 });
  await page.waitForSelector('svg', { timeout: 30000 });
  await page.waitForFunction(() => !document.body.innerText.includes('Loading font...'), { timeout: 30000 });

  const summary = await page.evaluate(() => {
    const exportButton = Array.from(document.querySelectorAll('button')).find((el) => el.textContent?.includes('Export as PDF'));
    return {
      title: document.title,
      hasSvg: !!document.querySelector('svg'),
      exportDisabled: exportButton ? exportButton.disabled : null,
      svgText: Array.from(document.querySelectorAll('svg text')).map((el) => el.textContent).filter(Boolean),
    };
  });

  console.log('SUMMARY', JSON.stringify(summary));

  const buttons = await page.$$('button');
  for (const btn of buttons) {
    const text = await page.evaluate((el) => el.textContent, btn);
    if (text && text.includes('Export as PDF')) {
      await btn.click();
      break;
    }
  }

  let downloaded = null;
  for (let i = 0; i < 60; i += 1) {
    const files = fs.readdirSync(downloadPath).filter((name) => !name.endsWith('.crdownload'));
    if (files.length > 0) {
      downloaded = files[0];
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  console.log('DOWNLOADED', downloaded || 'NONE');
  if (downloaded) {
    const fullPath = path.join(downloadPath, downloaded);
    const stat = fs.statSync(fullPath);
    console.log('PDF_SIZE', stat.size);
    console.log('PDF_PATH', fullPath);
  }

  await browser.close();
})();
