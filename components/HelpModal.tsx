import React from 'react';
import { Icons } from './Icons';

interface HelpModalProps {
    isOpen: boolean;
    onClose: () => void;
    isDark: boolean;
}

const tagColors: Record<string, { bg: string; text: string; border: string }> = {
  image: { bg: 'bg-purple-500/15', text: 'text-purple-400', border: 'border-purple-500/25' },
  video: { bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/25' },
  chat: { bg: 'bg-cyan-500/15', text: 'text-cyan-400', border: 'border-cyan-500/25' },
};

const shortcutClass = 'inline-block px-1.5 py-0.5 rounded text-xs font-mono border bg-zinc-800 text-gray-200 border-zinc-600';

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose, isDark }) => {
  if (!isOpen) return null;

  const bg = isDark ? 'bg-[#0B0C0E]' : 'bg-white';
  const border = isDark ? 'border-zinc-800' : 'border-gray-200';
  const text = isDark ? 'text-gray-100' : 'text-gray-900';
  const subtext = isDark ? 'text-zinc-400' : 'text-gray-500';
  const cardBg = isDark ? 'bg-zinc-800/40' : 'bg-gray-50';
  const cardBorder = isDark ? 'border-zinc-700/50' : 'border-gray-200';

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className={`relative w-full md:max-w-7xl md:max-h-[85vh] md:rounded-2xl overflow-hidden shadow-2xl border ${bg} ${border}`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`flex items-center justify-between px-5 py-3 md:px-6 md:py-4 border-b shrink-0 ${border}`}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
              <Icons.HelpCircle size={18} />
            </div>
            <h2 className={`font-bold text-base ${text}`}>帮助</h2>
          </div>
          <button onClick={onClose} className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-white/5 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
            <Icons.X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-col md:flex-row max-h-[calc(85vh-60px)]">
          {/* Left: content */}
          <div className="flex-1 overflow-y-auto p-4 md:p-5 custom-scrollbar">
            <div className="space-y-5">
              <div>
                <h2 className={`text-lg font-bold ${text}`}>AI Movie Studio - 帮助文档</h2>
                <p className={`text-xs mt-1 ${subtext}`}>基于节点画布的 AI 创作工具，支持文生图、文生视频、创意描述等多种 AI 功能。</p>
              </div>

              <div className={`p-4 rounded-xl border ${cardBg} ${cardBorder}`}>
                <h3 className={`text-sm font-bold mb-3 ${text}`}>快速上手</h3>
                <div className="grid grid-cols-2 gap-2">
                  {['文生图', '文生视频', '创意描述', '原图节点'].map((name, i) => (
                    <div key={name} className={`px-3 py-2 rounded-lg border text-xs ${cardBg} ${cardBorder}`}>
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold mr-1.5 ${tagColors[i === 1 ? 'video' : 'image'].bg} ${tagColors[i === 1 ? 'video' : 'image'].text} ${tagColors[i === 1 ? 'video' : 'image'].border}`}>
                        {['图', '视频', '创意', '原图'][i]}
                      </span>
                      {name}
                    </div>
                  ))}
                </div>
              </div>

              <div className={`p-4 rounded-xl border ${cardBg} ${cardBorder}`}>
                <h3 className={`text-sm font-bold mb-3 ${text}`}>键盘快捷键</h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  {[
                    ['Space + 拖拽', '平移画布'],
                    ['滚轮', '缩放画布'],
                    ['Delete', '删除选中节点'],
                    ['Ctrl+C / Ctrl+V', '复制粘贴'],
                    ['Ctrl+A', '全选节点'],
                    ['Ctrl+Z / Ctrl+Y', '撤销/重做'],
                  ].map(([key, desc]) => (
                    <div key={key} className="flex items-center gap-2 text-xs">
                      <span className={shortcutClass}>{key}</span>
                      <span className={subtext}>— {desc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 节点操作、配置API、工作流 并排 */}
              <div className="grid md:grid-cols-3 gap-3">
                <div className={`p-4 rounded-xl border ${cardBg} ${cardBorder}`}>
                  <h3 className={`text-sm font-bold mb-2 ${text}`}>节点操作</h3>
                  <ul className={`text-xs space-y-1 ${subtext}`}>
                    <li>• 从输出端口拖拽到输入端口创建连接</li>
                    <li>• 双击节点空白区域可快速编辑标题</li>
                    <li>• 右键节点打开上下文菜单</li>
                    <li>• 按 Q 打开快速添加菜单</li>
                  </ul>
                </div>

                <div className={`p-4 rounded-xl border ${cardBg} ${cardBorder}`}>
                  <h3 className={`text-sm font-bold mb-2 ${text}`}>配置 API</h3>
                  <p className={`text-xs mb-2 ${subtext}`}>设置中配置各服务商的 API Key 即可使用对应的 AI 模型。</p>
                  <ul className={`text-xs space-y-1 ${subtext}`}>
                    <li>• Google Gemini — 创意描述、图片生成</li>
                    <li>• 字节跳动（即梦）— 图片/视频生成</li>
                    <li>• MiniMax（海螺）/ 可灵 Kling — 视频生成</li>
                    <li>• 更多模型支持正在加入...</li>
                  </ul>
                </div>

                <div className={`p-4 rounded-xl border ${cardBg} ${cardBorder}`}>
                  <h3 className={`text-sm font-bold mb-2 ${text}`}>工作流</h3>
                  <ul className={`text-xs space-y-1 ${subtext}`}>
                    <li>• 保存按钮导出工作流文件</li>
                    <li>• 加载按钮导入工作流</li>
                    <li>• 新建清空画布开始新工作流</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Right: QR code + copyright (上下布局) */}
          <div className={`md:w-72 shrink-0 md:border-l flex flex-col items-center justify-center gap-4 p-6 md:p-5 ${border}`}>
            <div className={`rounded-2xl border p-5 ${cardBg} ${cardBorder}`}>
              <img
                src="/qcode.png"
                alt="微信公众号"
                className="w-44 h-44 md:w-52 md:h-52 rounded-xl object-contain"
              />
              <p className={`text-center text-xs mt-3 ${subtext}`}>扫码关注微信公众号</p>
              <p className={`text-center text-[10px] mt-1 ${subtext}`}>获取更多帮助与更新</p>
            </div>
            <div className={`text-center text-[11px] leading-relaxed ${subtext}`}>
              <p>部分界面图标和素材来源于网络，</p>
              <p>仅用于学习和演示目的。</p>
              <p className="mt-2">开发者：重庆饭哥</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};