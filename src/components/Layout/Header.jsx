import React from 'react';
import { useAppStore } from '../../hooks/useAppStore.jsx';
import { Bell, User, LogOut } from 'lucide-react';

export default function Header() {
  const { data, setYear } = useAppStore();
  const years = [2026, 2027, 2028, 2029, 2030];

  return (
    <header className="h-16 flex items-center justify-between px-6 bg-glass-medium border-b border-glass-light backdrop-blur-md sticky top-0 z-10">
      <div className="flex items-center gap-4">
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-slate-200">ELMAR</span>
          <span className="text-xs text-slate-400">Przetwórstwo Rybne</span>
        </div>
        <div className="h-8 w-px bg-glass-light mx-2"></div>
        <div className="flex items-center gap-2">
          <label htmlFor="year-select" className="text-sm font-medium text-slate-300">Rok Planu:</label>
          <select
            id="year-select"
            value={data.currentYear}
            onChange={(e) => setYear(parseInt(e.target.value, 10))}
            className="glass-input py-1 px-3 text-sm appearance-none bg-glass-medium"
          >
            {years.map(year => (
              <option key={year} value={year} className="bg-slate-800">{year}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2 mr-4 text-xs font-mono text-emerald-400 bg-emerald-400/10 px-3 py-1.5 rounded-full border border-emerald-400/20">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          System Aktywny
        </div>

        <button className="relative p-2 text-slate-400 hover:text-white transition-colors rounded-full hover:bg-glass-light">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-slate-900"></span>
        </button>

        <div className="h-8 w-px bg-glass-light mx-2"></div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden md:block">
            <div className="text-sm font-medium text-slate-200">Specjalista ds. Jakości</div>
            <div className="text-xs text-slate-400">Admin</div>
          </div>
          <button className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/50 flex items-center justify-center text-blue-400 hover:bg-blue-500/30 transition-colors">
            <User className="w-4 h-4" />
          </button>
        </div>

        <div className="ml-2 pl-4 border-l border-glass-light flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Powered by</span>
            <span className="text-sm font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-slate-300 to-white drop-shadow-sm">INOVIT</span>
        </div>
      </div>
    </header>
  );
}
