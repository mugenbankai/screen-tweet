import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { extractTweetId, fetchTweet, fetchImageAsDataUri } from '../lib/tweet.js';
import { buildTweetCardElement, FORMATS, THEMES } from '../lib/design.js';
import { loadAdditionalAsset } from '../lib/emoji.js';

const fontsDir = path.join(process.cwd(), 'assets', 'fonts');
const cachedFonts = [
  {
    name: 'Inter',
    data: fs.readFileSync(path.join(fontsDir, 'Inter-Regular.woff')),
    weight: 400,
    style: 'normal',
  },
  {
    name: 'Inter',
    data: fs.readFileSync(path.join(fontsDir, 'Inter-SemiBold.woff')),
    weight: 600,
    style: 'normal',
  },
  {
    name: 'Inter',
    data: fs.readFileSync(path.join(fontsDir, 'Inter-Bold.woff')),
    weight: 700,
    style: 'normal',
  },
];

/**
 * Generates a PNG Buffer for a given tweet URL/ID, theme, and format.
 */
export async function renderTweetPng({ url, theme = 'dark', format = 'card' }) {
  const tweetId = extractTweetId(url);
  if (!tweetId) {
    const preview = String(url || '').slice(0, 100);
    const err = new Error(`Lien Twitter/X invalide (reçu: "${preview}"). Exemple attendu : https://x.com/user/status/123456789`);
    err.statusCode = 400;
    throw err;
  }

  const formatKey = FORMATS[format] ? format : 'card';
  const themeKey = THEMES[theme] ? theme : 'dark';
  const { width, height } = FORMATS[formatKey];

  const tweet = await fetchTweet(tweetId);
  const [avatarDataUri, mediaDataUris, quoteAvatarDataUri, quoteMediaDataUris] = await Promise.all([
    fetchImageAsDataUri(tweet.avatarUrl),
    Promise.all((tweet.media || []).map((m) => fetchImageAsDataUri(m.url))),
    fetchImageAsDataUri(tweet.quote?.avatarUrl || null),
    Promise.all((tweet.quote?.media || []).map((m) => fetchImageAsDataUri(m.url))),
  ]);

  const enrichedTweet = {
    ...tweet,
    avatarDataUri,
    mediaItems: (tweet.media || []).map((m, i) => ({ ...m, dataUri: mediaDataUris[i] })),
    quote: tweet.quote
      ? {
          ...tweet.quote,
          avatarDataUri: quoteAvatarDataUri,
          mediaItems: (tweet.quote.media || []).map((m, i) => ({ ...m, dataUri: quoteMediaDataUris[i] })),
        }
      : null,
  };

  const isCard = formatKey === 'card';
  let svg;

  if (isCard) {
    // Pass 1: measure exact card height on a transparent 2400px canvas
    const measureEl = buildTweetCardElement(enrichedTweet, {
      themeKey,
      formatKey,
      transparentOuter: true,
    });
    const measureSvg = await satori(measureEl, {
      width,
      height: 2400,
      fonts: cachedFonts,
      loadAdditionalAsset,
    });
    const bbox = new Resvg(measureSvg).getBBox();
    const exactHeight = Math.max(240, Math.ceil((bbox?.y || 0) + (bbox?.height || 600)));

    // Pass 2: render with exact adaptive height and solid/gradient theme background
    const finalEl = buildTweetCardElement(enrichedTweet, {
      themeKey,
      formatKey,
      exactHeight,
    });
    svg = await satori(finalEl, {
      width,
      height: exactHeight,
      fonts: cachedFonts,
      loadAdditionalAsset,
    });
  } else {
    const element = buildTweetCardElement(enrichedTweet, { themeKey, formatKey });
    svg = await satori(element, {
      width,
      height,
      fonts: cachedFonts,
      loadAdditionalAsset,
    });
  }

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
  });

  return resvg.render().asPng();
}

function isAuthorized(req) {
  const expected = process.env.API_KEY;
  if (!expected) return true;

  const provided = req.headers?.['x-api-key'] || req.query?.key || '';
  if (typeof provided !== 'string' || provided.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
}

export default async function handler(req, res) {
  try {
    if (!isAuthorized(req)) {
      return res.status(401).json({ error: 'Accès refusé : clé API manquante ou invalide.' });
    }

    let url = req.query?.url;
    let theme = req.query?.theme;
    let format = req.query?.format;

    if (req.method === 'POST' && req.body) {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      url = body.url || url;
      theme = body.theme || theme;
      format = body.format || format;
    }

    if (!url) {
      return res.status(400).json({
        error: 'Paramètre "url" manquant.',
        usage: '/api/render?url=https://x.com/.../status/...&theme=midnight&format=portrait',
      });
    }

    const pngBuffer = await renderTweetPng({ url, theme, format });

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', 'inline; filename="tweet-card.png"');
    res.setHeader(
      'Cache-Control',
      process.env.API_KEY ? 'private, no-store' : 'public, s-maxage=3600, stale-while-revalidate=86400'
    );
    return res.status(200).send(pngBuffer);
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({ error: err.message || 'Erreur interne.' });
  }
}
