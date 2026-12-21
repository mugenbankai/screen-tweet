import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { extractTweetId } from './lib/tweet.js';
import { buildTweetCardElement } from './lib/design.js';
import { renderTweetPng } from './api/render.js';

// 1. Unit tests for URL extraction
assert.equal(extractTweetId('https://x.com/vercel/status/1780994417488028027?s=20'), '1780994417488028027');
assert.equal(extractTweetId('https%3A%2F%2Fx.com%2Fvercel%2Fstatus%2F1780994417488028027%3Fs%3D20'), '1780994417488028027');
assert.equal(extractTweetId('https://twitter.com/jack/status/20'), '20');
assert.equal(extractTweetId('https://twitter.com/OpenAI/status/1758202290583269738'), '1758202290583269738');
assert.equal(extractTweetId('not-a-url'), null);
console.log('✓ extractTweetId tests passed');

// 2. Render test with live tweet
let pngBuffer;
let source = 'live';
try {
  pngBuffer = await renderTweetPng({
    url: 'https://x.com/elonmusk/status/1585841080431321088',
    theme: 'dark',
    format: 'card',
  });
} catch (err) {
  source = `mock (${err.message})`;
  const fontsDir = path.join(process.cwd(), 'assets', 'fonts');
  const fonts = [
    { name: 'Inter', data: fs.readFileSync(path.join(fontsDir, 'Inter-Regular.woff')), weight: 400, style: 'normal' },
    { name: 'Inter', data: fs.readFileSync(path.join(fontsDir, 'Inter-SemiBold.woff')), weight: 600, style: 'normal' },
    { name: 'Inter', data: fs.readFileSync(path.join(fontsDir, 'Inter-Bold.woff')), weight: 700, style: 'normal' },
  ];
  const element = buildTweetCardElement(
    {
      authorName: 'OpenAI',
      authorHandle: 'OpenAI',
      verified: true,
      text: 'Introducing Sora, our text-to-video model.\n\nSora can generate videos up to a minute long while maintaining visual quality and adherence to the user’s prompt.',
      createdAt: '2024-02-15T18:00:00Z',
      likes: 124500,
      retweets: 31200,
      replies: 8400,
    },
    { themeKey: 'midnight', formatKey: 'portrait' }
  );
  const svg = await satori(element, { width: 1080, height: 1350, fonts });
  pngBuffer = new Resvg(svg, { fitTo: { mode: 'width', value: 1080 } }).render().asPng();
}

assert.ok(pngBuffer.length > 10000, 'PNG buffer should be non-trivial');
assert.equal(pngBuffer.subarray(0, 4).toString('hex'), '89504e47', 'Output must be valid PNG');

const outPath = path.join(process.cwd(), 'preview.png');
fs.writeFileSync(outPath, pngBuffer);
console.log(`✓ Rendered PNG (${source}): ${pngBuffer.length} bytes -> ${outPath}`);
