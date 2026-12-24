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
      dark: "#000000",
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

  // 3. Create printable HTML
  const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>

<style>
* {
  box-sizing: border-box;
}

@page {
  size: 100mm 100mm;
  margin: 0;
}

html, body {
  margin: 0;
  padding: 0;
  width: 100mm;
  height: 100mm;
  font-family: Arial, Helvetica, sans-serif;
  background: white;
  color: #080808;
}

.tag {
  position: relative;
  width: 100mm;
  height: 100mm;
  padding: 7mm;
}

/* Dashed cutting line */

.cut-line {
  position: absolute;
  inset: 2mm;
  border: 0.4mm dashed #aaa;
  border-radius: 8mm;
}

/* Main border */

.outer-border {
  position: relative;
  width: 86mm;
  height: 86mm;
  border: 0.9mm solid #397da1;
  border-radius: 6mm;
  background: white;
  padding: 2mm;
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow: visible;
}

/* Top and bottom branding */

.edge-text {
  position: absolute;
  z-index: 5;
  background: white;
  font-size: 7pt;
  white-space: nowrap;
  letter-spacing: 0.1px;
  color: #111;
}

.edge-top {
  top: -4.5mm;
  left: 50%;
  transform: translateX(-50%);
  padding: 0 2mm;
}

.edge-bottom {
  bottom: -4.5mm;
  left: 50%;
  transform: translateX(-50%);
  padding: 0 2mm;
}

/* Correct vertical side branding */

.edge-side {
  position: absolute;
  top: 50%;
  writing-mode: vertical-rl;
  font-size: 7pt;
  letter-spacing: 0.1px;
  white-space: nowrap;
  background: white;
  color: #111;
  z-index: 5;
  transform: translateY(-50%);
}

.edge-left {
  left: -5.2mm;
  transform: translateY(-50%) rotate(180deg);
}

.edge-right {
  right: -5.2mm;
}

/* Header */

.brand {
  width: 100%;
  height: 19mm;
  flex: 0 0 19mm;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2mm;
}

.brand-logo {
  width: 21mm;
  height: 19mm;
  object-fit: contain;
}

.brand-info {
  text-align: left;
}

.brand-name {
  font-size: 22pt;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.7px;
  white-space: nowrap;
}

.brand-name span {
  color: #078fd8;
}

.brand-name sup {
  font-size: 7pt;
}

.tagline {
  font-size: 8pt;
  font-weight: bold;
  font-style: italic;
  margin-top: 1.5mm;
  white-space: nowrap;
}

/* Item name */

.item-name {
  height: 4mm;
  flex: 0 0 4mm;
  font-size: 9pt;
  font-weight: bold;
  text-align: center;
  margin-top: 0.5mm;
}

/* QR code */

.qr-container {
  width: 41mm;
  height: 41mm;
  flex: 0 0 41mm;
  position: relative;
  margin-top: 0.5mm;
}

.qr {
  width: 100%;
  height: 100%;
  display: block;
}

.qr-logo {
  position: absolute;
  width: 9mm;
  height: 9mm;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  object-fit: contain;
  background: white;
  padding: 0.7mm;
  border-radius: 50%;
}

/* Instructions */

.instruction {
  margin-top: 2mm;
  height: 4mm;
  flex: 0 0 4mm;
  font-size: 8.5pt;
  font-weight: 800;
  text-align: center;
  white-space: nowrap;
}

.bottom-text {
  height: 4mm;
  flex: 0 0 4mm;
  margin-top: 0.5mm;
  font-size: 9pt;
  font-weight: 800;
  text-align: center;
}

/* Bottom icons */

.icons {
  width: 100%;
  height: 5mm;
  flex: 0 0 5mm;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 5mm;
  margin-top: 0.5mm;
}

.icons img {
  width: 5mm;
  height: 5mm;
  object-fit: contain;
}

</style>
</head>

<body>

<div class="tag">

  <div class="cut-line"></div>

  <div class="outer-border">

    <!-- Edge text -->

    <div class="edge-text edge-top">
      RakshTag™ · Wearable QR Tag · Safe Connection
    </div>

    <div class="edge-text edge-bottom">
      RakshTag™ · Wearable QR Tag · Safe Connection
    </div>

    <div class="edge-side edge-left">
      RakshTag™ · Wearable QR Tag · Safe Connection
    </div>

    <div class="edge-side edge-right">
      RakshTag™ · Wearable QR Tag · Safe Connection
    </div>

    <!-- Brand -->

    <div class="brand">

      <img class="brand-logo" src="${logoData}"/>

      <div class="brand-info">

        <div class="brand-name">
          Raksh<span>Tag</span><sup>™</sup>
        </div>

        <div class="tagline">
          One Scan. One Safe Connection.
        </div>

      </div>

    </div>

    <!-- Item -->

    <div class="item-name">
      ${escapeHtml(itemName || "RakshTag")}
    </div>

    <!-- QR -->

    <div class="qr-container">

      <img class="qr" src="${qrCode}"/>

      <img class="qr-logo" src="${shieldData}"/>

    </div>

    <!-- Instructions -->

    <div class="instruction">
      SCAN TO CONNECT WITH OWNER / FAMILY
    </div>

    <div class="bottom-text">
      SCAN ME IF FOUND
    </div>

    <!-- Bottom icons -->

    <div class="icons">
      <span style="color:#397da1;font-size:15pt">☺</span>
      <span style="color:#397da1;font-size:15pt">♟</span>
      <span style="color:#397da1;font-size:15pt">♙</span>
      <span style="color:#397da1;font-size:15pt">🐕</span>
      <span style="color:#397da1;font-size:15pt">▣</span>
    </div>

  </div>
</div>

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
      height: 1000,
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
      height: "100mm",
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
