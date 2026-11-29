import { resolveApiAssetUrl } from './assetUrl.js';
import {
  buildProductArtwork3dDataUri,
  detectProductArtworkKey,
} from './productArtwork3d.js';

export const isDemoCatalogProduct = (product) => {
  if (!product) return false;
  const slug = String(product.slug || product.product_slug || '').toLowerCase();
  const meta = product.metadata || product.product_metadata || {};
  return Boolean(meta.demo_seed) || slug.startsWith('demo-');
};

/**
 * Seeded demo catalog products only have basic generated 2D PNGs on disk rather than
 * real studio photography, so they display our custom 3D SVG product mockups while
 * preserving real uploaded photos on non-demo seller/admin products.
 */
export const shouldUseCustom3DArtwork = (product) => isDemoCatalogProduct(product);

export const buildProductThumbnailDataUri = (product, slideIndex = 0) =>
  buildProductArtwork3dDataUri(product, slideIndex);

export const resolveProductThumbnailUrl = (product, rawImageUrl, slideIndex = 0) => {
  const cleaned = typeof rawImageUrl === 'string' ? rawImageUrl.trim() : '';
  if (cleaned) {
    return resolveApiAssetUrl(cleaned);
  }
  return buildProductThumbnailDataUri(product, slideIndex);
};

export const resolveProductVisualUrl = (product, rawImageUrl, slideIndex = 0) => {
  if (shouldUseCustom3DArtwork(product)) {
    return buildProductThumbnailDataUri(product, slideIndex);
  }
  return resolveProductThumbnailUrl(product, rawImageUrl, slideIndex);
};

export const resolveProductGalleryImages = (product) => {
  if (!product) return [];
  const rawImages = Array.isArray(product.images) ? product.images : [];
  const validImages = rawImages
    .filter((img) => img && typeof img.image_url === 'string' && img.image_url.trim())
    .slice()
    .sort((a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0))
    .map((img, idx) => ({
      ...img,
      id: img.id ?? `product-image-${idx}`,
      image_url: resolveApiAssetUrl(img.image_url.trim()),
    }));

  if (validImages.length > 0) {
    const primaryUrl =
      typeof product.image_url === 'string' && product.image_url.trim()
        ? resolveApiAssetUrl(product.image_url.trim())
        : '';
    if (primaryUrl && !validImages.some((img) => img.image_url === primaryUrl)) {
      return [
        { id: 'product-primary-cover', image_url: primaryUrl, is_primary: true },
        ...validImages,
      ];
    }
    return validImages;
  }

  if (typeof product.image_url === 'string' && product.image_url.trim()) {
    return [
      {
        id: 'product-primary-cover',
        image_url: resolveApiAssetUrl(product.image_url.trim()),
        is_primary: true,
      },
    ];
  }

  return Array.from({ length: 3 }, (_, idx) => ({
    id: `visual-slide-${idx}`,
    image_url: buildProductThumbnailDataUri(product, idx),
    is_custom_3d: true,
    artworkKey: detectProductArtworkKey(product),
  }));
};

export const resolveProductVisualGallery = (product) => {
  if (!product) return [];
  if (shouldUseCustom3DArtwork(product)) {
    const artworkKey = detectProductArtworkKey(product);
    return Array.from({ length: 3 }, (_, idx) => ({
      id: `artwork-3d-slide-${product.id || artworkKey}-${idx}`,
      image_url: buildProductThumbnailDataUri(product, idx),
      display_order: idx,
      is_primary: idx === 0,
      is_custom_3d: true,
      artworkKey,
    }));
  }
  return resolveProductGalleryImages(product);
};
