export const FORMATS = {
  card: { width: 1080, height: null, label: 'Carte serrée (contour)' },
  portrait: { width: 1080, height: 1350, label: 'Portrait 4:5 (1080×1350)' },
  story: { width: 1080, height: 1920, label: 'Story 9:16 (1080×1920)' },
  square: { width: 1080, height: 1080, label: 'Carré 1:1 (1080×1080)' },
  landscape: { width: 1200, height: 675, label: 'Paysage 16:9 (1200×675)' },
};

export const THEMES = {
  dark: {
    bg: '#000000',
    cardBg: '#09090B',
    cardBorder: 'rgba(255, 255, 255, 0.24)',
    text: '#FFFFFF',
    muted: '#A1A1AA',
    accent: '#38BDF8',
    badgeBg: 'rgba(56, 189, 248, 0.12)',
    quoteBg: 'rgba(255, 255, 255, 0.04)',
    shadow: '0 20px 60px rgba(0, 0, 0, 0.8)',
  },
  midnight: {
    bg: 'linear-gradient(135deg, #090D16 0%, #111827 50%, #1E1B4B 100%)',
    cardBg: 'rgba(17, 24, 39, 0.92)',
    cardBorder: 'rgba(255, 255, 255, 0.12)',
    text: '#F9FAFB',
    muted: '#9CA3AF',
    accent: '#38BDF8',
    badgeBg: 'rgba(56, 189, 248, 0.12)',
    quoteBg: 'rgba(255, 255, 255, 0.04)',
    shadow: '0 30px 80px rgba(0, 0, 0, 0.55)',
  },
  light: {
    bg: 'linear-gradient(135deg, #F3F4F6 0%, #E5E7EB 50%, #DBEAFE 100%)',
    cardBg: '#FFFFFF',
    cardBorder: 'rgba(15, 23, 42, 0.08)',
    text: '#0F172A',
    muted: '#64748B',
    accent: '#0284C7',
    badgeBg: 'rgba(2, 132, 199, 0.08)',
    quoteBg: '#F8FAFC',
    shadow: '0 24px 64px rgba(15, 23, 42, 0.12)',
  },
  ocean: {
    bg: 'linear-gradient(135deg, #0F172A 0%, #0E7490 55%, #06B6D4 100%)',
    cardBg: 'rgba(10, 18, 32, 0.88)',
    cardBorder: 'rgba(255, 255, 255, 0.16)',
    text: '#F8FAFC',
    muted: '#94A3B8',
    accent: '#22D3EE',
    badgeBg: 'rgba(34, 211, 238, 0.12)',
    quoteBg: 'rgba(255, 255, 255, 0.05)',
    shadow: '0 30px 80px rgba(0, 0, 0, 0.45)',
  },
  sunset: {
    bg: 'linear-gradient(135deg, #3B0764 0%, #9D174D 50%, #EA580C 100%)',
    cardBg: 'rgba(18, 12, 24, 0.88)',
    cardBorder: 'rgba(255, 255, 255, 0.16)',
    text: '#FFFBEB',
    muted: '#D1D5DB',
    accent: '#FB923C',
    badgeBg: 'rgba(251, 146, 60, 0.14)',
    quoteBg: 'rgba(255, 255, 255, 0.05)',
    shadow: '0 30px 80px rgba(0, 0, 0, 0.45)',
  },
};

function formatNumber(n) {
  if (n == null) return '0';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(n);
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function computeTypography(textLength, hasMedia, formatKey) {
  const isCompactHeight = formatKey === 'landscape';
  if (isCompactHeight) {
    if (textLength > 220) return { fontSize: 22, lineHeight: 1.38 };
    if (textLength > 120) return { fontSize: 26, lineHeight: 1.4 };
    return { fontSize: 32, lineHeight: 1.38 };
  }

  if (hasMedia) {
    if (textLength > 240) return { fontSize: 26, lineHeight: 1.4 };
    if (textLength > 140) return { fontSize: 30, lineHeight: 1.4 };
    return { fontSize: 34, lineHeight: 1.38 };
  }

  if (textLength > 450) return { fontSize: 25, lineHeight: 1.42 };
  if (textLength > 260) return { fontSize: 30, lineHeight: 1.42 };
  if (textLength > 140) return { fontSize: 36, lineHeight: 1.38 };
  if (textLength > 60) return { fontSize: 42, lineHeight: 1.34 };
  return { fontSize: 48, lineHeight: 1.3 };
}

function truncateText(text, maxChars) {
  if (!text || text.length <= maxChars) return text;
  return `${text.slice(0, maxChars - 1).trimEnd()}…`;
}

function createVerifiedBadge(color, size = 24, marginLeft = 8) {
  return {
    type: 'svg',
    props: {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: color,
      style: { marginLeft },
      children: {
        type: 'path',
        props: {
          d: 'M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484zm-6.616-3.334l-4.334 6.5c-.145.217-.382.334-.625.334-.143 0-.288-.04-.416-.126l-.115-.094-2.415-2.415c-.293-.293-.293-.768 0-1.06s.768-.294 1.06 0l1.77 1.767 3.825-5.74c.23-.345.696-.436 1.04-.207.346.23.44.696.21 1.04z',
        },
      },
    },
  };
}

function renderMediaGrid(
  items,
  maxWidth,
  { maxSingleHeight = 760, gridHeight = 440, borderColor, borderRadius = 24, marginTop = 28 }
) {
  const valid = (items || []).filter((item) => item?.dataUri);
  if (valid.length === 0) return null;

  const gap = 4;
  const halfW = Math.floor((maxWidth - gap) / 2);
  const halfH = Math.floor((gridHeight - gap) / 2);

  const imgBox = (item, w, h) => ({
    type: 'img',
    props: {
      src: item.dataUri,
      width: w,
      height: h,
      style: { width: w, height: h, objectFit: 'cover' },
    },
  });

  let content;
  if (valid.length === 1) {
    const first = valid[0];
    const h =
      first.width && first.height
        ? Math.min(Math.round(maxWidth * (first.height / first.width)), maxSingleHeight)
        : Math.min(380, maxSingleHeight);
    content = imgBox(first, maxWidth, h);
  } else if (valid.length === 2) {
    content = {
      type: 'div',
      props: {
        style: { display: 'flex', flexDirection: 'row', gap, width: maxWidth, height: gridHeight },
        children: [imgBox(valid[0], halfW, gridHeight), imgBox(valid[1], halfW, gridHeight)],
      },
    };
  } else if (valid.length === 3) {
    content = {
      type: 'div',
      props: {
        style: { display: 'flex', flexDirection: 'row', gap, width: maxWidth, height: gridHeight },
        children: [
          imgBox(valid[0], halfW, gridHeight),
          {
            type: 'div',
            props: {
              style: { display: 'flex', flexDirection: 'column', gap, width: halfW, height: gridHeight },
              children: [imgBox(valid[1], halfW, halfH), imgBox(valid[2], halfW, halfH)],
            },
          },
        ],
      },
    };
  } else {
    content = {
      type: 'div',
      props: {
        style: { display: 'flex', flexDirection: 'column', gap, width: maxWidth, height: gridHeight },
        children: [
          {
            type: 'div',
            props: {
              style: { display: 'flex', flexDirection: 'row', gap, width: maxWidth, height: halfH },
              children: [imgBox(valid[0], halfW, halfH), imgBox(valid[1], halfW, halfH)],
            },
          },
          {
            type: 'div',
            props: {
              style: { display: 'flex', flexDirection: 'row', gap, width: maxWidth, height: halfH },
              children: [imgBox(valid[2], halfW, halfH), imgBox(valid[3], halfW, halfH)],
            },
          },
        ],
      },
    };
  }

  return {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        width: maxWidth,
        marginTop,
        borderRadius,
        overflow: 'hidden',
        border: `1px solid ${borderColor}`,
      },
      children: content,
    },
  };
}

/**
 * Builds the Satori virtual-DOM tree for the fixed-size Tweet Card.
 */
export function buildTweetCardElement(
  tweet,
  { themeKey = 'dark', formatKey = 'card', transparentOuter = false, exactHeight = null } = {}
) {
  const format = FORMATS[formatKey] || FORMATS.card;
  const theme = THEMES[themeKey] || THEMES.dark;

  const isCard = formatKey === 'card';
  const isLandscape = formatKey === 'landscape';
  const outerPadding = isCard ? 0 : isLandscape ? 44 : 72;
  const cardPadding = isLandscape ? 40 : isCard ? 64 : 52;
  const cardWidth = format.width - outerPadding * 2;
  const innerWidth = cardWidth - cardPadding * 2;
  const mainMedia = (tweet.mediaItems || []).filter((m) => m?.dataUri);
  const hasMainMedia = mainMedia.length > 0;
  const maxChars = isLandscape ? 280 : isCard ? 1000 : hasMainMedia ? 360 : 680;
  const displayText = truncateText(tweet.text, maxChars);
  const { fontSize, lineHeight } = computeTypography(displayText.length, hasMainMedia, formatKey);
  const formattedDate = formatDate(tweet.createdAt);

  // Clean X logo SVG
  const xLogo = {
    type: 'svg',
    props: {
      width: isLandscape ? 28 : 34,
      height: isLandscape ? 28 : 34,
      viewBox: '0 0 24 24',
      fill: theme.text,
      children: {
        type: 'path',
        props: {
          d: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
        },
      },
    },
  };

  // Verified checkmark badge SVG
  const verifiedBadge = tweet.verified ? createVerifiedBadge(theme.accent, 24, 8) : null;

  const avatarElement = tweet.avatarDataUri
    ? {
        type: 'img',
        props: {
          src: tweet.avatarDataUri,
          width: isLandscape ? 64 : 76,
          height: isLandscape ? 64 : 76,
          style: {
            borderRadius: '50%',
            objectFit: 'cover',
            border: `2px solid ${theme.cardBorder}`,
          },
        },
      }
    : {
        type: 'div',
        props: {
          style: {
            width: isLandscape ? 64 : 76,
            height: isLandscape ? 64 : 76,
            borderRadius: '50%',
            background: theme.accent,
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 30,
            fontWeight: 700,
          },
          children: (tweet.authorName || 'X').slice(0, 1).toUpperCase(),
        },
      };

  const mediaElement = !isLandscape
    ? renderMediaGrid(mainMedia, innerWidth, {
        maxSingleHeight: isCard ? 760 : formatKey === 'story' ? 480 : 400,
        gridHeight: isCard ? 460 : 380,
        borderColor: theme.cardBorder,
        borderRadius: 24,
        marginTop: 28,
      })
    : null;

  const quoteInnerWidth = innerWidth - 48;
  const quoteAvatar = tweet.quote?.avatarDataUri
    ? {
        type: 'img',
        props: {
          src: tweet.quote.avatarDataUri,
          width: 36,
          height: 36,
          style: {
            borderRadius: '50%',
            objectFit: 'cover',
            border: `1px solid ${theme.cardBorder}`,
          },
        },
      }
    : tweet.quote
      ? {
          type: 'div',
          props: {
            style: {
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: theme.accent,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 16,
              fontWeight: 700,
            },
            children: (tweet.quote.authorName || 'X').slice(0, 1).toUpperCase(),
          },
        }
      : null;

  const quoteMediaElement =
    tweet.quote && !isLandscape
      ? renderMediaGrid(tweet.quote.mediaItems, quoteInnerWidth, {
          maxSingleHeight: isCard ? 460 : 260,
          gridHeight: isCard ? 320 : 220,
          borderColor: theme.cardBorder,
          borderRadius: 16,
          marginTop: 18,
        })
      : null;

  const quoteElement =
    tweet.quote && !isLandscape && (isCard || !hasMainMedia)
      ? {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'column',
              width: innerWidth,
              boxSizing: 'border-box',
              marginTop: 24,
              padding: 24,
              borderRadius: 22,
              background: theme.quoteBg,
              border: `1px solid ${theme.cardBorder}`,
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    marginBottom: 12,
                    fontSize: 22,
                  },
                  children: [
                    quoteAvatar,
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          fontWeight: 700,
                          color: theme.text,
                        },
                        children: [
                          tweet.quote.authorName,
                          tweet.quote.verified ? createVerifiedBadge(theme.accent, 18, 6) : null,
                        ].filter(Boolean),
                      },
                    },
                    {
                      type: 'span',
                      props: {
                        style: { color: theme.muted, fontSize: 20 },
                        children: `@${tweet.quote.authorHandle}`,
                      },
                    },
                  ],
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    fontSize: 24,
                    lineHeight: 1.4,
                    color: theme.text,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  },
                  children: truncateText(tweet.quote.text, isCard ? 320 : 180),
                },
              },
              quoteMediaElement,
            ].filter(Boolean),
          },
        }
      : null;

  const targetHeight = exactHeight || format.height;
  const rootStyle = {
    width: format.width,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: isCard && !exactHeight ? 'flex-start' : 'center',
    background: transparentOuter ? 'transparent' : theme.bg,
    fontFamily: 'Inter',
    ...(isCard && !exactHeight ? { paddingTop: outerPadding } : {}),
    ...(targetHeight ? { height: targetHeight } : {}),
  };

  return {
    type: 'div',
    props: {
      style: rootStyle,
      children: [
        {
          type: 'div',
          props: {
            style: {
              width: cardWidth,
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              background: theme.cardBg,
              border: isCard ? 'none' : `2px solid ${theme.cardBorder}`,
              borderRadius: isCard ? 0 : 36,
              padding: cardPadding,
              boxShadow: isCard ? 'none' : theme.shadow,
            },
            children: [
              // Header: Author + X Logo
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: isLandscape ? 24 : 34,
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          gap: 18,
                        },
                        children: [
                          avatarElement,
                          {
                            type: 'div',
                            props: {
                              style: {
                                display: 'flex',
                                flexDirection: 'column',
                              },
                              children: [
                                {
                                  type: 'div',
                                  props: {
                                    style: {
                                      display: 'flex',
                                      alignItems: 'center',
                                      fontSize: isLandscape ? 24 : 28,
                                      fontWeight: 700,
                                      color: theme.text,
                                    },
                                    children: [tweet.authorName, verifiedBadge].filter(Boolean),
                                  },
                                },
                                {
                                  type: 'div',
                                  props: {
                                    style: {
                                      fontSize: isLandscape ? 19 : 22,
                                      color: theme.muted,
                                      marginTop: 2,
                                    },
                                    children: `@${tweet.authorHandle}`,
                                  },
                                },
                              ],
                            },
                          },
                        ],
                      },
                    },
                    xLogo,
                  ],
                },
              },

              // Tweet Body
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    flexDirection: 'column',
                    width: innerWidth,
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          width: innerWidth,
                          fontSize,
                          lineHeight,
                          fontWeight: 400,
                          color: theme.text,
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word',
                        },
                        children: displayText,
                      },
                    },
                    mediaElement,
                    quoteElement,
                  ].filter(Boolean),
                },
              },

              // Footer: Date + Stats
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: isLandscape ? 24 : 36,
                    paddingTop: isLandscape ? 18 : 26,
                    borderTop: `1px solid ${theme.cardBorder}`,
                    fontSize: isLandscape ? 18 : 22,
                    color: theme.muted,
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          gap: 24,
                        },
                        children: [
                          {
                            type: 'div',
                            props: {
                              style: { display: 'flex', alignItems: 'center', gap: 8 },
                              children: [
                                {
                                  type: 'span',
                                  props: {
                                    style: { fontWeight: 700, color: theme.text },
                                    children: formatNumber(tweet.likes),
                                  },
                                },
                                'J’aime',
                              ],
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: { display: 'flex', alignItems: 'center', gap: 8 },
                              children: [
                                {
                                  type: 'span',
                                  props: {
                                    style: { fontWeight: 700, color: theme.text },
                                    children: formatNumber(tweet.retweets),
                                  },
                                },
                                'Reposts',
                              ],
                            },
                          },
                          {
                            type: 'div',
                            props: {
                              style: { display: 'flex', alignItems: 'center', gap: 8 },
                              children: [
                                {
                                  type: 'span',
                                  props: {
                                    style: { fontWeight: 700, color: theme.text },
                                    children: formatNumber(tweet.replies),
                                  },
                                },
                                'Réponses',
                              ],
                            },
                          },
                        ],
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          color: theme.muted,
                          fontWeight: 600,
                        },
                        children: formattedDate,
                      },
                    },
                  ],
                },
              },
            ],
          },
        },
      ],
    },
  };
}
