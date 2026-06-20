import { WebDAVFile, listDirectory, fetchFileAsDataUrl } from './webdavService';

export const CLOUD_CONFIG = {
  connectionMethod: 'proxy' as const,
  proxyPrefix: '/api/cloud-assets',
  url: 'http://canvas.cqllx365.com:5005',
  remoteDir: '/data/短剧人物素材/素材',
  username: 'xifan',
  password: 'YOUR_PASSWORD_HERE',
};

export interface AssetJsonMeta {
  name?: string;
  role?: string;
  description?: string;
  tags?: string[];
  source?: string;
  [key: string]: any;
}

export interface AssetItem {
  name: string;
  imageUrl: string;
  meta?: AssetJsonMeta;
}

export interface CloudDirNode {
  name: string;
  path: string;
  children: CloudDirNode[];
  assets: AssetItem[];
}

export const listCloudDir = async (subPath?: string): Promise<WebDAVFile[]> => {
  return listDirectory(CLOUD_CONFIG, subPath || '');
};

export const fetchJsonMeta = async (jsonPath: string): Promise<AssetJsonMeta | null> => {
  try {
    const dataUrl = await fetchFileAsDataUrl(CLOUD_CONFIG, jsonPath);
    const base64 = dataUrl.split(',')[1];
    const binaryStr = atob(base64);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    const text = new TextDecoder('utf-8').decode(bytes);
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const fetchAssetImage = async (imagePath: string): Promise<string> => {
  return fetchFileAsDataUrl(CLOUD_CONFIG, imagePath);
};
