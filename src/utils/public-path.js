import { DEFAULT_BASE_PATH } from '../../shared/wallpaper-constants.js';

function decodeSegmentSafely(segment) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function normalizeBasePath(baseUrl = DEFAULT_BASE_PATH) {
  const normalized = `${baseUrl || '/'}`.replace(/\/+/g, '/');
  const withLeadingSlash = normalized.startsWith('/') ? normalized : `/${normalized}`;
  return withLeadingSlash.endsWith('/') ? withLeadingSlash : `${withLeadingSlash}/`;
}

export function encodePublicSegments(relativePath = '') {
  return relativePath
    .split('/')
    .map((segment) => (segment ? encodeURIComponent(decodeSegmentSafely(segment)) : ''))
    .join('/');
}

export function resolvePublicPath(publicPath = '', baseUrl) {
  if (!publicPath || typeof publicPath !== 'string') {
    return '';
  }

  if (/^(?:https?:)?\/\//i.test(publicPath) || publicPath.startsWith('data:') || publicPath.startsWith('blob:')) {
    return publicPath;
  }

  const runtimeBaseUrl =
    baseUrl !== undefined
      ? baseUrl
      : typeof import.meta !== 'undefined' && import.meta.env
        ? import.meta.env.BASE_URL
        : DEFAULT_BASE_PATH;

  const basePrefix = normalizeBasePath(runtimeBaseUrl);
  const normalizedPath = publicPath.replace(/\\/g, '/').replace(/^\/+/, '');
  const encodedPath = encodePublicSegments(normalizedPath);
  const basePathWithoutLeadingSlash = basePrefix.slice(1);

  if (basePathWithoutLeadingSlash && encodedPath.startsWith(basePathWithoutLeadingSlash)) {
    return `/${encodedPath}`;
  }

  return `${basePrefix}${encodedPath}`;
}
