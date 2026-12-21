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

async function fetchTwemojiSvg(codepoint) {
  if (!codepoint) return null;
  const url = `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoint}.svg`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const svgText = await res.text();
    return `data:image/svg+xml;base64,${Buffer.from(svgText, 'utf8').toString('base64')}`;
  } catch {
    return null;
  }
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
  let dataUri = await fetchTwemojiSvg(withoutFe0f);

  if (!dataUri) {
    const withFe0f = toCodePoint(segment, false);
    if (withFe0f !== withoutFe0f) {
      dataUri = await fetchTwemojiSvg(withFe0f);
    }
  }

  const result = dataUri || '';
  emojiCache.set(segment, result);
  return result;
}
