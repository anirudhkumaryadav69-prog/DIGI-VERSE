import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  FolderTree,
  Lock,
  MapPin,
  Package,
  PackageSearch,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Store,
  Zap,
} from 'lucide-react';
import StorefrontHeader from '../../components/common/StorefrontHeader';
import StorefrontFooter from '../../components/common/StorefrontFooter';
import ProductCard from '../../components/products/ProductCard';
import CategoryCard from '../../components/products/CategoryCard';
import {
  StorefrontAvatarLogo,
  StorefrontBannerVisual,
} from '../../components/products/StorefrontVisual';
import {
  Badge,
  EmptyState,
  ErrorAlert,
  ProductCardSkeleton,
  SectionHeading,
  ToastBanner,
  useDocumentMeta,
} from '../../components/common/StorefrontDesignSystem';
import { resolveStorefrontTheme } from '../../utils/categoryTheme';
import { checkBackendHealth, commerceApi, publicCatalogApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  asArray,
  asPaginatedItems,
  asPlainObject,
  isPlainObject,
} from '../../utils/apiValidation';

const HomePage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, refreshCartAndWishlistCounts } = useAuth();

  const [healthStatus, setHealthStatus] = useState('checking');
  const [banners, setBanners] = useState([]);
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stores, setStores] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);
  const [discountedProducts, setDiscountedProducts] = useState([]);
  const [storeSettings, setStoreSettings] = useState({});
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [toast, setToast] = useState({ type: '', message: '' });

  useDocumentMeta({
    title: 'Curated Digital Marketplace',
    description:
      'Discover curated digital products, UI systems, code templates, and creator toolkits with cryptographic payment verification and instant signed digital downloads.',
    canonicalPath: '/',
  });

  const loadHomepageData = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError('');

    checkBackendHealth()
      .then((data) =>
        setHealthStatus(isPlainObject(data) && data.status === 'healthy' ? 'online' : 'degraded')
      )
      .catch(() => setHealthStatus('offline'));

    publicCatalogApi
      .listBanners()
      .then((data) => setBanners(asArray(data)))
      .catch(() => setBanners([]));

    publicCatalogApi
      .listVideos()
      .then((data) => setVideos(asArray(data)))
      .catch(() => setVideos([]));

    publicCatalogApi
      .getPublicSettings()
      .then((data) => setStoreSettings(asPlainObject(data)))
      .catch(() => setStoreSettings({}));

    const [catRes, storeRes, bestRes, recentRes, saleRes] = await Promise.allSettled([
      publicCatalogApi.listCategories({ page: 1, page_size: 8 }),
      publicCatalogApi.listStores({ page: 1, page_size: 4 }),
      publicCatalogApi.listProducts({ page: 1, page_size: 4, sort_by: 'popularity' }),
      publicCatalogApi.listProducts({ page: 1, page_size: 8, sort_by: 'newest' }),
      publicCatalogApi.listProducts({ page: 1, page_size: 4, on_sale: true }),
    ]);

    setCategories(catRes.status === 'fulfilled' ? asPaginatedItems(catRes.value) : []);
    setStores(storeRes.status === 'fulfilled' ? asPaginatedItems(storeRes.value) : []);
    setBestSellers(bestRes.status === 'fulfilled' ? asPaginatedItems(bestRes.value) : []);
    setRecentProducts(recentRes.status === 'fulfilled' ? asPaginatedItems(recentRes.value) : []);
    setDiscountedProducts(saleRes.status === 'fulfilled' ? asPaginatedItems(saleRes.value) : []);

    if (
      catRes.status === 'rejected' &&
      recentRes.status === 'rejected' &&
      storeRes.status === 'rejected'
    ) {
      setCatalogError('Unable to reach the marketplace catalog right now. Please try again.');
    }

    setCatalogLoading(false);
  }, []);

  useEffect(() => {
    loadHomepageData();
  }, [loadHomepageData]);

  const handleAddToCart = async (e, prod) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      await commerceApi.addToCart(prod.id, 1);
      await refreshCartAndWishlistCounts();
      setToast({ type: 'success', message: `"${prod.name}" added to shopping cart.` });
    } catch (err) {
      const detail = err.response?.data?.detail;
      setToast({
        type: 'error',
        message: typeof detail === 'string' ? detail : 'Could not add product to cart.',
      });
    }
  };

  const handleAddToWishlist = async (e, prod) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      await commerceApi.addToWishlist(prod.id);
      await refreshCartAndWishlistCounts();
      setToast({ type: 'success', message: `"${prod.name}" saved to wishlist.` });
    } catch (err) {
      const detail = err.response?.data?.detail;
      setToast({
        type: 'error',
        message: typeof detail === 'string' ? detail : 'Could not save product to wishlist.',
      });
    }
  };

  const safeStoreSettings = asPlainObject(storeSettings);
  const safeBanners = asArray(banners);
  const safeVideos = asArray(videos);
  const safeCategories = asArray(categories);
  const safeStores = asArray(stores);
  const safeBestSellers = asArray(bestSellers);
  const safeRecentProducts = asArray(recentProducts);
  const safeDiscountedProducts = asArray(discountedProducts);
  const storeName = safeStoreSettings['store.name'] || 'DIGI-VERSE';

  return (
    <div className="min-h-screen bg-[#080D19] text-[#F1F5F9] flex flex-col justify-between px-4 py-6 sm:px-6 md:px-10 overflow-x-hidden">
      <StorefrontHeader
        announcementText={safeStoreSettings['store.announcement_text']}
        storeName={storeName}
      />

      <main className="max-w-7xl w-full mx-auto py-8 md:py-12 flex-1 space-y-16">
        {toast.message && (
          <ToastBanner toast={toast} onDismiss={() => setToast({ type: '', message: '' })} />
        )}

        {/* 1. Hero Section (Dark Secondary Elevated Surface) */}
        <section className="relative overflow-hidden rounded-3xl bg-[#0D1424] border border-[#D5DEE8] p-6 sm:p-10 md:p-12 shadow-[0_8px_28px_-8px_rgba(38,52,69,0.08)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#18243A]/70 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-[#080D19]/70 blur-2xl"
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-medium px-3.5 py-1.5 rounded-full border border-[#D5DEE8] bg-[#111C30] shadow-2xs">
                <Activity className="w-3.5 h-3.5 text-[#0EA5E9]" aria-hidden="true" />
                <span className="text-[#94A3B8]">System Status:</span>
                <span
                  className={
                    healthStatus === 'online'
                      ? 'text-emerald-400 font-semibold'
                      : healthStatus === 'checking'
                      ? 'text-[#94A3B8]'
                      : 'text-red-400 font-semibold'
                  }
                >
                  {healthStatus}
                </span>
              </div>

              <div>
                <p className="text-xs tracking-[0.02em] text-[#60A5FA] font-semibold mb-2.5">
                  {storeName} — Digital Commerce Platform
                </p>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#F1F5F9] leading-[1.15]">
                  Curated digital products for{' '}
                  <span className="text-[#60A5FA]">modern creators</span>.
                </h1>
              </div>

              <p className="text-[#94A3B8] text-sm md:text-base leading-relaxed max-w-2xl">
                Discover professional UI kits, code architectures, and design systems. Save assets
                to your wishlist, build your cart, checkout with server-verified cryptographic
                payment signatures, and unlock instant signed digital downloads.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/products"
                  className="dv-btn-primary px-6 py-3 text-[13px] font-semibold inline-flex items-center gap-2"
                >
                  <span>Browse Products</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/categories"
                  className="dv-btn-secondary px-6 py-3 text-[13px] font-semibold inline-flex items-center gap-2"
                >
                  <span>Explore Categories</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#111C30] border border-[#D5DEE8] rounded-2xl p-6 md:p-8 space-y-5 shadow-[0_8px_24px_-6px_rgba(38,52,69,0.07)]">
              <p className="text-xs text-[#60A5FA] font-semibold">
                Verified Digital Delivery Standard
              </p>
              <div className="space-y-4 text-xs text-[#94A3B8]">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#18243A] border border-[#D5DEE8] flex items-center justify-center text-[#60A5FA] shrink-0">
                    <Lock className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#F1F5F9]">Authoritative Backend Pricing</p>
                    <p className="mt-0.5 leading-relaxed">
                      Every price, active discount, and line total is computed and snapshotted on
                      the server at checkout.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#18243A] border border-[#D5DEE8] flex items-center justify-center text-[#0EA5E9] shrink-0">
                    <Zap className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#F1F5F9]">Short-Lived Signed Download Grants</p>
                    <p className="mt-0.5 leading-relaxed">
                      Private storage paths are never exposed. Downloads use authenticated,
                      time-limited cryptographic tokens.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#18243A] border border-[#D5DEE8] flex items-center justify-center text-emerald-400 shrink-0">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#F1F5F9]">Complete Order &amp; Invoice History</p>
                    <p className="mt-0.5 leading-relaxed">
                      Download official purchase receipts and manage your digital library from your
                      account dashboard.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Active Promotional Banners (Shown only when active & scheduled) */}
        {safeBanners.length > 0 && (
          <section aria-label="Promotional Banners" className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {safeBanners.map((b) => (
              <div
                key={b.id}
                className="bg-[#111C30] border border-[#D5DEE8] rounded-2xl p-6 md:p-8 flex flex-col justify-between gap-4 shadow-xs"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full bg-[#18243A] border border-[#BFDBFE] text-[#93C5FD] font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                    <span>Featured Promotion</span>
                  </span>
                  <h2 className="text-xl md:text-2xl font-bold text-[#F1F5F9] mt-3">
                    {b.heading}
                  </h2>
                  {b.subtitle && <p className="text-xs text-[#94A3B8] mt-1.5">{b.subtitle}</p>}
                  {b.promotional_text && (
                    <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">
                      {b.promotional_text}
                    </p>
                  )}
                </div>
                {b.cta_destination && (
                  <Link
                    to={b.cta_destination}
                    className="text-xs font-semibold text-[#60A5FA] inline-flex items-center gap-1.5 hover:text-[#93C5FD] transition"
                  >
                    <span>{b.cta_text || 'Explore Promotion'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            ))}
          </section>
        )}

        {catalogError && (
          <ErrorAlert message={catalogError} onRetry={loadHomepageData} />
        )}

        {/* 3. Featured Categories */}
        <section>
          <SectionHeading
            eyebrow="Taxonomy"
            title="Featured Categories"
            subtitle="Browse curated collections organized by discipline and format."
            action={
              <Link
                to="/categories"
                className="text-xs font-semibold text-[#60A5FA] hover:text-[#93C5FD] inline-flex items-center gap-1 transition"
              >
                <span>View All Categories</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            }
          />
          {catalogLoading ? (
            <ProductCardSkeleton
              count={4}
              gridClassName="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch"
            />
          ) : safeCategories.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
              {safeCategories.map((cat) => (
                <CategoryCard key={cat.id} category={cat} />
              ))}
            </div>
          ) : !catalogError ? (
            <EmptyState
              icon={FolderTree}
              title="No active categories published yet"
              description="Product categories will appear here once active collections are published."
              action={
                <Link
                  to="/categories"
                  className="dv-btn-secondary px-4 py-2 text-xs font-semibold inline-block"
                >
                  Open Categories Directory
                </Link>
              }
            />
          ) : null}
        </section>

        {/* 3B. Verified Creator Storefronts */}
        <section>
          <SectionHeading
            eyebrow="Verified Sellers"
            title="Creator Storefronts"
            subtitle="Discover independent studios and verified digital creators selling on DIGI-VERSE."
            action={
              <Link
                to="/stores"
                className="text-xs font-semibold text-[#60A5FA] hover:text-[#93C5FD] inline-flex items-center gap-1 transition"
              >
                <span>Explore All Stores</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            }
          />
          {catalogLoading ? (
            <ProductCardSkeleton
              count={4}
              gridClassName="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch"
            />
          ) : safeStores.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {safeStores.map((store) => {
                const theme = resolveStorefrontTheme(store);
                return (
                  <Link
                    key={store.id}
                    to={`/store/${store.store_slug}`}
                    className="group dv-card-interactive overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="h-24 border-b border-[#E5E7EB] relative overflow-hidden">
                        <StorefrontBannerVisual store={store} theme={theme} />
                      </div>
                      <div className="p-5 pt-0 relative z-10">
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="-mt-7 shrink-0">
                            <StorefrontAvatarLogo store={store} theme={theme} />
                          </div>
                          <Badge variant="accent" className="mt-2.5 min-w-0 max-w-full">
                            <span className="truncate">{store.business_type}</span>
                          </Badge>
                        </div>
                        <h3 className="text-base font-bold text-[#F1F5F9] group-hover:text-[#60A5FA] transition">
                          {store.store_name}
                        </h3>
                        <p className="text-xs text-[#94A3B8] mt-0.5">by {store.seller_display_name}</p>
                      </div>
                    </div>
                    <div className="px-5 py-3 border-t border-[#E5E7EB] bg-[#18243A] flex items-center justify-between text-xs text-[#94A3B8]">
                      <span className="inline-flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                        <strong className="text-[#F1F5F9]">{store.published_product_count}</strong> products
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#60A5FA] font-semibold">
                        <MapPin className="w-3 h-3" aria-hidden="true" /> {store.country}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : !catalogError ? (
            <EmptyState
              icon={Store}
              title="No creator storefronts published yet"
              description="Approved independent seller storefronts will appear here once available."
              action={
                <Link
                  to="/stores"
                  className="dv-btn-secondary px-4 py-2 text-xs font-semibold inline-block"
                >
                  View Stores Directory
                </Link>
              }
            />
          ) : null}
        </section>

        {/* 4. Promotional Offers & Active Discounts (Secondary Dark Navy Band) */}
        {safeDiscountedProducts.length > 0 && (
          <section className="rounded-3xl bg-[#0D1424] border border-[#D5DEE8] p-6 sm:p-8">
            <SectionHeading
              eyebrow="Limited-Time Savings"
              title="Promotional Offers & Discounts"
              subtitle="Verified active discounts calculated directly from the live catalog."
              action={
                <Link
                  to="/products?on_sale=true"
                  className="text-xs font-semibold text-[#60A5FA] hover:text-[#93C5FD] inline-flex items-center gap-1 transition"
                >
                  <span>All Discounted Products</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              }
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
              {safeDiscountedProducts.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  onAddToCart={handleAddToCart}
                  onAddToWishlist={handleAddToWishlist}
                />
              ))}
            </div>
          </section>
        )}

        {/* 5. Best-Selling & Featured Products (Secondary Dark Navy Band) */}
        {safeBestSellers.length > 0 && (
          <section className="rounded-3xl bg-[#0D1424] border border-[#D5DEE8] p-6 sm:p-8">
            <SectionHeading
              eyebrow="Popular Selection"
              title="Featured & Best-Selling Products"
              subtitle="Digital products ordered by verified customer purchases."
              action={
                <Link
                  to="/products?sort_by=popularity"
                  className="text-xs font-semibold text-[#60A5FA] hover:text-[#93C5FD] inline-flex items-center gap-1 transition"
                >
                  <span>Explore Popular</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              }
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
              {safeBestSellers.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  onAddToCart={handleAddToCart}
                  onAddToWishlist={handleAddToWishlist}
                />
              ))}
            </div>
          </section>
        )}

        {/* 6. Recently Added Products */}
        <section>
          <SectionHeading
            eyebrow="Latest Releases"
            title="Recently Added Products"
            subtitle="Fresh additions to the DIGI-VERSE digital product catalog."
            action={
              <Link
                to="/products?sort_by=newest"
                className="text-xs font-semibold text-[#60A5FA] hover:text-[#93C5FD] inline-flex items-center gap-1 transition"
              >
                <span>Browse Full Catalog</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            }
          />
          {catalogLoading ? (
            <ProductCardSkeleton
              count={4}
              gridClassName="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch"
            />
          ) : safeRecentProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
              {safeRecentProducts.map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  onAddToCart={handleAddToCart}
                  onAddToWishlist={handleAddToWishlist}
                />
              ))}
            </div>
          ) : !catalogError ? (
            <EmptyState
              icon={PackageSearch}
              title="No published products in the catalog yet"
              description="Published digital assets and creator templates will appear here once added."
              action={
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Link
                    to="/products"
                    className="dv-btn-primary px-5 py-2.5 text-xs font-semibold inline-block"
                  >
                    Open Product Catalog
                  </Link>
                  <Link
                    to="/seller/apply"
                    className="dv-btn-secondary px-5 py-2.5 text-xs font-semibold inline-block"
                  >
                    Become a Creator
                  </Link>
                </div>
              }
            />
          ) : null}
        </section>

        {/* 7. Advertisement Video Section */}
        {safeVideos.length > 0 && (
          <section>
            <SectionHeading
              eyebrow="Creator Showcases"
              title="Featured Product Spotlights"
              subtitle="Tour featured digital toolkits and creator workflows."
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {safeVideos.slice(0, 4).map((v) => (
                <div
                  key={v.id}
                  className="bg-[#111C30] border border-[#D5DEE8] rounded-2xl p-6 md:p-8 flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full bg-[#18243A] border border-[#BFDBFE] text-[#93C5FD] font-semibold mb-3">
                      <PlayCircle className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                      <span>Video Spotlight</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#F1F5F9]">{v.title}</h3>
                    {v.description && (
                      <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">{v.description}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {v.destination_url && (
                      <Link
                        to={v.destination_url}
                        className="dv-btn-primary text-xs font-semibold px-4 py-2.5 inline-flex items-center gap-1.5"
                      >
                        <span>Explore Featured Collection</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <StorefrontFooter storeSettings={safeStoreSettings} />
    </div>
  );
};

export default HomePage;
