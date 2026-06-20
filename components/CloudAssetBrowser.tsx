import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Icons } from './Icons';
import { listCloudDir, fetchJsonMeta, fetchAssetImage, AssetJsonMeta, CLOUD_CONFIG } from '../services/cloudAssetService';
import { WebDAVFile } from '../services/webdavService';

const LAST_PATH_KEY = 'cloud_assets_last_path';

interface CloudAssetBrowserProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  onUseAsset: (dataUrl: string, fileName: string) => void;
}

interface DirEntry {
  name: string;
  path: string;
  isDir: boolean;
}

interface ImageEntry {
  name: string;
  dataUrl: string;
  meta?: AssetJsonMeta;
}

const CloudAssetBrowser: React.FC<CloudAssetBrowserProps> = ({ isOpen, onClose, isDark, onUseAsset }) => {
  const [l1Items, setL1Items] = useState<DirEntry[]>([]);
  const [l1Loading, setL1Loading] = useState(false);

  const [selectedL1, setSelectedL1] = useState<string | null>(null);
  const [l2Items, setL2Items] = useState<DirEntry[]>([]);
  const [l2Loading, setL2Loading] = useState(false);

  const [selectedL2, setSelectedL2] = useState<string | null>(null);
  const [l3Items, setL3Items] = useState<DirEntry[]>([]);
  const [l3Loading, setL3Loading] = useState(false);

  const [selectedL3, setSelectedL3] = useState<string | null>(null);
  const [images, setImages] = useState<ImageEntry[]>([]);
  const [imagesLoading, setImagesLoading] = useState(false);

  const [loadingText, setLoadingText] = useState<string | null>(null);
  const [importingName, setImportingName] = useState<string | null>(null);
  const [expandedL1, setExpandedL1] = useState<Set<string>>(new Set());
  const [expandedL2, setExpandedL2] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(false);

  const restoreRef = useRef(false);

  const baseBg = isDark ? 'bg-[#18181b]' : 'bg-white';
  const textMain = isDark ? 'text-gray-100' : 'text-gray-900';
  const textSub = isDark ? 'text-gray-400' : 'text-gray-500';
  const borderMain = isDark ? 'border-zinc-800' : 'border-gray-200';
  const inputBg = isDark ? 'bg-black/30 border-zinc-700 text-white placeholder-zinc-500' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400';
  const cardBg = isDark ? 'bg-[#1e1e20] border-zinc-700/50' : 'bg-white border-gray-200 shadow-sm';
  const sidebarBg = isDark ? 'bg-[#18181b] border-zinc-800' : 'bg-white border-gray-100';

  useEffect(() => {
    if (!isOpen) return;
    setSelectedL1(null);
    setSelectedL2(null);
    setSelectedL3(null);
    setL2Items([]);
    setL3Items([]);
    setImages([]);
    setError(null);
    setExpandedL1(new Set());
    setExpandedL2(new Set());
    setInitializing(true);
    restoreRef.current = false;
    loadLevel1();
  }, [isOpen]);

  const saveLastPath = (l1: string | null, l2: string | null, l3: string | null) => {
    try {
      localStorage.setItem(LAST_PATH_KEY, JSON.stringify({ l1, l2, l3 }));
    } catch {}
  };

  const restoreLastPath = async () => {
    let saved: { l1?: string; l2?: string; l3?: string } | null = null;
    try {
      const raw = localStorage.getItem(LAST_PATH_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch {}
    if (!saved?.l1) { setInitializing(false); return; }

    const l1 = l1Items.find(i => i.path === saved.l1);
    if (!l1) { setInitializing(false); return; }

    setSelectedL1(l1.path);
    setExpandedL1(new Set([l1.path]));
    try {
      const files2 = await listCloudDir(l1.path);
      const dirs2 = files2.filter(f => f.isDirectory && f.name).map(f => ({ name: f.name, path: f.path, isDir: true }));
      dirs2.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
      setL2Items(dirs2);

      if (saved.l2) {
        const l2 = dirs2.find(i => i.path === saved.l2);
        if (l2) {
          setSelectedL2(l2.path);
          setExpandedL2(new Set([l2.path]));
          const files3 = await listCloudDir(l2.path);
          const dirs3 = files3.filter(f => f.isDirectory && f.name).map(f => ({ name: f.name, path: f.path, isDir: true }));
          dirs3.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
          setL3Items(dirs3);

          if (saved.l3) {
            const l3 = dirs3.find(i => i.path === saved.l3);
            if (l3) {
              setSelectedL3(l3.path);
              restoreRef.current = true;
              loadImagesAndMeta(l3.path);
            }
          }
        }
      }
    } catch {}
    setInitializing(false);
  };

  const loadLevel1 = async () => {
    setL1Loading(true);
    setLoadingText('Loading...');
    try {
      const files = await listCloudDir('');
      const dirs = files.filter(f => f.isDirectory && f.name).map(f => ({ name: f.name, path: f.path, isDir: true }));
      dirs.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
      setL1Items(dirs);
    } catch (err: any) {
      setError(err.message || 'Failed to load');
    } finally {
      setL1Loading(false);
      setLoadingText(null);
    }
  };

  const loadLevel2 = async (parentPath: string) => {
    setL2Loading(true);
    setSelectedL2(null);
    setSelectedL3(null);
    setL3Items([]);
    setImages([]);
    setLoadingText('Loading...');
    try {
      const files = await listCloudDir(parentPath);
      const dirs = files.filter(f => f.isDirectory && f.name).map(f => ({ name: f.name, path: f.path, isDir: true }));
      dirs.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
      setL2Items(dirs);
    } catch (err: any) {
      setError(err.message || 'Failed to load');
    } finally {
      setL2Loading(false);
      setLoadingText(null);
    }
  };

  const loadLevel3 = async (parentPath: string) => {
    setL3Loading(true);
    setSelectedL3(null);
    setImages([]);
    setLoadingText('Loading...');
    try {
      const files = await listCloudDir(parentPath);
      const dirs = files.filter(f => f.isDirectory && f.name).map(f => ({ name: f.name, path: f.path, isDir: true }));
      dirs.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
      setL3Items(dirs);
    } catch (err: any) {
      setError(err.message || 'Failed to load');
    } finally {
      setL3Loading(false);
      setLoadingText(null);
    }
  };

  const loadImagesAndMeta = async (dirPath: string) => {
    setImagesLoading(true);
    setLoadingText('Loading images...');
    setImages([]);
    try {
      const files = await listCloudDir(dirPath);
      const imageFiles = files.filter(f =>
        !f.isDirectory && f.name && /\.(jpg|jpeg|png|gif|webp|bmp|avif)$/i.test(f.name)
      );
      const jsonFiles = files.filter(f =>
        !f.isDirectory && f.name && /\.json$/i.test(f.name)
      );

      const results: ImageEntry[] = [];
      for (const img of imageFiles) {
        try {
          const dataUrl = await fetchAssetImage(img.path);
          results.push({ name: img.name, dataUrl });
        } catch {}
      }

      if (jsonFiles.length > 0) {
        const jsonMeta = await fetchJsonMeta(jsonFiles[0].path);
        if (jsonMeta) {
          results.forEach(item => { item.meta = jsonMeta; });
        }
      }

      setImages(results);
    } catch (err: any) {
      setError(err.message || 'Failed to load images');
    } finally {
      setImagesLoading(false);
      setLoadingText(null);
    }
  };

  const handleL1Click = (item: DirEntry) => {
    if (selectedL1 === item.path) {
      setSelectedL1(null);
      setL2Items([]);
      setSelectedL2(null);
      setL3Items([]);
      setSelectedL3(null);
      setImages([]);
      saveLastPath(null, null, null);
      return;
    }
    setSelectedL1(item.path);
    setExpandedL1(prev => { const n = new Set(prev); n.add(item.path); return n; });
    saveLastPath(item.path, null, null);
    loadLevel2(item.path);
  };

  const handleL2Click = (item: DirEntry) => {
    if (selectedL2 === item.path) {
      setSelectedL2(null);
      setL3Items([]);
      setSelectedL3(null);
      setImages([]);
      saveLastPath(selectedL1, null, null);
      return;
    }
    setSelectedL2(item.path);
    setExpandedL2(prev => { const n = new Set(prev); n.add(item.path); return n; });
    saveLastPath(selectedL1, item.path, null);
    loadLevel3(item.path);
  };

  const handleL3Click = (item: DirEntry) => {
    if (selectedL3 === item.path) {
      setSelectedL3(null);
      setImages([]);
      saveLastPath(selectedL1, selectedL2, null);
      return;
    }
    setSelectedL3(item.path);
    saveLastPath(selectedL1, selectedL2, item.path);
    loadImagesAndMeta(item.path);
  };

  const handleImport = async (entry: ImageEntry) => {
    setImportingName(entry.name);
    onUseAsset(entry.dataUrl, entry.name);
    setImportingName(null);
    onClose();
  };

  // Restore last path after l1Items load
  useEffect(() => {
    if (l1Items.length > 0 && initializing && !restoreRef.current) {
      restoreLastPath();
    }
  }, [l1Items, initializing]);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!isOpen) return null;

  const renderTreeItem = (
    item: DirEntry,
    isSelected: boolean,
    isExpanded: boolean,
    onClick: () => void,
    depth: number,
    hasChildren: boolean,
  ) => (
    <div key={item.path}>
      <div
        className={`flex items-center gap-2 px-2 py-1.5 md:py-2 rounded-lg cursor-pointer text-xs md:text-sm transition-colors touch-manipulation ${
          isSelected
            ? (isDark ? 'bg-cyan-500/15 text-cyan-400' : 'bg-cyan-50 text-cyan-700')
            : (isDark ? 'text-gray-300 hover:bg-zinc-800' : 'text-gray-600 hover:bg-gray-100')
        }`}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
        onClick={onClick}
      >
        {hasChildren ? (
          <Icons.ChevronRight size={14} className={`transition-transform shrink-0 ${isExpanded ? 'rotate-90' : ''}`} />
        ) : (
          <span className="w-3 shrink-0" />
        )}
        <Icons.Folder size={16} className="shrink-0 text-amber-500" />
        <span className="truncate">{item.name}</span>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[250] flex items-center justify-center md:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className={`relative w-full h-full md:max-w-[90vw] md:h-[85vh] md:rounded-2xl overflow-hidden flex shadow-2xl border-0 md:border ${isDark ? 'bg-[#0B0C0E] border-zinc-800' : 'bg-white border-gray-200'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile: Hamburger toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="md:hidden fixed top-3 left-3 z-10 p-2.5 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 shadow-lg"
        >
          <Icons.Folder size={18} className="text-amber-500" />
        </button>

        {/* Left: Directory Tree */}
        <div className={`
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
          fixed md:static inset-y-0 left-0 z-[1] md:z-auto
          w-64 md:w-56 shrink-0 border-r flex flex-col transition-transform duration-200 ease-in-out
          ${sidebarBg}
        `}>
          {/* Mobile close button */}
          <div className="md:hidden flex items-center justify-between p-3 border-b border-dashed border-gray-500/10">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-amber-500 rounded-lg">
                <Icons.Cloud size={16} className="text-white" />
              </div>
              <h2 className={`font-bold text-sm ${textMain}`}>目录</h2>
            </div>
            <button onClick={() => setSidebarOpen(false)} className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-zinc-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
              <Icons.X size={18} />
            </button>
          </div>
          {/* Desktop header */}
          <div className="hidden md:flex p-4 pb-3 border-b border-dashed border-gray-500/10 items-center gap-3">
            <div className="p-2 bg-amber-500 rounded-lg shadow-lg shadow-amber-500/20">
              <Icons.Cloud size={18} className="text-white" />
            </div>
            <h2 className={`font-bold text-sm ${textMain}`}>Cloud Assets</h2>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar py-2 px-2 space-y-0.5">
            {/* Root */}
            <div
              className={`flex items-center gap-2 px-2 py-1.5 md:py-2 rounded-lg cursor-pointer text-xs md:text-sm font-bold transition-colors touch-manipulation ${
                !selectedL1
                  ? (isDark ? 'bg-zinc-800/80 text-cyan-400' : 'bg-cyan-50 text-cyan-700')
                  : (isDark ? 'text-gray-300 hover:bg-zinc-800' : 'text-gray-600 hover:bg-gray-100')
              }`}
              onClick={() => { setSelectedL1(null); setSelectedL2(null); setSelectedL3(null); setL2Items([]); setL3Items([]); setImages([]); setSidebarOpen(false); }}
            >
              <Icons.Folder size={16} className="text-amber-500" />
              <span className="truncate">全部素材</span>
            </div>

            {l1Loading ? (
              <div className="flex items-center justify-center py-4">
                <Icons.Loader2 size={14} className="animate-spin text-zinc-500" />
              </div>
            ) : (
              l1Items.map(item => (
                <div key={item.path}>
                  {renderTreeItem(item, selectedL1 === item.path, expandedL1.has(item.path), () => { handleL1Click(item); setSidebarOpen(false); }, 1, true)}
                  {selectedL1 === item.path && (
                    <div className="ml-0">
                      {l2Loading ? (
                        <div className="flex items-center justify-center py-2">
                          <Icons.Loader2 size={12} className="animate-spin text-zinc-500" />
                        </div>
                      ) : (
                        l2Items.map(l2 => (
                          <div key={l2.path}>
                            {renderTreeItem(l2, selectedL2 === l2.path, expandedL2.has(l2.path), () => { handleL2Click(l2); setSidebarOpen(false); }, 2, true)}
                            {selectedL2 === l2.path && (
                              <div className="ml-0">
                                {l3Loading ? (
                                  <div className="flex items-center justify-center py-2">
                                    <Icons.Loader2 size={12} className="animate-spin text-zinc-500" />
                                  </div>
                                ) : (
                                  l3Items.map(l3 => (
                                    renderTreeItem(l3, selectedL3 === l3.path, false, () => { handleL3Click(l3); setSidebarOpen(false); }, 3, false)
                                  ))
                                )}
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className={`p-3 border-t text-[9px] leading-relaxed ${textSub} ${isDark ? 'border-zinc-800' : 'border-gray-200'}`}>
              {CLOUD_CONFIG.url ? `Short Drama · ${CLOUD_CONFIG.url.replace(/^https?:\/\//, '').split('/')[0]}` : '云素材 · 未配置'}
          </div>
        </div>

        {/* Mobile sidebar backdrop */}
        {sidebarOpen && (
          <div className="md:hidden fixed inset-0 bg-black/40 z-[0]" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Right: Content Area */}
        <div className={`flex-1 flex flex-col min-w-0 ${baseBg}`}>
          {/* Header */}
          <div className={`px-10 md:px-6 py-3 border-b flex items-center justify-between shrink-0 ${borderMain}`}>
            <div className="flex items-center gap-2">
              <h1 className={`text-sm md:text-base font-bold truncate max-w-[180px] md:max-w-none ${textMain}`}>
                {selectedL3
                  ? l3Items.find(i => i.path === selectedL3)?.name || 'Assets'
                  : selectedL2
                    ? l2Items.find(i => i.path === selectedL2)?.name || '子目录'
                    : selectedL1
                      ? l1Items.find(i => i.path === selectedL1)?.name || '分类'
                      : '全部素材'}
              </h1>
              <span className={`text-xs ${textSub}`}>
                {images.length > 0 ? `${images.length} 张` : ''}
              </span>
            </div>
            <button onClick={onClose} className={`p-2 rounded-lg transition-colors touch-manipulation ${isDark ? 'hover:bg-zinc-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
              <Icons.X size={20} />
            </button>
          </div>

          {/* Loading/Error bar */}
          {loadingText && (
            <div className={`px-4 py-1.5 text-xs flex items-center gap-2 ${isDark ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-50 text-blue-700'}`}>
              <Icons.Loader2 size={12} className="animate-spin" />
              {loadingText}
            </div>
          )}
          {error && (
            <div className={`px-2 md:px-4 py-2 text-xs flex items-center gap-2 flex-wrap ${isDark ? 'bg-red-500/10 text-red-400' : 'bg-red-50 text-red-700'}`}>
              <Icons.X size={12} />
              <span className="break-all">{error}</span>
              <button onClick={() => setError(null)} className="ml-auto underline shrink-0">关闭</button>
            </div>
          )}

          {/* Content: Image Grid */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {imagesLoading ? (
              <div className="flex items-center justify-center h-64">
                <Icons.Loader2 size={28} className={`animate-spin ${textSub}`} />
              </div>
            ) : selectedL3 && images.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center px-4">
                <Icons.Image size={48} className={`mb-3 ${textSub}`} />
                <p className={`text-sm font-medium ${textSub}`}>该目录没有图片</p>
              </div>
            ) : images.length > 0 ? (
              <div className="p-3 md:p-6 space-y-3 md:space-y-4">
                {/* JSON Meta */}
                {images[0]?.meta && (() => {
                  const meta = images[0].meta!;
                  const excludeKeys = ['角色立绘', '肖像特写', '表情九宫格', '三视图'];
                  const fields = Object.entries(meta).filter(([k]) => k !== 'tags' && !excludeKeys.includes(k));
                  const tags = meta.tags;
                  return (
                    <div className={`p-2 md:p-3 rounded-xl border text-xs ${isDark ? 'bg-zinc-800/50 border-zinc-700' : 'bg-gray-50 border-gray-200'}`}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-1">
                        {fields.map(([key, val]) => (
                          <div key={key} className="flex gap-1.5">
                            <span className={`shrink-0 ${textSub}`}>{key}:</span>
                            <span className={`truncate ${textMain}`}>{String(val)}</span>
                          </div>
                        ))}
                      </div>
                      {tags && tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-2 mt-2 border-t border-zinc-700/30">
                          {tags.map((tag: string, i: number) => (
                            <span key={i} className={`px-1.5 py-0.5 rounded text-[9px] ${isDark ? 'bg-zinc-700 text-zinc-300' : 'bg-gray-200 text-gray-600'}`}>
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Mobile: single column / Desktop: 2-column grid */}
                <div className="flex flex-col md:grid md:grid-cols-2 gap-3 md:gap-3">
                  {/* Left column: 三视图 (top) + 特写|角色立绘 (bottom side by side) */}
                  <div className="flex flex-col gap-3">
                    {(() => {
                      const item = images.find(e => e.name.includes('三视图'));
                      if (!item) return null;
                      return (
                        <div className={`rounded-xl border overflow-hidden ${cardBg} flex flex-col`}>
                          <div className={`px-3 py-2 md:py-2.5 text-xs md:text-sm font-bold border-b shrink-0 ${isDark ? 'bg-zinc-800/50 border-zinc-700/50 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'}`}>
                            三视图
                          </div>
                          <button onClick={() => handleImport(item)} disabled={importingName === item.name}
                            className="relative overflow-hidden bg-zinc-900 cursor-pointer min-h-[180px] md:min-h-[240px]"
                          >
                            <img src={item.dataUrl} alt={item.name} className="w-full h-full object-contain max-h-[50vh] md:max-h-none" loading="lazy" />
                            {importingName === item.name && (
                              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                <Icons.Loader2 size={24} className="text-white animate-spin" />
                              </div>
                            )}
                          </button>
                        </div>
                      );
                    })()}

                    <div className="grid grid-cols-2 gap-3">
                      {(['特写', '角色立绘'] as const).map(keyword => {
                        const item = images.find(e => e.name.includes(keyword));
                        if (!item) return null;
                        return (
                          <div key={keyword} className={`rounded-xl border overflow-hidden ${cardBg} flex flex-col`}>
                            <div className={`px-2.5 py-1.5 md:py-2 text-xs md:text-sm font-bold border-b shrink-0 ${isDark ? 'bg-zinc-800/50 border-zinc-700/50 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'}`}>
                              {keyword}
                            </div>
                            <button onClick={() => handleImport(item)} disabled={importingName === item.name}
                              className="relative overflow-hidden bg-zinc-900 cursor-pointer min-h-[120px] md:min-h-[160px]"
                            >
                              <img src={item.dataUrl} alt={item.name} className="w-full h-full object-contain max-h-[30vh] md:max-h-none" loading="lazy" />
                              {importingName === item.name && (
                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                  <Icons.Loader2 size={20} className="text-white animate-spin" />
                                </div>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right column: 表情九宫格 (full height) */}
                  {(() => {
                    const item = images.find(e => e.name.includes('表情九宫格'));
                    if (!item) return null;
                    return (
                      <div className={`rounded-xl border overflow-hidden ${cardBg} flex flex-col`}>
                        <div className={`px-3 py-2 md:py-2.5 text-xs md:text-sm font-bold border-b shrink-0 ${isDark ? 'bg-zinc-800/50 border-zinc-700/50 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'}`}>
                          表情九宫格
                        </div>
                        <button onClick={() => handleImport(item)} disabled={importingName === item.name}
                          className="relative overflow-hidden bg-zinc-900 cursor-pointer min-h-[180px] md:min-h-[240px] md:flex-1"
                        >
                          <img src={item.dataUrl} alt={item.name} className="w-full h-full object-contain max-h-[50vh] md:max-h-none" loading="lazy" />
                          {importingName === item.name && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                              <Icons.Loader2 size={24} className="text-white animate-spin" />
                            </div>
                          )}
                        </button>
                      </div>
                    );
                  })()}
                </div>
              </div>
            ) : selectedL1 && !selectedL2 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center px-4">
                <Icons.ChevronRight size={32} className={`mb-2 ${textSub}`} />
                <p className={`text-sm font-medium ${textSub}`}>选择三级目录查看素材</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center px-4">
                <Icons.Folder size={48} className={`mb-3 ${textSub}`} />
                <p className={`text-sm font-medium ${textSub}`}>选择一个分类</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CloudAssetBrowser;
