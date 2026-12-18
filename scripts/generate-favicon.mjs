import sharp from 'sharp';
import path from 'node:path';

const SRC = 'C:/Users/pozye/.gemini/antigravity/brain/95eee09b-68be-46f7-a595-fd6c54df0175/.user_uploaded/media_1797570186816_3e4b8578.png';
const PUB = 'E:/SilverPalace-Archive/public';

const meta = await sharp(SRC).metadata();
console.log('ICON_SRC:', meta.width, 'x', meta.height, meta.format);

// Crisp transparent browser tab favicons
await sharp(SRC)
  .resize(32, 32, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png({ compressionLevel: 9 })
  .toFile(path.join(PUB, 'favicon-32x32.png'));

await sharp(SRC)
  .resize(64, 64, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png({ compressionLevel: 9 })
  .toFile(path.join(PUB, 'favicon.png'));

// Regal Nocturne Archival Crest icons for Apple Touch & PWA (180, 192, 512)
for (const [name, size] of [
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
]) {
  const inner = Math.round(size * 0.88);
  const fg = await sharp(SRC)
    .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const pad = Math.round(size * 0.045);
  const stroke = Math.max(2, Math.round(size * 0.011));
  const svgBg = Buffer.from(
    `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="g" cx="50%" cy="42%" r="65%">
          <stop offset="0%" stop-color="#1b2949"/>
          <stop offset="100%" stop-color="#080c16"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
      <rect x="${pad}" y="${pad}" width="${size - pad * 2}" height="${size - pad * 2}" fill="none" stroke="#c9a86a" stroke-opacity="0.72" stroke-width="${stroke}"/>
    </svg>`
  );

  await sharp(svgBg)
    .composite([{ input: fg, gravity: 'south' }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(PUB, name));
}

console.log('ALL_FAVICONS_GENERATED_OK');
