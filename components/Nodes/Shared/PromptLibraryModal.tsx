import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Icons } from '../../Icons';

interface PromptItem {
  id: number;
  title: string;
  description: string;
  image: string;
  tags: string[];
}

interface PromptLibraryModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectPrompt: (text: string) => void;
  isDark: boolean;
}

const CATEGORY_TAGS = new Set([
  'system', 'gpt-image-2-prompts', 'awesome-gpt-image',
  'awesome-gpt4o-image-prompts', 'youmind-gpt-image-2', 'youmind-nano-banana-pro',
  'davidwu-gpt-image2-prompts', 'open-design', 'nano-banana-pro', 'awsome-gpt-image-2-prompts'
]);

const normalizeItem = (item: any): PromptItem => ({
  id: item.id,
  title: item.title || '',
  description: item.description || item.prompt || '',
  image: item.image || item.coverUrl || '',
  tags: Array.isArray(item.tags) ? item.tags : [],
});

const extractItems = (data: any): PromptItem[] | null => {
  let raw: any[] | null = null;
  if (Array.isArray(data)) raw = data;
  else if (Array.isArray(data?.data?.items)) raw = data.data.items;
  else if (Array.isArray(data?.data)) raw = data.data;
  else if (Array.isArray(data?.prompts)) raw = data.prompts;
  if (!raw) return null;
  return raw.map(normalizeItem);
};

const ImgWithFallback: React.FC<{ src: string; alt: string; isDark: boolean }> = ({ src, alt, isDark }) => {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`aspect-[4/3] w-full flex items-center justify-center ${isDark ? 'bg-gradient-to-br from-zinc-700 to-zinc-900' : 'bg-gradient-to-br from-gray-200 to-gray-300'}`}>
        <Icons.Image size={28} className={isDark ? 'text-zinc-600' : 'text-gray-400'} />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className="aspect-[4/3] w-full object-cover"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
};

const PromptLibraryModal: React.FC<PromptLibraryModalProps> = ({ visible, onClose, onSelectPrompt, isDark }) => {
  const [prompts, setPrompts] = useState<PromptItem[]>([]);
  const [fetchError, setFetchError] = useState(false);
  const [activeCategory, setActiveCategory] = useState('全部');
  const [activeLabel, setActiveLabel] = useState('全部');
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [apiCategories, setApiCategories] = useState<string[]>([]);
  const [apiTags, setApiTags] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const isOpen = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const PAGE_SIZE = 12;

  const extractPagination = (data: any): { page: number; pageSize: number; total: number } | null => {
    const src = data?.data ?? data;
    if (typeof src?.page === 'number' && typeof src?.pageSize === 'number' && typeof src?.total === 'number') {
      return { page: src.page, pageSize: src.pageSize, total: src.total };
    }
    return null;
  };

  const fetchPrompts = useCallback(async (keyword: string, category: string, label: string, targetPage: number, append: boolean) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setFetchError(false);

    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (category !== '全部') params.set('category', category);
    if (label !== '全部') params.set('tag', label);
    params.set('page', String(targetPage));
    params.set('pageSize', String(PAGE_SIZE));
    const qs = params.toString();
    const url = `https://www.cqllx365.com/tsc/?${qs}`;

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const items = extractItems(data);
      if (!items) throw new Error('Invalid data format');

      if (append) {
        setPrompts(prev => [...prev, ...items]);
      } else {
        setPrompts(items);
      }

      const pagination = extractPagination(data);
      if (pagination) {
        setTotal(pagination.total);
        setPage(pagination.page);
        setHasMore(pagination.page * pagination.pageSize < pagination.total);
      } else {
        // No pagination info → assume all data returned
        setTotal(items.length);
        setPage(1);
        setHasMore(false);
      }

      // Use API's authoritative category/tag lists if available
      if (Array.isArray(data?.data?.categories)) {
        setApiCategories(data.data.categories);
      }
      if (Array.isArray(data?.data?.tags)) {
        setApiTags(data.data.tags);
      }
      setFetchError(false);
    } catch (err) {
      console.error('Failed to load prompt library', err);
      setFetchError(true);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Reset and load page 1 on open
  useEffect(() => {
    if (visible) {
      isOpen.current = false;
      setActiveCategory('全部');
      setActiveLabel('全部');
      setSearchText('');
      setPage(1);
      setTotal(0);
      setHasMore(true);
      setFetchError(false);
      setPrompts([]);
      setApiTags([]);
      fetchPrompts('', '全部', '全部', 1, false);
    }
  }, [visible, fetchPrompts]);

  // Category/label change → reset to page 1 (skip the first render after open)
  useEffect(() => {
    if (!visible) return;
    if (!isOpen.current) { isOpen.current = true; return; }
    setPage(1);
    setTotal(0);
    setHasMore(true);
    setPrompts([]);
    fetchPrompts(searchText, activeCategory, activeLabel, 1, false);
  }, [activeCategory, activeLabel, visible, fetchPrompts]);

  // searchText change → 3s debounce → reset to page 1 (only when non-empty)
  useEffect(() => {
    if (!visible) return;
    if (!searchText.trim()) return;

    const timer = setTimeout(() => {
      setPage(1);
      setTotal(0);
      setHasMore(true);
      setPrompts([]);
      fetchPrompts(searchText, activeCategory, activeLabel, 1, false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [searchText, visible, fetchPrompts]);

  // Scroll to bottom → load next page
  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el || !hasMore || loadingMore || loading) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    if (scrollHeight - scrollTop - clientHeight < 200) {
      fetchPrompts(searchText, activeCategory, activeLabel, page + 1, true);
    }
  }, [hasMore, loadingMore, loading, fetchPrompts, searchText, activeCategory, activeLabel, page]);

  // Attach scroll listener
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => handleScroll();
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [handleScroll]);

  // Categories from API (authoritative list), labels from API if available
  const { categories, allLabels } = useMemo(() => {
    const cats = new Set<string>(['全部']);
    apiCategories.forEach(c => cats.add(c));
    const labs = new Set<string>(['全部']);
    // Use API's authoritative tag list when available; otherwise fall back to
    // tags scraped from the currently loaded prompts (incomplete on first page)
    if (apiTags.length > 0) {
      apiTags.forEach(t => labs.add(t));
    } else {
      prompts.forEach(p => p.tags.forEach(t => {
        if (!CATEGORY_TAGS.has(t)) labs.add(t);
      }));
    }
    // Always keep the actively selected label in the list so its highlight
    // persists even if the API response's tag casing/format differs slightly
    if (activeLabel !== '全部') labs.add(activeLabel);
    return { categories: Array.from(cats), allLabels: Array.from(labs) };
  }, [prompts, apiCategories, apiTags, activeLabel]);

  const handleSelect = useCallback((text: string) => {
    onSelectPrompt(text);
    onClose();
  }, [onSelectPrompt, onClose]);

  const retry = useCallback(() => {
    setPage(1);
    setTotal(0);
    setHasMore(true);
    setPrompts([]);
    fetchPrompts(searchText, activeCategory, activeLabel, 1, false);
  }, [fetchPrompts, searchText, activeCategory, activeLabel]);

  if (!visible) return null;

  const bg = isDark ? 'bg-[#1A1D21] border-zinc-700' : 'bg-white border-gray-200';
  const textColor = isDark ? 'text-stone-100' : 'text-stone-900';
  const mutedText = isDark ? 'text-stone-400' : 'text-stone-500';
  const inputBg = isDark ? 'bg-zinc-800 border-zinc-700 text-stone-200 placeholder-stone-500' : 'bg-gray-100 border-gray-200 text-stone-900 placeholder-stone-400';
  const tagBg = isDark ? 'bg-zinc-800 text-stone-300 hover:bg-zinc-700 border-zinc-700' : 'bg-gray-100 text-stone-600 hover:bg-gray-200 border-gray-200';
  const tagActive = isDark ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40' : 'bg-cyan-50 text-cyan-600 border-cyan-300';
  const cardBg = isDark ? 'bg-zinc-800/60 border-zinc-700' : 'bg-white border-gray-200';
  const cardDesc = isDark ? 'text-stone-400' : 'text-stone-500';
  const cardTag = isDark ? 'bg-zinc-700/60 text-stone-400' : 'bg-gray-100 text-stone-500';

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150" onClick={onClose} onTouchEnd={(e) => { e.preventDefault(); onClose(); }} onWheel={(e) => e.stopPropagation()}>
      <div className={`w-full max-w-5xl max-h-[85vh] rounded-2xl border shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-200 ${bg}`} onClick={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
          <div className="flex items-center gap-3">
            <h2 className={`text-lg font-bold ${textColor}`}>提示词库</h2>
            {total > 0 && <span className={`text-xs ${mutedText}`}>共 {total} 条</span>}
          </div>
          <button onClick={onClose} className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-zinc-700 text-stone-400 hover:text-stone-200' : 'hover:bg-gray-200 text-stone-500 hover:text-stone-800'}`}>
            <Icons.X size={18} />
          </button>
        </div>

        {/* Search */}
        <div className="px-6 pt-4 shrink-0">
          <div className="relative max-w-md">
            <Icons.Search size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`} />
            <input type="text" placeholder="按标题查询" value={searchText} onChange={(e) => setSearchText(e.target.value)}
              className={`w-full pl-9 pr-3 py-2 rounded-lg border text-sm outline-none transition-colors ${inputBg}`} />
          </div>
        </div>

        {/* Category Tags (desktop only) */}
        {categories.length > 1 && (
          <div className="hidden md:flex px-6 pt-4 shrink-0">
            <div className="flex items-baseline gap-2">
              <span className={`text-xs font-medium w-14 shrink-0 ${mutedText}`}>分类</span>
              <div className="flex flex-wrap gap-2">
                {categories.map(cat => (
                  <button key={cat} onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${activeCategory === cat ? tagActive : tagBg}`}>{cat}</button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Label Tags (desktop only) */}
        {allLabels.length > 1 && (
          <div className="hidden md:flex px-6 pt-3 pb-1 shrink-0">
            <div className="flex items-baseline gap-2">
              <span className={`text-xs font-medium w-14 shrink-0 ${mutedText}`}>标签</span>
              <div className="flex flex-wrap gap-1.5 max-h-[80px] overflow-y-auto thin-scrollbar">
                {allLabels.map(label => (
                  <button key={label} onClick={() => setActiveLabel(label)}
                    className={`px-2.5 py-1 rounded text-xs border transition-colors ${activeLabel === label ? tagActive : tagBg}`}>{label}</button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Cards Grid */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 pb-6 mt-4 min-h-0">
          {loading ? (
            <div className="flex items-center justify-center h-40"><Icons.Loader2 className={`animate-spin ${mutedText}`} size={24} /></div>
          ) : fetchError ? (
            <div className="flex flex-col items-center justify-center h-40 gap-3">
              <span className={`text-sm ${mutedText}`}>加载失败，请检查网络或后端配置</span>
              <button onClick={retry} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${isDark ? 'bg-zinc-700 text-stone-200 hover:bg-zinc-600' : 'bg-gray-200 text-stone-700 hover:bg-gray-300'}`}>重试</button>
            </div>
          ) : prompts.length === 0 ? (
            <div className={`flex items-center justify-center h-40 ${mutedText} text-sm`}>暂无匹配的提示词</div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" style={{ contain: 'content' }}>
                {prompts.map(p => (
                  <div key={p.id} className={`rounded-xl border overflow-hidden shadow-sm hover:shadow-md transition-shadow ${cardBg}`}>
                    <button className="block w-full text-left" onClick={() => handleSelect(p.description)}>
                      <ImgWithFallback src={p.image} alt={p.title} isDark={isDark} />
                    </button>
                    <div className="p-4">
                      <button className="block w-full text-left" onClick={() => handleSelect(p.description)}>
                        <h3 className={`text-sm font-semibold line-clamp-1 ${textColor}`}>{p.title}</h3>
                        <p className={`mt-1.5 text-xs leading-relaxed line-clamp-3 ${cardDesc}`}>{p.description}</p>
                        {p.tags.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1">
                            {p.tags.slice(0, 6).map((t, i) => (
                              <span key={`${t}-${i}`} className={`px-2 py-0.5 rounded text-[10px] font-medium ${cardTag}`}>{t}</span>
                            ))}
                          </div>
                        )}
                      </button>
                      <button onClick={() => handleSelect(p.description)} className="mt-3 w-full py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors bg-cyan-500 hover:bg-cyan-400 text-white">
                        <Icons.Check size={14} /><span>使用此提示词</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {/* Bottom status */}
              <div className="flex items-center justify-center py-4">
                {loadingMore ? (
                  <div className="flex items-center gap-2">
                    <Icons.Loader2 className={`animate-spin ${mutedText}`} size={16} />
                    <span className={`text-xs ${mutedText}`}>加载中...</span>
                  </div>
                ) : !hasMore && total > PAGE_SIZE ? (
                  <span className={`text-xs ${mutedText}`}>已显示全部 {total} 条</span>
                ) : null}
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default PromptLibraryModal;
