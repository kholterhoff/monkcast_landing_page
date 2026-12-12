// RedMonk's WordPress keeps smaller copies of each 1115x627 episode cover
// (300x169 and 768x432). Offering them in a srcset means phones and small
// cards don't download the full-size image. Returns undefined for any other URL.
const WP_COVER = /^(https:\/\/redmonk\.com\/wp-content\/uploads\/.+)-1115x627\.(jpe?g|png|webp)$/i;

export function coverSrcset(url: unknown): string | undefined {
  if (typeof url !== 'string') return undefined;
  const match = url.match(WP_COVER);
  if (!match) return undefined;
  const [, base, ext] = match;
  return `${base}-300x169.${ext} 300w, ${base}-768x432.${ext} 768w, ${url} 1115w`;
}
