const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function run() {
  const srcPath = path.join(__dirname, '..', 'Assets', 'logo.png');
  const outDir = path.join(__dirname, '..', 'assets', 'brand');
  fs.mkdirSync(outDir, { recursive: true });

  const { data, info } = await sharp(srcPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;

  // Create transparent light version (blue globe + white text, black bg -> transparent)
  // Smooth alpha ramp from near-black luminance so edges anti-alias cleanly on any dark surface.
  const lightBuf = Buffer.from(data);
  const darkBuf = Buffer.from(data);

  for (let i = 0; i < data.length; i += channels) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);

    // Alpha based on brightness above black background
    let alpha = 255;
    if (maxC <= 14) {
      alpha = 0;
    } else if (maxC < 48 && (b - r) < 25) {
      alpha = Math.round(((maxC - 14) / (48 - 14)) * 255);
    } else if (maxC < 32) {
      alpha = Math.round(((maxC - 14) / (32 - 14)) * 255);
    }

    // White/gray wordmark pixels (neutral pixels where R,G,B are close) -> clean pure white or Primary Navy #0B2342
    const isNeutralWhite = (maxC - minC) < 28 && maxC > 24;
    if (isNeutralWhite) {
      const lum = (r + g + b) / 3;
      const textAlpha = Math.min(255, Math.max(0, Math.round(((lum - 14) / 241) * 255)));
      lightBuf[i] = 255;
      lightBuf[i + 1] = 255;
      lightBuf[i + 2] = 255;
      lightBuf[i + 3] = textAlpha;

      darkBuf[i] = 11;
      darkBuf[i + 1] = 35;
      darkBuf[i + 2] = 66;
      darkBuf[i + 3] = textAlpha;
    } else {
      // Blue globe pixels: brighten/un-premultiply slightly against black so no dark halo on white bg
      lightBuf[i + 3] = alpha;
      darkBuf[i + 3] = alpha;
    }
  }

  // Trim outer empty margins evenly
  const lightSharp = sharp(lightBuf, { raw: { width, height, channels } });
  const darkSharp = sharp(darkBuf, { raw: { width, height, channels } });

  // Detect bounding box of globe vs wordmark by scanning rows
  let rowActivity = new Array(height).fill(0);
  for (let y = 0; y < height; y++) {
    let count = 0;
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * channels;
      if (lightBuf[idx + 3] > 20) count++;
    }
    rowActivity[y] = count;
  }

  // Find globe vertical span and wordmark vertical span
  let firstActive = rowActivity.findIndex(c => c > 10);
  let lastActive = height - 1 - [...rowActivity].reverse().findIndex(c => c > 10);

  // Gap between globe and wordmark (around 60-72% height)
  let gapStart = -1;
  let gapEnd = -1;
  for (let y = Math.floor(height * 0.55); y < Math.floor(height * 0.78); y++) {
    if (rowActivity[y] <= 5) {
      if (gapStart === -1) gapStart = y;
      gapEnd = y;
    } else if (gapStart !== -1 && gapEnd - gapStart > 10) {
      break;
    } else {
      gapStart = -1;
    }
  }

  console.log({ width, height, firstActive, gapStart, gapEnd, lastActive });

  // Save trimmed stacked logos
  await lightSharp
    .clone()
    .extract({ left: 40, top: Math.max(0, firstActive - 20), width: width - 80, height: Math.min(height, lastActive - firstActive + 40) })
    .png()
    .toFile(path.join(outDir, 'logo-light.png'));

  await darkSharp
    .clone()
    .extract({ left: 40, top: Math.max(0, firstActive - 20), width: width - 80, height: Math.min(height, lastActive - firstActive + 40) })
    .png()
    .toFile(path.join(outDir, 'logo-dark.png'));

  // Extract globe emblem only
  const globeRegion = await sharp(lightBuf, { raw: { width, height, channels } })
    .extract({ left: 300, top: Math.max(0, firstActive - 10), width: width - 600, height: gapStart - firstActive + 20 })
    .png()
    .toBuffer();
  const globeTrimmed = await sharp(globeRegion).trim().png().toBuffer();

  await sharp(globeTrimmed)
    .toFile(path.join(outDir, 'globe-emblem.png'));

  await sharp(globeTrimmed)
    .resize(64, 64, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(outDir, 'favicon.png'));

  // Create horizontal lockups for navbar using exact globe + exact wordmark
  const wmTop = Math.max(0, gapEnd - 5);
  const wmHeight = Math.min(height - wmTop, lastActive - wmTop + 15);
  const wordmarkLightRaw = await sharp(lightBuf, { raw: { width, height, channels } })
    .extract({ left: 20, top: wmTop, width: width - 40, height: wmHeight })
    .png()
    .toBuffer();
  const wordmarkLightBuf = await sharp(wordmarkLightRaw).trim().png().toBuffer();

  const wordmarkDarkRaw = await sharp(darkBuf, { raw: { width, height, channels } })
    .extract({ left: 20, top: wmTop, width: width - 40, height: wmHeight })
    .png()
    .toBuffer();
  const wordmarkDarkBuf = await sharp(wordmarkDarkRaw).trim().png().toBuffer();

  const globeMeta = await sharp(globeTrimmed).metadata();
  const wmMeta = await sharp(wordmarkLightBuf).metadata();

  const targetH = 180;
  const globeScaledW = Math.round((globeMeta.width / globeMeta.height) * targetH);
  const wmTargetH = 112;
  const wmScaledW = Math.round((wmMeta.width / wmMeta.height) * wmTargetH);
  const gapPx = 44;
  const totalW = globeScaledW + gapPx + wmScaledW;

  const globeResized = await sharp(globeTrimmed).resize(globeScaledW, targetH).toBuffer();
  const wmLightResized = await sharp(wordmarkLightBuf).resize(wmScaledW, wmTargetH).toBuffer();
  const wmDarkResized = await sharp(wordmarkDarkBuf).resize(wmScaledW, wmTargetH).toBuffer();

  await sharp({
    create: {
      width: totalW,
      height: targetH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
    .composite([
      { input: globeResized, left: 0, top: 0 },
      { input: wmLightResized, left: globeScaledW + gapPx, top: Math.round((targetH - wmTargetH) / 2) }
    ])
    .png()
    .toFile(path.join(outDir, 'logo-horizontal-light.png'));

  await sharp({
    create: {
      width: totalW,
      height: targetH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
    .composite([
      { input: globeResized, left: 0, top: 0 },
      { input: wmDarkResized, left: globeScaledW + gapPx, top: Math.round((targetH - wmTargetH) / 2) }
    ])
    .png()
    .toFile(path.join(outDir, 'logo-horizontal-dark.png'));

  console.log('Brand assets generated successfully.');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
