/**
 * Extracts a numeric tweet ID from an X/Twitter URL or raw ID string.
 * @param {string} input
 * @returns {string | null}
 */
export function extractTweetId(input) {
  if (!input || typeof input !== 'string') return null;
  let trimmed = input.trim();

  for (let i = 0; i < 2; i += 1) {
    try {
      const decoded = decodeURIComponent(trimmed);
      if (decoded === trimmed) break;
      trimmed = decoded;
    } catch {
      break;
    }
  }

  if (/^\d{10,25}$/.test(trimmed)) {
    return trimmed;
  }

  const match = trimmed.match(/(?:x\.com|twitter\.com|fxtwitter\.com|vxtwitter\.com|fixupx\.com)\/(?:[^/]+\/)?status(?:es)?\/(\d{1,25})/i);
  if (match) return match[1];

  const fallback = trimmed.match(/status\/(\d{1,25})/i);
  return fallback ? fallback[1] : null;
}

/**
 * Normalizes HTML entities commonly returned by Twitter/X APIs.
 * @param {string} text
 * @returns {string}
 */
function decodeHtmlEntities(text) {
  if (!text) return '';
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function extractMediaList(tweetObj) {
  const items = [];
  if (Array.isArray(tweetObj?.media?.photos)) {
    for (const p of tweetObj.media.photos) {
      if (p?.url) items.push({ url: p.url, width: p.width || null, height: p.height || null });
    }
  }
  if (Array.isArray(tweetObj?.media?.videos)) {
    for (const v of tweetObj.media.videos) {
      if (v?.thumbnail_url) items.push({ url: v.thumbnail_url, width: v.width || null, height: v.height || null });
    }
  }
  return items.slice(0, 4);
}

/**
 * Fetches tweet metadata from FxTwitter API with fallback to X Syndication API.
 * @param {string} tweetId
 */
export async function fetchTweet(tweetId) {
  // 1. Primary: FxTwitter JSON API
  try {
    const res = await fetch(`https://api.fxtwitter.com/status/${tweetId}`, {
      headers: { 'User-Agent': 'tweet-card-api/1.0' },
      signal: AbortSignal.timeout(7000),
    });

    if (res.ok) {
      const data = await res.json();
      const t = data?.tweet;
      if (t) {
        const media = extractMediaList(t);
        return {
          id: t.id || tweetId,
          text: decodeHtmlEntities(t.text || ''),
          authorName: decodeHtmlEntities(t.author?.name || 'Unknown'),
          authorHandle: t.author?.screen_name || 'unknown',
          avatarUrl: t.author?.avatar_url?.replace('_normal', '_400x400') || null,
          verified: Boolean(t.author?.verification?.verified || t.author?.verified || t.author?.verified_type),
          createdAt: t.created_at || null,
          likes: t.likes ?? 0,
          retweets: t.retweets ?? 0,
          replies: t.replies ?? 0,
          views: t.views ?? null,
          media,
          quote: t.quote
            ? {
                authorName: decodeHtmlEntities(t.quote.author?.name || ''),
                authorHandle: t.quote.author?.screen_name || '',
                avatarUrl: t.quote.author?.avatar_url?.replace('_normal', '_400x400') || null,
                verified: Boolean(t.quote.author?.verification?.verified || t.quote.author?.verified || t.quote.author?.verified_type),
                text: decodeHtmlEntities(t.quote.text || ''),
                media: extractMediaList(t.quote),
              }
            : null,
        };
      }
    }
  } catch {
    // Fall through to syndication fallback
  }

  // 2. Fallback: X Syndication API
  const synRes = await fetch(
    `https://cdn.syndication.twimg.com/tweet-result?id=${tweetId}&token=x`,
    {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(7000),
    }
  );

  if (!synRes.ok) {
    throw new Error(`Impossible de récupérer le tweet (statut ${synRes.status}).`);
  }

  const syn = await synRes.json();
  if (!syn || (!syn.text && !syn.user)) {
    throw new Error('Tweet introuvable ou compte privé.');
  }

  const synMedia = (syn.mediaDetails || [])
    .filter((m) => m?.media_url_https)
    .slice(0, 4)
    .map((m) => ({
      url: m.media_url_https,
      width: m.original_info?.width || null,
      height: m.original_info?.height || null,
    }));

  return {
    id: syn.id_str || tweetId,
    text: decodeHtmlEntities(syn.text || ''),
    authorName: decodeHtmlEntities(syn.user?.name || 'Unknown'),
    authorHandle: syn.user?.screen_name || 'unknown',
    avatarUrl: syn.user?.profile_image_url_https?.replace('_normal', '_400x400') || null,
    verified: Boolean(syn.user?.is_blue_verified || syn.user?.verified),
    createdAt: syn.created_at || null,
    likes: syn.favorite_count ?? 0,
    retweets: syn.retweet_count ?? 0,
    replies: syn.conversation_count ?? 0,
    views: null,
    media: synMedia,
    quote: null,
  };
}

/**
 * Downloads an image URL and returns a base64 data URI for reliable Satori rendering.
 * Forces JPEG if a Twitter CDN URL would return WebP (unsupported by Satori).
 * @param {string | null} url
 * @returns {Promise<string | null>}
 */
export async function fetchImageAsDataUri(url) {
  if (!url) return null;
  try {
    let targetUrl = url;
    if (targetUrl.includes('format=webp')) {
      targetUrl = targetUrl.replace(/format=webp/gi, 'format=jpg');
    }
    const res = await fetch(targetUrl, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || 'image/jpeg';
    if (contentType.includes('webp')) return null;
    const arrayBuffer = await res.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    return `data:${contentType};base64,${base64}`;
  } catch {
    return null;
  }
}
