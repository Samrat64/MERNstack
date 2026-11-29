const FALLBACK_IMAGE = '/products/hero.jpg';

const SLUG_IMAGE_MAP = {
  'studio-anc-wireless-headphones': '/products/headphones.jpg',
  'tactile-75-mechanical-keyboard': '/products/keyboard.jpg',
  'minimalist-architect-desk-lamp': '/products/lamp.jpg',
  'weatherproof-roll-top-backpack': '/products/backpack.jpg',
  'hifi-desktop-monitor-speakers': '/products/speaker.jpg',
  'ergonomic-vertical-wireless-mouse': '/products/mouse.jpg',
  'walnut-aluminum-laptop-stand': '/products/stand.jpg',
  'precision-pour-over-kettle': '/products/kettle.jpg',
  'ceramic-insulated-travel-tumbler': '/products/tumbler.jpg',
  'modular-tech-organizer-pouch': '/products/pouch.jpg',
  'true-wireless-studio-earbuds': '/products/earbuds.jpg',
  'full-grain-leather-weekender-duffel': '/products/duffel.jpg',
};

/**
 * Resolve product image paths so stale .svg entries or missing images
 * automatically map to local stock photos in /products/.
 */
export function resolveImageUrl(src, slug) {
  if (slug && SLUG_IMAGE_MAP[slug] && (!src || src.endsWith('.svg') || src.includes('images.unsplash.com'))) {
    return SLUG_IMAGE_MAP[slug];
  }
  if (!src) return FALLBACK_IMAGE;
  if (src.startsWith('/products/') && src.endsWith('.svg')) {
    return src.replace(/\.svg$/, '.jpg');
  }
  return src;
}

export function handleImageError(event) {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = 'true';
  img.src = FALLBACK_IMAGE;
}
