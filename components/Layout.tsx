import React, { useEffect, useState } from 'react';
import { AppMode } from '../types';

interface LayoutProps {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ currentMode, setMode, children }) => {
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setUptime(u => u + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatUptime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col min-h-screen bg-black text-green-500 p-2 md:p-4 font-mono">
      
      {/* TOP STATUS BAR */}
      <div className="flex justify-between items-center text-[10px] md:text-xs border-b border-green-900 pb-1 mb-6 opacity-70 uppercase tracking-widest">
        <div className="flex gap-4">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            CRIB_SHEET_OS
          </span>
          <span>SESSION: ROOT@ADMIN</span>
        </div>
        <div className="flex gap-4">
          <span>UPTIME: {formatUptime(uptime)}</span>
          <span>LATENCY: 14ms</span>
          <button className="hover:text-white hover:underline">[LOGOUT]</button>
        </div>
      </div>

      {/* HEADER / LOGO AREA */}
      <div className="mb-8 border border-green-800 p-4 md:p-6 relative bg-green-950/10">
        <div className="absolute top-0 left-0 bg-green-900/20 text-green-600 text-[10px] px-2 py-0.5">CORE.INTERFACE.MAIN</div>
        <div className="absolute top-0 right-0 text-green-800 text-[10px] px-2 py-0.5">V2.0.4-STABLE</div>
        
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
          <div onClick={() => setMode(AppMode.MAP)} className="cursor-pointer group">
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter glow-text group-hover:text-green-400 transition-colors select-none">
              CRIBSHEET
            </h1>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-green-700">&gt;</span>
              <p className="text-sm text-green-400 font-bold uppercase tracking-widest">
                SYSTEM INITIALIZED. WELCOME BACK, OPERATOR.
              </p>
            </div>
          </div>

          {/* NAV MODULES */}
          <nav className="flex flex-wrap gap-2 md:gap-4">
            {[
              { id: AppMode.MAP, label: '01. RESEARCH', desc: '[ACTIVE]' },
              { id: AppMode.PAYMENT, label: '02. CALCULATE', desc: '[COST_ANALYSIS]' },
              { id: AppMode.TAX, label: '03. INTEL', desc: '[TAX_DB]' },
              { id: AppMode.RESEARCH, label: '04. DEEP_DIVE', desc: '[OSINT]' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setMode(item.id)}
                className={`relative px-4 py-2 border border-green-800 text-left transition-all hover:border-green-400 hover:bg-green-900/20 group ${
                  currentMode === item.id 
                    ? 'bg-green-500 text-black border-green-500' 
                    : 'text-green-600'
                }`}
              >
                <span className="block text-xs font-bold tracking-wider mb-0.5">{item.label}</span>
                {currentMode !== item.id && (
                  <span className="block text-[10px] opacity-50 group-hover:opacity-100">{item.desc}</span>
                )}
                {currentMode === item.id && (
                  <span className="absolute -bottom-1 -right-1 w-2 h-2 bg-black border border-green-500"></span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* MAIN CONTENT TERMINAL WINDOW */}
      <main className="flex-grow border-l-2 border-green-900/50 pl-2 md:pl-6 ml-1 md:ml-2 relative">
         {/* Decorative decorative lines */}
         <div className="absolute top-0 left-[-2px] h-8 w-[2px] bg-green-500"></div>
         <div className="absolute bottom-0 left-[-2px] h-8 w-[2px] bg-green-500"></div>

        {children}
      </main>

      {/* FOOTER COMMAND LINE */}
      <footer className="mt-12 pt-4 border-t border-green-900 text-[10px] md:text-xs text-green-800 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex gap-6 w-full md:w-auto">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 border border-green-800"></span>
            HISTORY: LOG_842_FULTON.TXT
          </span>
          <span className="hidden md:inline">LOG_2109_STATE.TXT</span>
        </div>

        <div className="w-full md:w-1/3 flex items-center gap-2">
           <span>BUFFER: 94%</span>
           <div className="flex-1 h-2 bg-green-900/30 border border-green-900">
              <div className="h-full bg-green-600 w-[94%]"></div>
           </div>
        </div>
        
        <div className="flex gap-4 uppercase">
            <a href="#" className="hover:text-green-400">DOCS/PRIVACY</a>
            <a href="#" className="hover:text-green-400">DOCS/TERMS</a>
            <span className="text-green-600">SIGNAL_STRENGTH: 100%</span>
        </div>
      </footer>
    </div>
  );
};

export default Layout;