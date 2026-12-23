// Resize & convert Unsplash URLs to WebP at the exact rendered width so cards don't download 1200-1400px JPEGs.
export function optimizeImageUrl(url, width = 640, quality = 75) {
  if (!url || typeof url !== 'string') return url
  if (!url.includes('images.unsplash.com/')) return url
  try {
    const parsed = new URL(url)
    parsed.searchParams.set('auto', 'format')
    parsed.searchParams.set('fit', 'crop')
    parsed.searchParams.set('fm', 'webp')
    parsed.searchParams.set('w', String(width))
    parsed.searchParams.set('q', String(quality))
    return parsed.toString()
  } catch {
    return url
  }
}
