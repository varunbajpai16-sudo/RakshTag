import QRCode from "qrcode";
import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const escapeHtml = (value = "") =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );

export const generateTagPdf = async ({ scanUrl, itemName }) => {
  // 1. Generate unique QR code
  const qrCode = await QRCode.toDataURL(scanUrl, {
    errorCorrectionLevel: "H",
    type: "image/png",
    width: 1200,
    margin: 4,
    color: {
      dark: "#101827",
      light: "#FFFFFF",
    },
  });

  // 2. Load RakshTag logo
  const logoPath = path.join(__dirname, "../assets/logo.png");

  if (!fs.existsSync(logoPath)) {
    throw new Error("RakshTag logo not found in assets/logo.png");
  }

  const logo = fs.readFileSync(logoPath).toString("base64");
  const logoData = `data:image/png;base64,${logo}`;

  // Optional shield-only logo
  const shieldPath = path.join(__dirname, "../assets/shield.png");

  const shieldData = fs.existsSync(shieldPath)
    ? `data:image/png;base64,${fs.readFileSync(shieldPath).toString("base64")}`
    : logoData;

  // 3. Create the portrait RakshTag QR card
  const siteLabel = (() => {
    try {
      return new URL(scanUrl).hostname.replace(/^www\./, "");
    } catch {
      return "rakshtag.in";
    }
  })();

  const safeItemName = escapeHtml(itemName || "Your belongings");

  const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<style>
  * { box-sizing: border-box; }

  @page {
    size: 100mm 124mm;
    margin: 0;
  }

  html, body {
    margin: 0;
    padding: 0;
    width: 100mm;
    height: 124mm;
    font-family: Arial, Helvetica, sans-serif;
    color: #101827;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  body {
    background:
      radial-gradient(ellipse at 13% 8%, rgba(82, 159, 255, .19), transparent 38%),
      radial-gradient(ellipse at 90% 78%, rgba(92, 151, 255, .12), transparent 38%),
      linear-gradient(145deg, #eaf3ff 0%, #f7faff 53%, #edf4ff 100%);
    overflow: hidden;
  }

  .page {
    position: relative;
    width: 100mm;
    height: 124mm;
    padding: 7mm 7mm 5mm;
    display: flex;
    flex-direction: column;
    align-items: center;
    overflow: hidden;
  }

  .halo {
    position: absolute;
    width: 91mm;
    height: 91mm;
    border: .22mm solid rgba(45, 103, 190, .10);
    border-radius: 50%;
    top: 19mm;
    left: 4.5mm;
    pointer-events: none;
  }

  .halo::before, .halo::after {
    content: "";
    position: absolute;
    border: .22mm solid rgba(45, 103, 190, .08);
    border-radius: 50%;
    inset: 7mm;
  }

  .halo::after { inset: 14mm; }

  .brand {
    position: relative;
    z-index: 1;
    height: 14mm;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2mm;
  }

  .brand-logo {
    width: 9mm;
    height: 11mm;
    object-fit: contain;
  }

  .brand-name {
    font-size: 27pt;
    font-weight: 800;
    letter-spacing: -1.1px;
    line-height: 1;
    color: #101827;
    white-space: nowrap;
  }

  .brand-name span { color: #2864d9; }
  .brand-name sup {
    font-size: 6pt;
    vertical-align: top;
    margin-left: .5mm;
  }

  .trust-pill {
    position: relative;
    z-index: 1;
    margin-top: 2mm;
    height: 7mm;
    padding: 0 5mm;
    border: .35mm solid #c8dcef;
    border-radius: 20mm;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2mm;
    color: #2862bf;
    font-size: 9pt;
    font-weight: 800;
    letter-spacing: .15px;
    background: rgba(255,255,255,.62);
    white-space: nowrap;
  }

  .dot {
    width: 2.2mm;
    height: 2.2mm;
    border-radius: 50%;
    background: #18b889;
  }

  .qr-card {
    position: relative;
    z-index: 1;
    width: 80mm;
    height: 80mm;
    margin-top: 4mm;
    padding: 7mm;
    border: .25mm solid #dce8f5;
    border-radius: 8mm;
    background: #fff;
    box-shadow: 0 3mm 9mm rgba(30, 65, 112, .10);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .qr {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }

  .qr-logo-wrap {
    position: absolute;
    width: 14mm;
    height: 14mm;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    background: #fff;
    border: .35mm solid #dce7f4;
    border-radius: 3mm;
    box-shadow: 0 1mm 3mm rgba(18, 39, 75, .12);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.2mm;
  }

  .qr-logo {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  .message {
    position: relative;
    z-index: 1;
    margin-top: 4.5mm;
    text-align: center;
    width: 100%;
  }

  .headline {
    margin: 0;
    font-size: 22pt;
    line-height: 1.08;
    font-weight: 800;
    letter-spacing: -.6px;
    color: #101827;
  }

  .subtitle {
    margin: 1.8mm 0 0;
    color: #4d5868;
    font-size: 10pt;
    line-height: 1.25;
    white-space: nowrap;
  }

  .item-name {
    margin-top: 1.4mm;
    color: #2862bf;
    font-size: 8pt;
    font-weight: 700;
  }

  .categories {
    position: relative;
    z-index: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 1.7mm;
    margin-top: 3.2mm;
    width: 100%;
  }

  .category {
    border-radius: 20mm;
    padding: 1.7mm 3mm;
    font-size: 7.2pt;
    line-height: 1;
    font-weight: 700;
    white-space: nowrap;
  }

  .kids { color: #12628d; background: #dff2ff; }
  .bags { color: #6235a7; background: #eee7ff; }
  .keys { color: #167448; background: #def8e9; }

  .site {
    position: relative;
    z-index: 1;
    margin-top: auto;
    padding-top: 3mm;
    color: #2862bf;
    font-size: 10pt;
    font-weight: 800;
    letter-spacing: .1px;
  }
</style>
</head>
<body>
  <main class="page">
    <div class="halo"></div>

    <header class="brand">
      <img class="brand-logo" src="${shieldData}" alt="RakshTag shield"/>
      <div class="brand-name">Raksh<span>Tag</span><sup>™</sup></div>
    </header>

    <div class="trust-pill">
      <span class="dot"></span>
      <span>SAFETY, ONE SCAN AWAY</span>
    </div>

    <section class="qr-card" aria-label="RakshTag QR code">
      <img class="qr" src="${qrCode}" alt="Scan this RakshTag QR code"/>
      <div class="qr-logo-wrap">
        <img class="qr-logo" src="${shieldData}" alt="RakshTag"/>
      </div>
    </section>

    <section class="message">
      <h1 class="headline">Scan. Connect. Help.</h1>
      <p class="subtitle">One scan opens RakshTag to protect what matters most.</p>
      <div class="item-name">${safeItemName}</div>
    </section>

    <section class="categories">
      <span class="category kids">Kids Wristband</span>
      <span class="category bags">Bags &amp; Luggage</span>
      <span class="category keys">Keys &amp; Wallets</span>
    </section>

    <footer class="site">${escapeHtml(siteLabel)}</footer>
  </main>
</body>
</html>
  `;

  // 4. Launch Puppeteer
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();

    await page.setViewport({
      width: 1000,
      height: 1240,
      deviceScaleFactor: 3,
    });

    await page.setContent(html, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });

    // Wait for all images
    await page.evaluate(async () => {
      await Promise.all(
        Array.from(document.images).map((img) => {
          if (img.complete) return Promise.resolve();

          return new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          });
        }),
      );
    });

    // 5. Generate printable PDF
    const pdf = await page.pdf({
      width: "100mm",
      height: "124mm",
      printBackground: true,
      preferCSSPageSize: true,
      margin: {
        top: "0",
        right: "0",
        bottom: "0",
        left: "0",
      },
    });

    return pdf;
  } finally {
    await browser.close();
  }
};
