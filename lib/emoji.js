const emojiCache = new Map();

/**
 * Converts a Unicode emoji segment into Twemoji hex codepoints.
 * @param {string} raw
 * @param {boolean} stripFe0f
 */
function toCodePoint(raw, stripFe0f = true) {
  const codepoints = [];
  for (const char of raw) {
    const cp = char.codePointAt(0);
    if (stripFe0f && cp === 0xfe0f) continue;
    codepoints.push(cp.toString(16));
  }
  return codepoints.join('-');
}

async function fetchEmojiSvg(codepoint) {
  if (!codepoint) return null;
  const urls = [
    `https://cdn.jsdelivr.net/gh/jdecked/twemoji@latest/assets/svg/${codepoint}.svg`,
    `https://cdn.jsdelivr.net/gh/googlefonts/noto-emoji@main/svg/emoji_u${codepoint.replace(/-/g, '_')}.svg`,
  ];
  for (const url of urls) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) continue;
      const svgText = await res.text();
      return `data:image/svg+xml;base64,${Buffer.from(svgText, 'utf8').toString('base64')}`;
    } catch {
      // try next source
    }
  }
  return null;
}

/**
 * Satori `loadAdditionalAsset` callback for color Twemoji rendering.
 * @param {string} code
 * @param {string} segment
 */
export async function loadAdditionalAsset(code, segment) {
  if (code !== 'emoji' || !segment) return '';

  if (emojiCache.has(segment)) {
    return emojiCache.get(segment);
  }

  const withoutFe0f = toCodePoint(segment, true);
  let dataUri = await fetchEmojiSvg(withoutFe0f);

  if (!dataUri) {
    const withFe0f = toCodePoint(segment, false);
    if (withFe0f !== withoutFe0f) {
      dataUri = await fetchEmojiSvg(withFe0f);
    }
  }

  const result = dataUri || '';
  emojiCache.set(segment, result);
  return result;
}
