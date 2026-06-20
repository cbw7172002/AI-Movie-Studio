import React, { useState, useEffect, useCallback } from 'react';
import { Icons } from '../Icons';
import {
  WebDAVConfig,
  WebDAVFile,
  getWebDAVConfig,
  saveWebDAVConfig,
  listDirectory,
  fetchFileAsDataUrl,
  testConnection,
} from '../../services/webdavService';

interface WebDAVModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  onUseAsset: (dataUrl: string, fileName: string) => void;
}

type ModalView = 'config' | 'browser';

/** Check if the user has filled in enough to attempt a connection */
const hasSavedCredentials = (cfg: WebDAVConfig): boolean =>
  !!(cfg.url && cfg.username && cfg.password);

export const WebDAVModal: React.FC<WebDAVModalProps> = ({ isOpen, onClose, isDark, onUseAsset }) => {
  const [config, setConfig] = useState<WebDAVConfig>(getWebDAVConfig);
  const [view, setView] = useState<ModalView>('config');
  const [isConnected, setIsConnected] = useState(false);
  const [isAutoConnect, setIsAutoConnect] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [statusType, setStatusType] = useState<'success' | 'error' | 'info'>('info');

  // Browser state
  const [currentPath, setCurrentPath] = useState('');
  const [items, setItems] = useState<WebDAVFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [importingName, setImportingName] = useState<string | null>(null);

  // ===== Auto-detect: configured → browser, else → config =====
  useEffect(() => {
    if (!isOpen) return;
    const saved = getWebDAVConfig();
    setConfig(saved);
    setCurrentPath('');
    setItems([]);
    setStatusMsg(null);
    setIsConnected(false);

    if (hasSavedCredentials(saved)) {
      // Already configured → try auto-connect and go straight to browser
      setIsAutoConnect(true);
      setStatusMsg('正在连接 WebDAV...');
      setStatusType('info');
      setView('browser');

      testConnection(saved).then(result => {
        setIsAutoConnect(false);
        if (result.success) {
          setIsConnected(true);
          setStatusMsg(null);
          // Load root directory
          loadDirectoryData(saved, '');
        } else {
          setIsConnected(false);
          setStatusMsg(`连接失败: ${result.error}`);
          setStatusType('error');
          // Fall back to config so user can fix credentials
          setView('config');
        }
      });
    } else {
      setIsAutoConnect(false);
      setView('config');
    }
  }, [isOpen]);

  // ===== Directory loading helper (used both in auto-connect and manually) =====
  const loadDirectoryData = async (cfg: WebDAVConfig, subPath: string) => {
    setCurrentPath(subPath);
    setIsLoading(true);
    try {
      const files = await listDirectory(cfg, subPath);
      setItems(files);
    } catch (err: any) {
      setStatusMsg(err.message || '加载失败');
      setStatusType('error');
    }
    setIsLoading(false);
  };

  // ===== Handlers =====
  const updateField = (field: keyof WebDAVConfig, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  // ===== Input validation state =====
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = useCallback((cfg: WebDAVConfig): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (!cfg.url.trim()) errs.url = '请输入 WebDAV 地址';
    else {
      try { new URL(cfg.url); } catch { errs.url = 'URL 格式不正确'; }
    }
    if (!cfg.username.trim()) errs.username = '请输入用户名';
    if (!cfg.password.trim()) errs.password = '请输入密码';
    return errs;
  }, []);

  const handleFieldChange = useCallback((field: keyof WebDAVConfig, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
    // Clear error for this field on change
    setErrors(prev => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const handleConnect = async () => {
    const errs = validate(config);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setIsAutoConnect(true);
    setStatusMsg('正在连接...');
    setStatusType('info');

    const result = await testConnection(config);
    setIsAutoConnect(false);

    if (result.success) {
      saveWebDAVConfig(config);
      setIsConnected(true);
      setStatusMsg(null);
      setView('browser');
      loadDirectoryData(config, '');
    } else {
      setIsConnected(false);
      setStatusMsg(result.error || '连接失败，请检查配置');
      setStatusType('error');
    }
  };

  const handleFolderClick = (folder: WebDAVFile) => {
    loadDirectoryData(config, folder.path);
  };

  const handleBack = () => {
    if (!currentPath) return;
    const parts = currentPath.split('/');
    parts.pop();
    loadDirectoryData(config, parts.join('/'));
  };

  const handleImport = async (file: WebDAVFile) => {
    if (file.isDirectory) return;
    const ext = file.name.toLowerCase().split('.').pop();
    if (!['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 'avif'].includes(ext || '')) return;

    setImportingName(file.name);
    try {
      const dataUrl = await fetchFileAsDataUrl(config, file.path);
      onUseAsset(dataUrl, file.name);
      setImportingName(null);
      onClose();
    } catch (err: any) {
      setStatusMsg(`导入失败: ${err.message}`);
      setStatusType('error');
      setImportingName(null);
    }
  };

  // ===== Helpers =====
  const formatSize = (bytes?: number): string => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const isImageFile = (name: string): boolean => {
    const ext = name.toLowerCase().split('.').pop();
    return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 'avif'].includes(ext || '');
  };

  // ===== Style tokens (matching API Manager / SettingsModal) =====
  const baseBg = isDark ? 'bg-[#18181b]' : 'bg-white';
  const textMain = isDark ? 'text-gray-100' : 'text-gray-900';
  const textSub = isDark ? 'text-gray-400' : 'text-gray-500';
  const borderMain = isDark ? 'border-zinc-800' : 'border-gray-100';
  const inputBg = isDark ? 'bg-black/30 border-zinc-700 text-white placeholder-zinc-500' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400';
  const cardBg = isDark ? 'bg-[#1e1e20] border-zinc-700/50' : 'bg-white border-gray-200 shadow-sm';
  const sidebarBg = isDark ? 'bg-[#18181b] border-zinc-800' : 'bg-white border-gray-100';

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[250] flex items-center justify-center md:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className={`w-full h-full md:max-w-4xl md:h-[85vh] md:rounded-2xl overflow-hidden flex shadow-2xl border-0 md:border ${isDark ? 'bg-[#0B0C0E] border-zinc-800' : 'bg-white border-gray-200'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ===== Sidebar (desktop) ===== */}
        <div className={`hidden md:flex w-56 flex-col border-r shrink-0 ${sidebarBg}`}>
          <div className="p-5 pb-3 border-b border-dashed border-gray-500/10">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-500 rounded-lg shadow-lg shadow-cyan-500/20"><Icons.Cloud size={18} className="text-white"/></div>
              <h2 className={`font-bold text-sm ${textMain}`}>我的素材</h2>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
            <div className={`px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider ${textSub}`}>同步状态</div>
            <div className={`flex items-center gap-3 px-3 py-3 rounded-lg ${isDark ? 'bg-zinc-800/40' : 'bg-gray-50'}`}>
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-zinc-600'}`} />
              <div>
                <div className={`text-xs font-semibold ${textMain}`}>
                  {isConnected ? '已连接' : '尚未同步'}
                </div>
                <div className={`text-[10px] ${textSub}`}>
                  {isConnected ? config.url.replace(/^https?:\/\//, '').split('/')[0] : '未配置'}
                </div>
              </div>
            </div>

            {/* Nav items */}
            <div className="mt-6">
              <div className={`px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider ${textSub}`}>操作</div>
              <button
                onClick={() => setView(view === 'browser' ? 'config' : 'browser')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                  view === 'browser'
                    ? (isDark ? 'bg-zinc-800/80 text-white border-l-2 border-cyan-400' : 'bg-cyan-50/50 text-cyan-700 border-l-2 border-cyan-500')
                    : (isDark ? 'text-gray-400 hover:text-gray-200 hover:bg-zinc-800/50 border-l-2 border-transparent' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50 border-l-2 border-transparent')
                }`}
              >
                <Icons.FolderOpen size={14} />
                浏览素材
              </button>
              <button
                onClick={() => setView('config')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                  view === 'config'
                    ? (isDark ? 'bg-zinc-800/80 text-white border-l-2 border-cyan-400' : 'bg-cyan-50/50 text-cyan-700 border-l-2 border-cyan-500')
                    : (isDark ? 'text-gray-400 hover:text-gray-200 hover:bg-zinc-800/50 border-l-2 border-transparent' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50 border-l-2 border-transparent')
                }`}
              >
                <Icons.Sliders size={14} />
                连接配置
              </button>
            </div>
          </div>

          <div className={`p-4 border-t ${isDark ? 'border-zinc-800' : 'border-gray-200'}`}>
            <div className={`text-[9px] ${textSub} leading-relaxed`}>
              同步画布、我的素材、生成记录和本地媒体文件，不包含 AI API Key
            </div>
          </div>
        </div>

        {/* ===== Main Content ===== */}
        <div className={`flex-1 flex flex-col min-w-0 ${baseBg}`}>
          {/* ---- Header ---- */}
          <div className={`px-4 md:px-6 py-4 border-b flex items-center justify-between shrink-0 ${borderMain}`}>
            <div className="flex items-center gap-3">
              <h1 className={`text-base md:text-lg font-bold ${textMain}`}>
                {view === 'config' ? '连接配置' : '素材浏览'}
              </h1>
              {isConnected && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold border border-emerald-500/20">
                  已连接
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {/* Mobile nav toggle */}
              <div className="md:hidden flex gap-1">
                <button
                  onClick={() => setView('config')}
                  className={`px-2.5 py-1.5 rounded text-[10px] font-bold transition-colors ${view === 'config' ? 'bg-cyan-500/20 text-cyan-400' : (isDark ? 'bg-zinc-800 text-gray-400' : 'bg-gray-100 text-gray-500')}`}
                >配置</button>
                <button
                  onClick={() => setView('browser')}
                  disabled={!isConnected}
                  className={`px-2.5 py-1.5 rounded text-[10px] font-bold transition-colors ${view === 'browser' ? 'bg-cyan-500/20 text-cyan-400' : (isDark ? 'bg-zinc-800 text-gray-400' : 'bg-gray-100 text-gray-500')} disabled:opacity-40`}
                >浏览</button>
              </div>
              <button onClick={onClose} className={`p-1.5 rounded-lg transition-colors ${isDark ? 'hover:bg-zinc-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
                <Icons.X size={18} />
              </button>
            </div>
          </div>

          {/* ---- Status Bar ---- */}
          {statusMsg && (
            <div className={`px-4 md:px-6 py-2 text-xs flex items-center gap-2 shrink-0 ${
              statusType === 'success' ? (isDark ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-700') :
              statusType === 'error' ? (isDark ? 'bg-red-500/10 text-red-400' : 'bg-red-50 text-red-700') :
              (isDark ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-50 text-blue-700')
            }`}>
              {statusType === 'success' ? <Icons.Check size={12} /> :
               statusType === 'error' ? <Icons.X size={12} /> : <Icons.Loader2 size={12} className="animate-spin" />}
              {statusMsg}
            </div>
          )}

          {/* ---- Content ---- */}
          <div className={`flex-1 overflow-y-auto custom-scrollbar ${baseBg}`}>
            {view === 'config' ? (
              /* ==================== CONFIG VIEW ==================== */
              <div className="p-4 md:p-8 space-y-6 max-w-2xl">
                {/* Sync Status Card */}
                <div className={`p-5 rounded-xl border ${
                  isConnected
                    ? (isDark ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200')
                    : (isDark ? 'bg-zinc-800/30 border-zinc-700/50' : 'bg-gray-50 border-gray-200')
                }`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      isConnected ? 'bg-emerald-500/20 text-emerald-500' : (isDark ? 'bg-zinc-700 text-zinc-400' : 'bg-gray-200 text-gray-500')
                    }`}>
                      {isConnected ? <Icons.Check size={22} /> : <Icons.Cloud size={22} />}
                    </div>
                    <div className="flex-1">
                      <div className={`text-sm font-bold ${textMain}`}>
                        {isConnected ? '已连接' : '尚未同步'}
                      </div>
                      <div className={`text-xs mt-0.5 ${textSub} leading-relaxed`}>
                        {isConnected
                          ? '点击左侧"浏览素材"查看远程文件，或修改下方配置后重新连接'
                          : '配置 WebDAV 连接以同步素材。远程目录结构如：短剧人物素材/manifest.json + files/'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Connection Method */}
                <div>
                  <label className={`text-[10px] font-bold uppercase tracking-wider mb-2.5 block ${textSub}`}>连接方式</label>
                  <div className="flex gap-3">
                    <button
                      onClick={() => updateField('connectionMethod', 'direct')}
                      className={`flex-1 px-4 py-3.5 rounded-xl text-xs font-bold border transition-all ${
                        config.connectionMethod === 'direct'
                          ? (isDark ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-400' : 'bg-cyan-50 border-cyan-300 text-cyan-700')
                          : (isDark ? 'border-zinc-700 text-gray-400 hover:border-zinc-500' : 'border-gray-200 text-gray-500 hover:border-gray-300')
                      }`}
                    >
                      <div className="flex flex-col items-center gap-1.5">
                        <Icons.Globe size={16} />
                        <span>前端直连</span>
                      </div>
                    </button>
                    <button
                      onClick={() => updateField('connectionMethod', 'proxy')}
                      className={`flex-1 px-4 py-3.5 rounded-xl text-xs font-bold border transition-all ${
                        config.connectionMethod === 'proxy'
                          ? (isDark ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-400' : 'bg-cyan-50 border-cyan-300 text-cyan-700')
                          : (isDark ? 'border-zinc-700 text-gray-400 hover:border-zinc-500' : 'border-gray-200 text-gray-500 hover:border-gray-300')
                      }`}
                    >
                      <div className="flex flex-col items-center gap-1.5">
                        <Icons.ArrowRightLeft size={16} />
                        <span>服务端转发</span>
                      </div>
                    </button>
                  </div>
                  {config.connectionMethod === 'proxy' && (
                    <p className={`text-[10px] ${textSub} mt-1.5 ml-1`}>
                      服务不支持 CORS 时可走服务端转发
                    </p>
                  )}
                </div>

                {/* Form grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* WebDAV URL */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className={`text-[10px] font-bold uppercase tracking-wider block ${textSub}`}>WebDAV 地址</label>
                    <input type="text"
                      className={`w-full px-3 py-2.5 rounded-lg text-sm outline-none border transition-all ${inputBg} focus:border-cyan-500/50`}
                      value={config.url} onChange={(e) => updateField('url', e.target.value)}
                      placeholder="https://nas.example.com/webdav" />
                  </div>

                  {/* Remote Directory */}
                  <div className="space-y-1.5">
                    <label className={`text-[10px] font-bold uppercase tracking-wider block ${textSub}`}>远程目录</label>
                    <input type="text"
                      className={`w-full px-3 py-2.5 rounded-lg text-sm outline-none border transition-all ${inputBg} focus:border-cyan-500/50`}
                      value={config.remoteDir} onChange={(e) => updateField('remoteDir', e.target.value)}
                      placeholder="infinite-canvas" />
                    <p className={`text-[10px] ${textSub} ml-0.5`}>
                      会在该目录下分业务目录保存，每个目录包含 manifest.json 和 files/
                    </p>
                  </div>

                  {/* Username */}
                  <div className="space-y-1.5">
                    <label className={`text-[10px] font-bold uppercase tracking-wider block ${textSub}`}>用户名</label>
                    <input type="text"
                      className={`w-full px-3 py-2.5 rounded-lg text-sm outline-none border transition-all ${inputBg} focus:border-cyan-500/50`}
                      value={config.username} onChange={(e) => updateField('username', e.target.value)}
                      placeholder="xifan" autoComplete="off" />
                  </div>

                  {/* Password */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className={`text-[10px] font-bold uppercase tracking-wider block ${textSub}`}>密码 / 应用密码</label>
                    <input type="password"
                      className={`w-full px-3 py-2.5 rounded-lg text-sm outline-none border transition-all ${inputBg} focus:border-cyan-500/50`}
                      value={config.password} onChange={(e) => updateField('password', e.target.value)}
                      placeholder="********" autoComplete="off" />
                  </div>
                </div>

                {/* Connect Button */}
                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleConnect}
                    disabled={isAutoConnect}
                    className={`px-8 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      isConnected
                        ? (isDark ? 'bg-zinc-800 text-gray-300 hover:bg-zinc-700 border border-zinc-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200')
                        : 'bg-cyan-500 hover:bg-cyan-400 text-white shadow-lg shadow-cyan-500/20'
                    }`}
                  >
                    {isAutoConnect ? (
                      <><Icons.Loader2 size={14} className="animate-spin" /> 连接中...</>
                    ) : isConnected ? (
                      <><Icons.Check size={14} /> 重新连接</>
                    ) : (
                      <><Icons.Globe size={14} /> 连接</>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* ==================== BROWSER VIEW ==================== */
              <div className="p-4 md:p-6">
                {/* Breadcrumb */}
                <div className={`flex items-center gap-2 mb-4 pb-3 border-b ${borderMain}`}>
                  <button
                    onClick={handleBack}
                    disabled={!currentPath}
                    className={`p-1 rounded transition-colors disabled:opacity-30 ${isDark ? 'hover:bg-zinc-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}
                  >
                    <Icons.ChevronLeft size={16} />
                  </button>
                  <Icons.Folder size={14} className={textSub} />
                  <span className={`text-xs font-medium ${textSub}`}>{config.remoteDir}</span>
                  {currentPath.split('/').filter(Boolean).map((part, idx) => (
                    <React.Fragment key={idx}>
                      <span className={textSub}>/</span>
                      <span className={`text-xs font-medium ${textMain}`}>{part}</span>
                    </React.Fragment>
                  ))}
                </div>

                {/* File Grid */}
                {isAutoConnect || isLoading ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="flex flex-col items-center gap-3">
                      <Icons.Loader2 size={28} className={`animate-spin ${textSub}`} />
                      <span className={`text-xs ${textSub}`}>加载中...</span>
                    </div>
                  </div>
                ) : items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-center">
                    <Icons.FolderOpen size={48} className={`mb-3 ${textSub}`} />
                    <p className={`text-sm font-medium ${textSub}`}>该目录为空</p>
                    <p className={`text-xs ${textSub} mt-1`}>没有找到素材文件</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                    {items.map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => item.isDirectory ? handleFolderClick(item) : handleImport(item)}
                        disabled={importingName === item.name || item.isDirectory === false && !isImageFile(item.name)}
                        className={`relative flex flex-col items-center justify-center p-3 rounded-xl border transition-all group overflow-hidden ${
                          item.isDirectory
                            ? `${cardBg} hover:border-cyan-500/50 hover:shadow-md cursor-pointer`
                            : isImageFile(item.name)
                              ? `${cardBg} hover:border-cyan-500/50 hover:shadow-md cursor-pointer`
                              : `${cardBg} opacity-40 cursor-default`
                        }`}
                      >
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-1.5 ${
                          item.isDirectory
                            ? (isDark ? 'bg-amber-500/10' : 'bg-amber-50')
                            : isImageFile(item.name)
                              ? (isDark ? 'bg-blue-500/10' : 'bg-blue-50')
                              : (isDark ? 'bg-zinc-800' : 'bg-gray-100')
                        }`}>
                          {item.isDirectory ? (
                            <Icons.Folder size={22} className="text-amber-500" />
                          ) : (
                            <Icons.Image size={22} className={isDark ? 'text-blue-400' : 'text-blue-600'} />
                          )}
                        </div>
                        <span className={`text-[10px] text-center truncate w-full leading-snug ${textMain}`}>
                          {item.name}
                        </span>
                        {item.size && !item.isDirectory && (
                          <span className={`text-[8px] ${textSub} mt-0.5`}>{formatSize(item.size)}</span>
                        )}
                        {importingName === item.name && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-xl">
                            <Icons.Loader2 size={20} className="text-white animate-spin" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
