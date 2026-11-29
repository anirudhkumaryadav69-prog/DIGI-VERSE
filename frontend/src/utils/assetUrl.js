const getConfiguredApiBaseUrl = () =>
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || '/api';

export function resolveApiAssetUrl(pathOrUrl) {
  if (!pathOrUrl) return '';
  const cleaned = String(pathOrUrl).trim();
  if (!cleaned) return '';
  if (/^(https?:|data:|blob:)/i.test(cleaned)) return cleaned;
  const apiBaseUrl = getConfiguredApiBaseUrl();
  const normalizedPath = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  if (/^https?:\/\//i.test(apiBaseUrl)) {
    const origin = apiBaseUrl.replace(/\/api\/?$/, '');
    return `${origin}${normalizedPath}`;
  }
  return normalizedPath;
}
