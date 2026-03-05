import React from 'react';
import { Home, Calendar, FileText, Settings, Bell, Database, CheckSquare } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const navigation = [
  { name: 'Pulpit', href: '#', icon: Home, current: true },
  { name: 'Terminarz i Wyniki', href: '#planner', icon: Calendar, current: false },
  { name: 'Raporty PDF', href: '#reports', icon: FileText, current: false },
  { name: 'Centrum Zadań', href: '#tasks', icon: Bell, current: false },
  { name: 'Baza Danych', href: '#database', icon: Database, current: false },
];

export default function Sidebar({ activeTab, setActiveTab }) {
  return (
    <div className="flex h-full w-64 flex-col bg-glass-medium border-r border-glass-light backdrop-blur-md">
      <div className="flex h-16 shrink-0 items-center px-6 border-b border-glass-light">
        <div className="flex items-center gap-2">
          <div className="bg-blue-500/20 p-2 rounded-lg border border-blue-500/50">
             <CheckSquare className="w-6 h-6 text-blue-400" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">ListeriaTrack Pro</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col overflow-y-auto">
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navigation.map((item) => {
            const isActive = activeTab === item.name;
            return (
              <button
                key={item.name}
                onClick={() => setActiveTab(item.name)}
                className={cn(
                  isActive
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30 shadow-sm shadow-blue-500/10'
                    : 'text-slate-300 hover:bg-glass-light hover:text-white',
                  'group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg w-full transition-all duration-200'
                )}
              >
                <item.icon
                  className={cn(
                    isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-300',
                    'mr-3 h-5 w-5 flex-shrink-0 transition-colors'
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </button>
            );
          })}
        </nav>
      </div>
      <div className="p-4 border-t border-glass-light text-xs text-slate-500 text-center">
        v1.0.0 &copy; 2024 INOVIT
      </div>
    </div>
  );
}
