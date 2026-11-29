import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { resolveApiAssetUrl } from '../../utils/assetUrl';
import { getCategoryTheme } from '../../utils/categoryTheme';
import { CategoryDisciplineStrip, CategoryVisualIcon } from './CategoryVisual';

const CategoryCard = ({ category }) => {
  const resolvedImageUrl = resolveApiAssetUrl(category?.image_url);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedImageUrl]);

  if (!category) return null;

  const theme = getCategoryTheme(category.slug || category.name);
  const showImage = Boolean(resolvedImageUrl && !imgFailed);

  return (
    <Link
      to={`/categories/${category.slug}`}
      className="group dv-card-interactive relative overflow-hidden p-6 flex flex-col justify-between bg-[#111C30] rounded-2xl border border-[#D5DEE8] focus-visible:outline-2 focus-visible:outline-[#2563EB]"
    >
      <div className={`absolute inset-x-0 top-0 h-1 ${theme.accentLineClass}`} aria-hidden="true" />

      <div>
        <div className="flex items-center justify-between gap-3 mb-4 pt-1">
          <div
            className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 overflow-hidden ${theme.iconBoxClass}`}
          >
            {showImage ? (
              <img
                src={resolvedImageUrl}
                alt={category.name}
                loading="lazy"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <CategoryVisualIcon theme={theme} className="w-5 h-5" />
            )}
          </div>
          <span className="text-[12px] font-medium rounded-full px-2.5 py-0.5 bg-[#18243A] border border-[#D5DEE8] text-[#F1F5F9] tabular-nums">
            {category.product_count} {category.product_count === 1 ? 'product' : 'products'}
          </span>
        </div>

        <h3 className="text-[18px] leading-snug font-semibold text-[#F1F5F9] group-hover:text-[#60A5FA] transition-colors mb-1.5">
          {category.name}
        </h3>

        {category.description && (
          <p className="text-[13.5px] text-[#94A3B8] line-clamp-2 leading-relaxed">
            {category.description}
          </p>
        )}
      </div>

      <div className="pt-4 mt-5 border-t border-[#E5E7EB] flex items-center justify-between gap-2 text-[13px] font-semibold text-[#F1F5F9] group-hover:text-[#60A5FA] transition-colors">
        <div className="flex items-center gap-2 min-w-0">
          <CategoryDisciplineStrip icons={theme.disciplineIcons} className="w-3.5 h-3.5" />
          <span className="truncate">{theme.disciplineLabel || 'Explore collection'}</span>
        </div>
        <ArrowUpRight
          className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
};

export default CategoryCard;
