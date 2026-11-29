import { useEffect, useState } from 'react';
import {
  buildProductThumbnailDataUri,
  shouldUseCustom3DArtwork,
} from '../../utils/productThumbnails';
import { resolveApiAssetUrl } from '../../utils/assetUrl';

/**
 * Reusable DIGI-VERSE product visual renderer.
 * Displays bespoke 3D SVG product mockups for curated/fallback visuals while
 * preserving real uploaded photographs (with automatic 3D fallback on load error).
 */
const ProductArtwork3D = ({
  product,
  src,
  slideIndex = 0,
  alt,
  loading = 'lazy',
  width = 640,
  height = 400,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  interactiveSheen = true,
}) => {
  const resolvedCandidateUrl = resolveApiAssetUrl(src);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedCandidateUrl, product?.id, slideIndex]);

  const prefer3D = shouldUseCustom3DArtwork(product);
  const useCustom3D = prefer3D || !resolvedCandidateUrl || imgFailed;
  const displaySrc = useCustom3D
    ? buildProductThumbnailDataUri(product, slideIndex)
    : resolvedCandidateUrl;

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#070C18] ${className}`}>
      <img
        src={displaySrc}
        alt={alt || product?.name || 'Digital product visual'}
        loading={loading}
        width={width}
        height={height}
        onError={() => {
          if (!useCustom3D) {
            setImgFailed(true);
          }
        }}
        className={imgClassName}
      />
      {interactiveSheen && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/0 to-white/[0.06] opacity-75 group-hover:opacity-100 transition-opacity duration-300"
        />
      )}
    </div>
  );
};

export default ProductArtwork3D;
