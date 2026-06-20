export interface WebDAVConfig {
  connectionMethod: 'direct' | 'proxy';
  url: string; // e.g. https://nas.example.com/webdav
  remoteDir: string; // e.g. infinite-canvas
  username: string;
  password: string;
  proxyPrefix?: string; // when set, proxy uses simple path prefix instead of dynamic URL encoding
}

export interface WebDAVFile {
  name: string;
  path: string;
  isDirectory: boolean;
  size?: number;
  contentType?: string;
  lastModified?: string;
}

const STORAGE_KEY = 'WEBDAV_CONFIG';

export const getWebDAVConfig = (): WebDAVConfig => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return {
    connectionMethod: 'direct',
    url: '',
    remoteDir: '',
    username: 'canvas',
    password: 'YOUR_PASSWORD_HERE',
  };
};

export const saveWebDAVConfig = (config: WebDAVConfig): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
};

export const clearWebDAVConfig = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

/** Build auth header (unicode-safe btoa) */
const buildAuthHeader = (config: WebDAVConfig): string => {
  const raw = `${config.username}:${config.password}`;
  return 'Basic ' + btoa(unescape(encodeURIComponent(raw)));
};

/**
 * Build the URL to call for a given WebDAV path.
 *
 * direct mode → calls the WebDAV server directly (same-origin CORS rules apply)
 * proxy  mode → calls the local Vite proxy endpoint that forwards to the server
 */
const buildWebDAVUrl = (config: WebDAVConfig, subPath: string): string => {
  const dir = config.remoteDir.replace(/^\/+|\/+$/g, '');
  const baseUrl = config.url.replace(/\/+$/, '');
  const target = dir ? `${baseUrl}/${dir}` : baseUrl;

  const clean = subPath.replace(/^\/+|\/+$/g, '');
  // Append trailing slash for directory listings (PROPFIND requirement)
  const suffix = (subPath === '' || subPath.endsWith('/')) ? '/' : '';
  const full = clean ? `${target}/${clean}${suffix}` : `${target}${suffix}`;

  if (config.connectionMethod === 'proxy') {
    if (config.proxyPrefix) {
      const clean = subPath.replace(/^\/+|\/+$/g, '');
      const suffix = (subPath === '' || subPath.endsWith('/')) ? '/' : '';
      return `${config.proxyPrefix}${clean ? `/${clean}${suffix}` : suffix}`;
    }
    return `/api/webdav-proxy/${encodeURIComponent(full)}`;
  }
  return full;
};

/** Execute a PROPFIND request to list a directory */
export const listDirectory = async (
  config: WebDAVConfig,
  subPath: string = ''
): Promise<WebDAVFile[]> => {
  // WebDAV directory PROPFIND requires a trailing slash
  const dirPath = subPath ? `${subPath.replace(/^\/+|\/+$/g, '')}/` : '';
  const url = buildWebDAVUrl(config, dirPath);
  const auth = buildAuthHeader(config);

  const propfindXml = `<?xml version="1.0" encoding="utf-8"?>
<D:propfind xmlns:D="DAV:">
  <D:prop>
    <D:displayname/>
    <D:getcontenttype/>
    <D:getcontentlength/>
    <D:resourcetype/>
    <D:getlastmodified/>
  </D:prop>
</D:propfind>`;

  const response = await fetch(url, {
    method: 'PROPFIND',
    headers: {
      'Depth': '1',
      'Content-Type': 'application/xml; charset="utf-8"',
      'Authorization': auth,
    },
    body: propfindXml,
  });

  const responseClone = response.clone();
  if (!response.ok) {
    let detail = '';
    try { detail = await responseClone.text(); } catch {}
    const msg = `WebDAV PROPFIND failed: ${response.status} ${response.statusText}`;
    throw new Error(detail ? `${msg} - ${detail.slice(0, 200)}` : msg);
  }

  const xmlText = await response.text();
  const dir = config.remoteDir.replace(/^\/+|\/+$/g, '');
  const subDir = subPath ? `${subPath.replace(/^\/+|\/+$/g, '')}/` : '';
  const expectedHref = `/${dir}${subDir ? `/${subDir.replace(/\/+$/, '')}` : ''}`;
  return parsePropfindResponse(xmlText, subPath, expectedHref);
};

/** Parse PROPFIND XML response */
const parsePropfindResponse = (xml: string, currentSubPath: string, expectedHref?: string): WebDAVFile[] => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, 'text/xml');
  const responses = doc.getElementsByTagNameNS('DAV:', 'response');
  const files: WebDAVFile[] = [];

  for (let i = 0; i < responses.length; i++) {
    const resp = responses[i];
    const hrefEl = resp.getElementsByTagNameNS('DAV:', 'href')[0];
    if (!hrefEl) continue;

    let href = hrefEl.textContent || '';
    href = decodeURIComponent(href);

    // Skip self-referencing entry (the directory being listed itself)
    if (expectedHref && href.replace(/\/$/, '') === expectedHref) continue;

    const parts = href.split('/').filter(Boolean);
    const name = parts[parts.length - 1] || '';
    if (!name) continue;

    const resourceType = resp.getElementsByTagNameNS('DAV:', 'resourcetype')[0];
    const collection = resourceType?.getElementsByTagNameNS('DAV:', 'collection')[0];
    const isDirectory = !!collection;

    const contentTypeEl = resp.getElementsByTagNameNS('DAV:', 'getcontenttype')[0];
    const contentType = contentTypeEl?.textContent || undefined;

    const contentLengthEl = resp.getElementsByTagNameNS('DAV:', 'getcontentlength')[0];
    const size = contentLengthEl?.textContent ? parseInt(contentLengthEl.textContent, 10) : undefined;

    const lastModifiedEl = resp.getElementsByTagNameNS('DAV:', 'getlastmodified')[0];
    const lastModified = lastModifiedEl?.textContent || undefined;

    const relPath = currentSubPath
      ? `${currentSubPath.replace(/^\/+|\/+$/g, '')}/${name}`
      : name;

    files.push({
      name,
      path: relPath,
      isDirectory,
      size,
      contentType,
      lastModified,
    });
  }

  return files;
};

/** Fetch a file from WebDAV and return as data URL */
export const fetchFileAsDataUrl = async (
  config: WebDAVConfig,
  filePath: string
): Promise<string> => {
  const url = buildWebDAVUrl(config, filePath);
  const auth = buildAuthHeader(config);

  const response = await fetch(url, {
    headers: {
      'Authorization': auth,
    },
  });

  if (!response.ok) {
    throw new Error(`WebDAV download failed: ${response.status} ${response.statusText}`);
  }

  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

/** Test the WebDAV connection by listing root directory */
export const testConnection = async (config: WebDAVConfig): Promise<{ success: boolean; error?: string }> => {
  try {
    await listDirectory(config, '');
    return { success: true };
  } catch (err: any) {
    const msg = err.message || 'Connection failed';
    // Detect CORS-related failures and suggest proxy mode
    if (
      msg.includes('Failed to fetch') ||
      msg.includes('NetworkError') ||
      msg.includes('ERR_FAILED')
    ) {
      return {
        success: false,
        error: `${msg} — 如为跨域问题(CORS)，请使用"服务端转发"模式`,
      };
    }
    return { success: false, error: msg };
  }
};
