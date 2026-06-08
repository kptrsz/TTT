// One-off tooling (not part of the app): boots the exported web build on a local
// static server and captures phone-sized screenshots with the pre-installed Chromium.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..', 'web-build');
const OUT = path.join(__dirname, '..', 'docs', 'screenshots');
const PORT = 8099;

const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
  '.map': 'application/json',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let urlPath = decodeURIComponent(req.url.split('?')[0]);
      let filePath = path.join(ROOT, urlPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(ROOT, 'index.html'); // SPA fallback
      }
      const ext = path.extname(filePath);
      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('not found');
          return;
        }
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.listen(PORT, () => resolve(server));
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const server = await startServer();

  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    args: ['--no-sandbox', '--disable-gpu', '--force-color-profile=srgb'],
  });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  const shot = async (name) => {
    await page.screenshot({ path: path.join(OUT, name) });
    console.log('saved', name);
  };

  await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' });
  await sleep(1500);
  await shot('01-home.png');

  // Premium upsell modal — captured from the clean initial Home, then dismissed.
  await page.getByText('Up to 5 players').click();
  await sleep(700);
  await shot('06-premium.png');
  await page.getByText('Got it').click();
  await sleep(500);

  // Single-player setup screen.
  await page.getByText('Single Player').click();
  await sleep(900);
  // Pick Hard difficulty for the screenshot.
  await page.getByText('Hard').click();
  await sleep(500);
  await shot('02-setup.png');

  // Reset to Home (in-memory navigation), then start a local 2-player game
  // we can drive deterministically.
  await page.reload({ waitUntil: 'networkidle' });
  await sleep(1200);
  await page.getByText('Local Multiplayer').click();
  await sleep(900);
  await page.getByText('Start game').click();
  await sleep(900);

  const tap = async (i) => {
    await page.locator(`[data-testid="cell-${i}"]`).click();
    await sleep(650); // let the placement animation settle before the next click
  };

  // Build a mid-game position on the default 3x3 board.
  //  X X .      X = 0, 1
  //  O O .      O = 3, 4
  //  . . .
  await tap(0); // X
  await tap(3); // O
  await tap(1); // X
  await tap(4); // O
  await shot('03-gameplay.png');

  // Complete the top row for X (0,1,2). Capture the winning-line glow in the
  // brief window before the modal animates in (~750ms after the move).
  await page.locator('[data-testid="cell-2"]').click();
  await sleep(480);
  await shot('04-win.png');
  await sleep(900);
  await shot('05-winner-modal.png');

  await browser.close();
  server.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
