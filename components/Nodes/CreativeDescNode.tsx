import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { NodeData } from '../../types';
import { Icons } from '../Icons';
import { EditableTitle } from './Shared/NodeComponents';
import { getModelConfig, MODEL_REGISTRY } from '../../services/geminiService';
import { LocalCustomDropdown } from './Shared/LocalNodeComponents';
import PromptLibraryModal from './Shared/PromptLibraryModal';

const ARG_REGEX = /\{argument\s+name="([^"]*)"(?:\s+default="([^"]*)")?\s*\}/g;

function parseTextWithArgs(text: string): Array<{ type: 'text', value: string } | { type: 'arg', raw: string, name: string, defaultVal: string }> {
  const segments: Array<{ type: 'text', value: string } | { type: 'arg', raw: string, name: string, defaultVal: string }> = [];
  let last = 0; ARG_REGEX.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = ARG_REGEX.exec(text)) !== null) {
    if (m.index > last) segments.push({ type: 'text', value: text.slice(last, m.index) });
    segments.push({ type: 'arg', raw: m[0], name: m[1], defaultVal: m[2] || m[1] });
    last = m.index + m[0].length;
  }
  if (last < text.length) segments.push({ type: 'text', value: text.slice(last) });
  return segments;
}

function extractTextFromDOM(el: HTMLElement): string {
  let result = '';
  for (const node of el.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      result += node.textContent;
    } else if (node instanceof HTMLElement && node.dataset?.argraw) {
      result += node.dataset.argraw;
    } else {
      result += node.textContent || '';
    }
  }
  return result;
}

interface CreativeDescNodeProps {
  data: NodeData;
  updateData: (id: string, updates: Partial<NodeData>) => void;
  onGenerate: (id: string) => void;
  onGenerateNodes?: (id: string) => void;
  onDelete?: (id: string) => void;
  selected?: boolean;
  showControls?: boolean;
  isDark?: boolean;
}

export const CreativeDescNode: React.FC<CreativeDescNodeProps> = ({
    data, updateData, onGenerate, onGenerateNodes, onDelete, selected, showControls, isDark = true
}) => {
    const isSelectedAndStable = selected;
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const [allModels, setAllModels] = useState<string[]>([]);
    const [showLibrary, setShowLibrary] = useState(false);
    const editorRef = useRef<HTMLDivElement>(null);
    const updatingRef = useRef(false);
    const [argPopup, setArgPopup] = useState<{ x: number; y: number; raw: string; name: string; defaultVal: string } | null>(null);

    const updateModels = useCallback(() => {
        const models = Object.keys(MODEL_REGISTRY).filter(k => MODEL_REGISTRY[k].category === 'CHAT' && !!getModelConfig(k).key);
        setAllModels(models);
    }, []);

    useEffect(() => {
        updateModels();
        window.addEventListener('modelRegistryUpdated', updateModels);
        window.addEventListener('modelConfigUpdated', updateModels);
        return () => {
            window.removeEventListener('modelRegistryUpdated', updateModels);
            window.removeEventListener('modelConfigUpdated', updateModels);
        };
    }, [updateModels]);

    // Render prompt text into contentEditable div
    const renderEditor = useCallback((text: string) => {
      const el = editorRef.current;
      if (!el) return;
      updatingRef.current = true;
      const segments = parseTextWithArgs(text);
      el.innerHTML = '';
      for (const seg of segments) {
        if (seg.type === 'text') {
          el.appendChild(document.createTextNode(seg.value));
        } else {
          const span = document.createElement('span');
          span.contentEditable = 'false';
          span.className = 'arg-chip';
          span.textContent = seg.defaultVal;
          span.dataset.argraw = seg.raw;
          span.dataset.argdefault = seg.defaultVal;
          span.addEventListener('click', (e) => {
            e.stopPropagation();
            const rect = (e.target as HTMLElement).getBoundingClientRect();
            setArgPopup({ x: rect.left, y: rect.bottom + 4, raw: seg.raw, name: seg.name, defaultVal: seg.defaultVal });
          });
          el.appendChild(span);
        }
      }
      updatingRef.current = false;
    }, []);

    // Sync external prompt changes into editor
    useEffect(() => {
      renderEditor(data.prompt || '');
    }, [data.prompt, renderEditor]);

    const handleEditorInput = useCallback(() => {
      if (updatingRef.current || !editorRef.current) return;
      const text = extractTextFromDOM(editorRef.current);
      updateData(data.id, { prompt: text });
    }, [updateData, data.id]);

    const handlePaste = useCallback((e: React.ClipboardEvent) => {
      e.preventDefault();
      const plain = e.clipboardData.getData('text/plain');
      document.execCommand('insertText', false, plain);
    }, []);

    const handleArgPopupConfirm = useCallback((newVal: string) => {
      if (!argPopup) return;
      const text = data.prompt || '';
      const updated = text.replace(
        argPopup.raw,
        `{argument name="${argPopup.name}" default="${newVal}"}`
      );
      updateData(data.id, { prompt: updated });
      setArgPopup(null);
    }, [argPopup, data.prompt, updateData, data.id]);

    const containerBg = isDark ? 'bg-[#18181B]' : 'bg-white';
    const overlayToolbarBg = isDark ? 'bg-black/50 border-white/5 text-gray-400' : 'bg-white/50 border-black/5 text-gray-600';
    const containerBorder = selected 
        ? 'border-cyan-500 shadow-[0_0_0_1px_rgba(6,182,212,1)]' 
        : (isDark ? 'border-zinc-800' : 'border-gray-200');
    const controlPanelBg = isDark ? 'bg-[#18181B] border-zinc-700/80' : 'bg-white border-gray-200';
    const inputBg = isDark ? 'bg-zinc-900/50 hover:bg-zinc-900 border-transparent focus:border-zinc-700/50 text-zinc-200 placeholder-zinc-600' : 'bg-gray-50 hover:bg-gray-100 border-gray-200 focus:border-gray-300 text-gray-900 placeholder-gray-400';
    const dividerColor = isDark ? 'bg-zinc-700' : 'bg-gray-200';

    const currentModel = data.model || 'Gemini 2.0 Flash';

    return (
        <>
          <div className="absolute bottom-full left-0 w-full mb-2 flex items-center justify-between pointer-events-auto" onMouseDown={(e) => e.stopPropagation()} data-interactive="true">
              <EditableTitle title={data.title} onUpdate={(t) => updateData(data.id, { title: t })} isDark={isDark} />
              <div className={`flex gap-1 backdrop-blur-md rounded-lg p-1 border xl:hidden ${overlayToolbarBg}`}>
                  <button title="Delete" className={`p-1 rounded transition-colors text-red-400 ${isDark ? 'hover:bg-zinc-800' : 'hover:bg-gray-200'}`} onClick={(e) => { e.stopPropagation(); onDelete?.(data.id); }} onTouchEnd={(e) => { e.preventDefault(); e.stopPropagation(); onDelete?.(data.id); }} data-interactive="true"><Icons.Trash2 size={12} /></button>
              </div>
          </div>
          <div className={`w-full h-full border rounded-xl p-4 flex flex-col shadow-xl ${containerBg} ${containerBorder}`}>
              <div className={`flex items-center gap-2 text-xs mb-3 ${isDark ? 'text-zinc-400' : 'text-gray-500'}`}><div className="p-1.5 bg-cyan-500/10 rounded-md"><Icons.Wand2 size={14} className="text-cyan-400"/></div><span className="uppercase font-bold tracking-wider text-[10px]">Creative Assistant</span></div>
              <div className={`w-full flex-1 border rounded-lg p-3 text-[10px] leading-relaxed resize-none overflow-auto focus:outline-none transition-colors no-scrollbar whitespace-pre-wrap break-words ${inputBg}`}
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={handleEditorInput}
                  onPaste={handlePaste}
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  onTouchEnd={(e) => { e.stopPropagation(); setTimeout(() => editorRef.current?.focus(), 10); }}
                  onWheel={(e) => e.stopPropagation()}
                  data-interactive="true"
                  style={{ WebkitUserSelect: 'text', userSelect: 'text', minHeight: '60px' }}
              />
              <div className="mt-3 flex items-center justify-between gap-2 h-7">
                  <div className="flex items-center gap-1">
                      <button onClick={() => setShowLibrary(true)} className={`h-7 w-7 rounded-lg flex items-center justify-center transition-colors ${isDark ? 'hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300' : 'hover:bg-gray-100 text-gray-400 hover:text-gray-600'}`} title="提示词库" data-interactive="true"><Icons.BookOpen size={14} /></button>
                      <LocalCustomDropdown options={allModels} value={currentModel} onChange={(val: any) => updateData(data.id, { model: val })} isOpen={activeDropdown === 'model'} onToggle={() => setActiveDropdown(activeDropdown === 'model' ? null : 'model')} onClose={() => setActiveDropdown(null)} align="left" width="w-[130px]" isDark={isDark} />
                  </div>
                  <div className={`w-px h-3 ${dividerColor}`}></div>
                  <div className="flex items-center gap-1.5">
                      <button onClick={() => onGenerate(data.id)} onTouchEnd={(e) => { e.preventDefault(); e.stopPropagation(); onGenerate(data.id); }} className="flex-1 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-bold py-2 px-2.5 rounded-lg flex items-center justify-center gap-1.5 border border-cyan-500/20 transition-all whitespace-nowrap" data-interactive="true">
                          {data.isLoading ? <Icons.Loader2 className="animate-spin" size={12}/> : <Icons.Wand2 size={12} />}
                          <span>Optimize</span>
                      </button>
                      <button onClick={() => onGenerateNodes?.(data.id)} onTouchEnd={(e) => { e.preventDefault(); e.stopPropagation(); onGenerateNodes?.(data.id); }} className="flex-1 bg-violet-500/10 hover:bg-violet-500/20 text-violet-400 text-xs font-bold py-2 px-2.5 rounded-lg flex items-center justify-center gap-1.5 border border-violet-500/20 transition-all whitespace-nowrap" data-interactive="true">
                          {data.isNodesLoading ? <Icons.Loader2 className="animate-spin" size={12}/> : <Icons.Layers size={12} />}
                          <span>Nodes</span>
                      </button>
                  </div>
              </div>
              {data.optimizedPrompt && isSelectedAndStable && showControls && (
                  <div className={`absolute top-full left-0 w-full mt-3 border rounded-xl p-4 text-xs z-[70] shadow-2xl animate-in slide-in-from-top-2 duration-200 ${controlPanelBg} ${isDark ? 'text-gray-300' : 'text-gray-700'}`} onTouchStart={(e) => e.stopPropagation()} data-interactive="true">
                      <div className="text-[10px] text-gray-500 uppercase font-bold mb-2">Optimized Result</div>
                      <div className="leading-relaxed">{data.optimizedPrompt}</div>
                  </div>
              )}
          </div>
          <PromptLibraryModal visible={showLibrary} onClose={() => setShowLibrary(false)} onSelectPrompt={(text) => updateData(data.id, { prompt: text })} isDark={isDark} />

          {/* Argument edit popup */}
          {argPopup && createPortal(
            <div
              className="fixed z-[99999] bg-[#1A1D21] border border-zinc-700 rounded-xl shadow-2xl p-3 min-w-[200px] animate-in fade-in zoom-in-95 duration-100"
              style={{ left: argPopup.x, top: argPopup.y }}
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <ArgEditor
                defaultVal={argPopup.defaultVal}
                onConfirm={handleArgPopupConfirm}
                onClose={() => setArgPopup(null)}
                isDark={isDark}
              />
            </div>,
            document.body
          )}
        </>
    );
};

const ArgEditor: React.FC<{ defaultVal: string; onConfirm: (val: string) => void; onClose: () => void; isDark: boolean }> = ({ defaultVal, onConfirm, onClose, isDark }) => {
  const [val, setVal] = useState(defaultVal);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.arg-popup')) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  return (
    <div className="arg-popup flex flex-col gap-2">
      <div className={`text-[10px] font-medium ${isDark ? 'text-zinc-400' : 'text-gray-500'}`}>参数值</div>
      <input
        ref={inputRef}
        type="text"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') onConfirm(val); if (e.key === 'Escape') onClose(); }}
        className={`w-full px-2.5 py-1.5 text-xs rounded-lg border outline-none ${isDark ? 'bg-zinc-800 border-zinc-600 text-zinc-200' : 'bg-gray-50 border-gray-300 text-gray-900'}`}
      />
      <div className="flex justify-end gap-1.5">
        <button onClick={onClose} className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${isDark ? 'text-zinc-400 hover:bg-zinc-800' : 'text-gray-500 hover:bg-gray-100'}`}>取消</button>
        <button onClick={() => onConfirm(val)} className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-cyan-500 hover:bg-cyan-400 text-white">确认</button>
      </div>
    </div>
  );
};
