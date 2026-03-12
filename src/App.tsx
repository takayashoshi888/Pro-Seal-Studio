/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Sun, Moon, RotateCcw, Download, Type as TypeIcon, 
  Settings, Sparkles, Layout, ChevronRight, 
  Undo2, Redo2, Layers, Palette, MousePointer2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Constants & Types ---

type Shape = 'circle' | 'square' | 'ellipse' | 'rect';
type Direction = 'vertical-ja' | 'horizontal';
type Engrave = 'raised' | 'engraved';
type Pattern = 'none' | 'washi' | 'dense' | 'light';
type TabType = 'content' | 'style' | 'effects';

interface SealState {
  text: string;
  font: string;
  fontSize: number;
  shape: Shape;
  direction: Direction;
  size: number;
  stroke: number;
  color: string;
  shadow: boolean;
  pattern: Pattern;
  engrave: Engrave;
  opacity: number;
  rotation: number;
}

const FONTS = [
  { name: 'Noto Serif (明朝)', value: "'Noto Serif JP', serif" },
  { name: 'Noto Sans (角ゴ)', value: "'Noto Sans JP', sans-serif" },
  { name: 'しっぽり明朝', value: "'Shippori Mincho', serif" },
  { name: '楷書 (Kaisei)', value: "'Kaisei Opti', serif" },
  { name: '吉相体風', value: "'ZCOOL QingKe HuangYou', serif" },
  { name: '篆書体风', value: "'Ma Shan Zheng', serif" },
  { name: '古印体风', value: "'New Tegomin', serif" },
];

const TEMPLATES: Record<string, Partial<SealState>> = {
  jitsuin: { text: '高谷\n印', shape: 'ellipse', fontSize: 110, stroke: 12 },
  nin: { text: '高谷', shape: 'circle', fontSize: 92, stroke: 6, size: 180 },
  ginko: { text: '高谷\n银行', shape: 'circle', fontSize: 96, stroke: 14 },
  kaisha: { text: '高谷印刷\n株式会社', shape: 'square', fontSize: 72, stroke: 10, size: 260 }
};

const DEFAULT_STATE: SealState = {
  text: '高谷\n印刷',
  font: FONTS[0].value,
  fontSize: 88,
  shape: 'circle',
  direction: 'vertical-ja',
  size: 240,
  stroke: 8,
  color: '#c1121f',
  shadow: true,
  pattern: 'washi',
  engrave: 'raised',
  opacity: 1,
  rotation: 0,
};

// --- Components ---

export default function App() {
  const [state, setState] = useState<SealState>(DEFAULT_STATE);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('content');
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleReset = () => setState(DEFAULT_STATE);

  const exportPng = async () => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.src = url;
    await img.decode();
    
    const canvas = document.createElement('canvas');
    const scale = 4; // Ultra high resolution
    canvas.width = state.size * scale;
    canvas.height = state.size * scale;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `seal-${Date.now()}.png`;
      a.click();
    }
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col lg:flex-row h-[100dvh] w-full bg-[#F5F2ED] dark:bg-slate-950 text-slate-900 dark:text-gray-100 font-sans transition-colors duration-500 overflow-hidden">
      
      {/* Left Pane: Immersive Preview (Fixed & Ultra-Compact on Mobile) */}
      <div className="h-[25vh] lg:h-full lg:flex-1 relative flex flex-col items-center justify-center p-2 lg:p-12 bg-[#EAE7E2] dark:bg-slate-900/50 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 shrink-0 z-30 shadow-sm lg:shadow-none">
        {/* Decorative Background Elements */}
        <div className="absolute inset-0 opacity-5 pointer-events-none overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full" style={{ backgroundImage: 'radial-gradient(#000 0.5px, transparent 0.5px)', backgroundSize: '24px 24px' }}></div>
        </div>

        {/* Top Floating Toolbar (Minimalist for Mobile) */}
        <div className="absolute top-3 left-4 right-4 flex items-center justify-between z-20">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 lg:w-12 lg:h-12 bg-[#c1121f] rounded-lg lg:rounded-2xl flex items-center justify-center text-white font-serif font-bold text-base lg:text-2xl shadow-lg shadow-[#c1121f]/30">
              印
            </div>
            <h1 className="text-xs lg:text-xl font-serif font-bold tracking-tight lg:leading-none">Pro Seal</h1>
          </div>
          
          <div className="flex items-center gap-1 bg-white/40 dark:bg-slate-800/40 backdrop-blur-md p-1 rounded-lg border border-white/20">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-1.5 rounded-md hover:bg-white dark:hover:bg-slate-700 transition-all">
              {isDarkMode ? <Sun className="h-3 w-3 lg:h-4 lg:w-4" /> : <Moon className="h-3 w-3 lg:h-4 lg:w-4" />}
            </button>
            <button onClick={handleReset} className="p-1.5 rounded-md hover:bg-white dark:hover:bg-slate-700 transition-all text-slate-500">
              <RotateCcw className="h-3 w-3 lg:h-4 lg:w-4" />
            </button>
          </div>
        </div>

        {/* Main Canvas Area (Ultra-Scaled for Mobile) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative group scale-[0.6] sm:scale-75 lg:scale-100 mt-4 lg:mt-0"
        >
          {/* Paper Texture Background */}
          <div className="absolute -inset-6 lg:-inset-12 bg-[#FDFCF8] dark:bg-slate-800 rounded-[24px] lg:rounded-[40px] shadow-lg lg:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.15)] transition-all duration-700"></div>
          
          <div className="relative z-10 w-[180px] sm:w-[360px] aspect-square flex items-center justify-center">
            <SealPreview state={state} svgRef={svgRef} />
          </div>
        </motion.div>

        {/* Desktop Export Button */}
        <div className="hidden lg:flex absolute bottom-8">
          <button 
            onClick={exportPng}
            className="group flex items-center gap-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-4 rounded-2xl font-bold text-sm shadow-2xl hover:scale-105 active:scale-95 transition-all"
          >
            <Download className="h-4 w-4 group-hover:translate-y-0.5 transition-transform" />
            Export High-Res PNG
          </button>
        </div>
      </div>

      {/* Right Pane: Professional Controls (Scrollable Content) */}
      <div className="flex-1 lg:w-[420px] lg:max-w-[420px] bg-white dark:bg-slate-950 flex flex-col shadow-[-20px_0_50px_rgba(0,0,0,0.05)] overflow-hidden z-20">
        
        {/* Tabs Navigation (Sticky) */}
        <div className="flex p-2 lg:p-4 gap-1 border-b border-slate-100 dark:border-slate-800 shrink-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
          <TabButton active={activeTab === 'content'} onClick={() => setActiveTab('content')} icon={<TypeIcon className="h-3.5 w-3.5 lg:h-4 lg:w-4" />} label="内容" />
          <TabButton active={activeTab === 'style'} onClick={() => setActiveTab('style')} icon={<Layout className="h-3.5 w-3.5 lg:h-4 lg:w-4" />} label="样式" />
          <TabButton active={activeTab === 'effects'} onClick={() => setActiveTab('effects')} icon={<Sparkles className="h-3.5 w-3.5 lg:h-4 lg:w-4" />} label="质感" />
        </div>

        {/* Scrollable Settings Area - Optimized for Mobile Scrolling */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-5 lg:p-8 space-y-8 scrollbar-hide touch-pan-y">
          <AnimatePresence mode="wait">
            {activeTab === 'content' && (
              <motion.div 
                key="content"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <section>
                  <Label>印面文字</Label>
                  <textarea 
                    value={state.text}
                    onChange={(e) => setState({ ...state, text: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-transparent focus:border-[#c1121f]/20 rounded-2xl px-5 py-4 text-xl font-serif resize-none transition-all outline-none"
                    rows={2}
                    placeholder="请输入印章文字..."
                  />
                  <div className="flex gap-2 mt-3">
                    {['高谷印刷', '吉相印', '公司之印'].map(t => (
                      <button key={t} onClick={() => setState({...state, text: t})} className="text-[10px] font-bold px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 transition-colors">
                        {t}
                      </button>
                    ))}
                  </div>
                </section>

                <section>
                  <Label>字体选择</Label>
                  <div className="grid grid-cols-1 gap-2">
                    {FONTS.map(f => (
                      <button 
                        key={f.value}
                        onClick={() => setState({ ...state, font: f.value })}
                        className={`flex items-center justify-between px-5 py-4 rounded-2xl border-2 transition-all ${state.font === f.value ? 'border-[#c1121f] bg-[#c1121f]/5' : 'border-slate-100 dark:border-slate-800 hover:border-slate-200'}`}
                      >
                        <span className="font-serif text-sm">{f.name}</span>
                        {state.font === f.value && <div className="w-2 h-2 rounded-full bg-[#c1121f]"></div>}
                      </button>
                    ))}
                  </div>
                </section>
              </motion.div>
            )}

            {activeTab === 'style' && (
              <motion.div 
                key="style"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <section>
                  <Label>预设模板</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.keys(TEMPLATES).map(k => (
                      <button 
                        key={k}
                        onClick={() => setState({ ...state, ...TEMPLATES[k] })}
                        className="p-4 rounded-2xl border-2 border-slate-100 dark:border-slate-800 hover:border-[#c1121f]/30 transition-all text-left"
                      >
                        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">{k}</p>
                        <p className="text-sm font-bold">
                          {k === 'jitsuin' ? '实印' : k === 'nin' ? '认印' : k === 'ginko' ? '银行印' : '公司角印'}
                        </p>
                      </button>
                    ))}
                  </div>
                </section>

                <section>
                  <Label>形状与布局</Label>
                  <div className="grid grid-cols-4 gap-2 mb-6">
                    {(['circle', 'square', 'ellipse', 'rect'] as Shape[]).map(s => (
                      <button 
                        key={s}
                        onClick={() => setState({ ...state, shape: s })}
                        className={`aspect-square rounded-xl border-2 flex items-center justify-center transition-all ${state.shape === s ? 'border-[#c1121f] bg-[#c1121f]/5 text-[#c1121f]' : 'border-slate-100 dark:border-slate-800 text-slate-400'}`}
                      >
                        <div className={`w-6 h-6 border-2 border-current ${s === 'circle' ? 'rounded-full' : s === 'ellipse' ? 'rounded-[50%]' : 'rounded-sm'}`}></div>
                      </button>
                    ))}
                  </div>
                  
                  <div className="space-y-6">
                    <Slider label="字体大小" value={state.fontSize} min={36} max={140} onChange={(v) => setState({...state, fontSize: v})} suffix="px" />
                    <Slider label="印章尺寸" value={state.size} min={120} max={360} onChange={(v) => setState({...state, size: v})} suffix="px" />
                    <Slider label="边框粗细" value={state.stroke} min={2} max={24} onChange={(v) => setState({...state, stroke: v})} suffix="px" />
                  </div>
                </section>
              </motion.div>
            )}

            {activeTab === 'effects' && (
              <motion.div 
                key="effects"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <section>
                  <Label>色彩设定</Label>
                  <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden border-2 border-white shadow-inner">
                      <input 
                        type="color" 
                        value={state.color}
                        onChange={(e) => setState({ ...state, color: e.target.value })}
                        className="absolute inset-[-50%] w-[200%] h-[200%] cursor-pointer"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold uppercase tracking-widest text-slate-400">印泥色值</p>
                      <p className="text-sm font-mono font-bold">{state.color.toUpperCase()}</p>
                    </div>
                  </div>
                </section>

                <section>
                  <Label>质感模拟</Label>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                      {(['none', 'washi', 'dense', 'light'] as Pattern[]).map(p => (
                        <button 
                          key={p}
                          onClick={() => setState({ ...state, pattern: p })}
                          className={`px-4 py-3 rounded-xl border-2 text-xs font-bold transition-all ${state.pattern === p ? 'border-[#c1121f] bg-[#c1121f]/5' : 'border-slate-100 dark:border-slate-800'}`}
                        >
                          {p === 'none' ? '纯净' : p === 'washi' ? '和纸' : p === 'dense' ? '浓郁' : '斑驳'}
                        </button>
                      ))}
                    </div>
                    
                    <div className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-900 rounded-2xl">
                      <div>
                        <p className="text-sm font-bold">边缘渗漏</p>
                        <p className="text-[10px] text-slate-400">模拟朱肉在纸张上的自然扩散</p>
                      </div>
                      <button 
                        onClick={() => setState({...state, shadow: !state.shadow})}
                        className={`w-12 h-6 rounded-full transition-colors relative ${state.shadow ? 'bg-[#c1121f]' : 'bg-slate-300'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${state.shadow ? 'left-7' : 'left-1'}`}></div>
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-900 rounded-2xl">
                      <div>
                        <p className="text-sm font-bold">阴阳刻切换</p>
                        <p className="text-[10px] text-slate-400">朱文（阳刻）或白文（阴刻）</p>
                      </div>
                      <select 
                        value={state.engrave}
                        onChange={(e) => setState({...state, engrave: e.target.value as Engrave})}
                        className="bg-transparent border-none text-sm font-bold focus:ring-0 text-[#c1121f]"
                      >
                        <option value="raised">朱文</option>
                        <option value="engraved">白文</option>
                      </select>
                    </div>
                  </div>
                </section>
              </motion.div>
            )}
            {/* Mobile Export Button (Visible only on mobile) */}
            <div className="lg:hidden pt-4 pb-6">
              <button 
                onClick={exportPng}
                className="w-full flex items-center justify-center gap-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-4 rounded-2xl font-bold text-sm shadow-xl active:scale-95 transition-all"
              >
                <Download className="h-4 w-4" />
                保存高清 PNG
              </button>
            </div>
          </AnimatePresence>
        </div>

        {/* Footer Info (Simplified) */}
        <div className="p-4 text-center border-t border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
          <p className="text-[9px] font-bold text-slate-300 uppercase tracking-[0.2em]">Precision Digital Seal Studio</p>
        </div>
      </div>
    </div>
  );
}

// --- Sub-components ---

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${active ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-lg' : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'}`}
    >
      {icon}
      <span className="text-xs font-bold">{label}</span>
    </button>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
    <div className="w-1 h-1 bg-[#c1121f] rounded-full"></div>
    {children}
  </h3>;
}

function Slider({ label, value, min, max, onChange, suffix = "" }: { label: string, value: number, min: number, max: number, onChange: (v: number) => void, suffix?: string }) {
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold text-slate-500">{label}</span>
        <span className="text-xs font-mono font-bold text-[#c1121f] bg-[#c1121f]/5 px-2 py-1 rounded-md">{value}{suffix}</span>
      </div>
      <input 
        type="range" min={min} max={max} value={value} 
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#c1121f]"
      />
    </div>
  );
}

function SealPreview({ state, svgRef }: { state: SealState, svgRef: React.RefObject<SVGSVGElement | null> }) {
  const { size, stroke, color, shape, text, direction, engrave, shadow, pattern, font, fontSize } = state;

  const lines = text.split(/\n/).filter(Boolean);

  const renderText = () => {
    if (direction === 'vertical-ja') {
      const colWidth = fontSize * 1.1;
      const totalWidth = lines.length * colWidth;
      const startX = size / 2 + (totalWidth / 2 - colWidth / 2);
      const charSpacing = fontSize * 1.05;

      return lines.map((line, colIndex) => {
        const chars = Array.from(line);
        const contentHeight = chars.length * charSpacing - (charSpacing - fontSize);
        const startY = size / 2 - contentHeight / 2 + fontSize * 0.5;
        const x = startX - colIndex * colWidth;

        return chars.map((ch, i) => (
          <text
            key={`${colIndex}-${i}`}
            x={x}
            y={startY + i * charSpacing}
            fill={engrave === 'engraved' ? 'none' : color}
            stroke={engrave === 'engraved' ? color : 'none'}
            strokeWidth={engrave === 'engraved' ? Math.max(2, stroke / 2) : 0}
            fontSize={fontSize}
            fontFamily={font}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="middle"
          >
            {ch}
          </text>
        ));
      });
    } else {
      const lineHeight = fontSize * 1.05;
      const contentHeight = lineHeight * lines.length - (lineHeight - fontSize);
      const startY = size / 2 - contentHeight / 2 + fontSize * 0.5;

      return lines.map((line, i) => (
        <text
          key={i}
          x={size / 2}
          y={startY + i * lineHeight}
          fill={engrave === 'engraved' ? 'none' : color}
          stroke={engrave === 'engraved' ? color : 'none'}
          strokeWidth={engrave === 'engraved' ? Math.max(2, stroke / 2) : 0}
          fontSize={fontSize}
          fontFamily={font}
          fontWeight={700}
          textAnchor="middle"
          dominantBaseline="middle"
        >
          {line}
        </text>
      ));
    }
  };

  const getTextureParams = () => {
    let freq = 0.8, oct = 2, blur = 3, alpha = 0.35;
    if (pattern === 'washi') { freq = 1.4; oct = 3; blur = 2; alpha = 0.25; }
    if (pattern === 'dense') { freq = 1.8; oct = 4; blur = 4; alpha = 0.5; }
    if (pattern === 'light') { freq = 1.0; oct = 2; blur = 2; alpha = 0.15; }
    return { freq, oct, blur, alpha };
  };

  const { freq, oct, blur, alpha } = getTextureParams();

  return (
    <svg 
      ref={svgRef}
      viewBox={`0 0 ${size} ${size}`} 
      className="relative z-10 w-full h-full filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.1)]"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id="tex">
          <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={oct} result="noise" />
          <feColorMatrix type="saturate" values="0" result="mono" />
          <feGaussianBlur stdDeviation={blur} result="blur" />
          <feComponentTransfer>
            <feFuncA type="linear" slope={alpha} intercept="0" />
          </feComponentTransfer>
        </filter>
        <mask id="mask-texture">
          <rect width={size} height={size} fill="white" />
          <rect width={size} height={size} fill="white" filter="url(#tex)" />
        </mask>
      </defs>

      {/* Base Texture Layer */}
      {shadow && pattern !== 'none' && (
        <rect width={size} height={size} fill={color} mask="url(#mask-texture)" opacity={0.3} />
      )}

      {/* Frame */}
      {shape === 'circle' && (
        <circle cx={size / 2} cy={size / 2} r={size / 2 - stroke / 2} fill="none" stroke={color} strokeWidth={stroke} />
      )}
      {shape === 'square' && (
        <rect x={stroke / 2} y={stroke / 2} width={size - stroke} height={size - stroke} rx={4} fill="none" stroke={color} strokeWidth={stroke} />
      )}
      {shape === 'ellipse' && (
        <rect x={stroke / 2} y={size * 0.1} width={size - stroke} height={size * 0.8} rx={(size - stroke) / 2} fill="none" stroke={color} strokeWidth={stroke} />
      )}
      {shape === 'rect' && (
        <rect x={stroke / 2} y={size * 0.2} width={size - stroke} height={size * 0.6} rx={8} fill="none" stroke={color} strokeWidth={stroke} />
      )}

      {/* Text Content */}
      <g mask={shadow ? "url(#mask-texture)" : undefined}>
        {renderText()}
      </g>
    </svg>
  );
}
