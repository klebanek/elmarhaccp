import React, { useState, useEffect } from 'react';
import { useAppStore } from '../../hooks/useAppStore.jsx';
import { isToday, isPast, parseISO, format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { AlertTriangle, Clock, CheckCircle, Bell } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { checkCompliance, TESTING_PLAN } from '../../data/constants.js';

export default function Notifications() {
  const { data } = useAppStore();
  const [tasks, setTasks] = useState({ dueToday: [], overdue: [], nonCompliant: [] });
  const [permission, setPermission] = useState(Notification.permission);

  const requestPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then(setPermission);
    }
  };

  useEffect(() => {
    const today = new Date();
    const dueToday = [];
    const overdue = [];
    const nonCompliant = [];

    data.tests.forEach(test => {
      // Check due dates
      if (!test.completed && test.scheduledDate) {
        const testDate = parseISO(test.scheduledDate);
        if (isToday(testDate)) dueToday.push(test);
        else if (isPast(testDate)) overdue.push(test);
      }

      // Check non-compliance
      if (test.completed && test.resultValue) {
        if (!test.isCompliant) {
          nonCompliant.push(test);
        }
      }
    });

    setTasks({ dueToday, overdue, nonCompliant });

    // Trigger browser notification for due/overdue if permitted
    if (permission === 'granted' && (dueToday.length > 0 || overdue.length > 0)) {
      new Notification('ListeriaTrack Pro', {
        body: `Masz ${dueToday.length} zadań na dziś i ${overdue.length} zaległych.`,
        icon: '/vite.svg' // Placeholder icon
      });
    }
  }, [data.tests, permission]);

  const getGroupName = (groupId) => {
    const group = TESTING_PLAN.find(g => g.id === groupId);
    return group ? group.name : groupId;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Centrum Zadań</h2>
        {permission !== 'granted' && permission !== 'denied' && (
          <button onClick={requestPermission} className="glass-button px-4 py-2 flex items-center gap-2 text-sm text-blue-400">
            <Bell className="w-4 h-4" /> Włącz powiadomienia przeglądarki
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Niezgodne Wyniki (Non-Compliant) */}
        <div className="glass-panel p-6 border-red-500/30 shadow-red-500/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-red-500/20 rounded-lg text-red-500 relative">
              <span className="animate-ping absolute inset-0 rounded-lg bg-red-400 opacity-20"></span>
              <AlertTriangle className="w-5 h-5 relative" />
            </div>
            <h3 className="text-lg font-semibold text-red-400">Niezgodne Wyniki</h3>
            <span className="ml-auto bg-red-500/20 text-red-400 text-xs py-1 px-2 rounded-full font-bold">
              {tasks.nonCompliant.length}
            </span>
          </div>
          <div className="space-y-3">
            {tasks.nonCompliant.length === 0 ? (
              <p className="text-sm text-slate-400">Brak niezgodnych wyników.</p>
            ) : (
              tasks.nonCompliant.map(test => (
                <div key={test.id} className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm">
                  <div className="font-semibold text-slate-200">{getGroupName(test.groupId)} - {test.item}</div>
                  <div className="text-slate-400 text-xs mb-1">{test.parameter}</div>
                  <div className="text-red-400 font-mono font-bold bg-red-500/20 inline-block px-2 py-0.5 rounded">
                    Wynik: {test.resultValue} {test.resultType === 'quantitative' ? '' : ''}
                  </div>
                  <div className="text-xs text-slate-500 mt-2">Badanie z dnia: {format(parseISO(test.scheduledDate), 'dd.MM.yyyy')}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Zaplanowane na dziś (Due Today) */}
        <div className="glass-panel p-6 border-blue-500/30">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-blue-400">Do wykonania dziś</h3>
            <span className="ml-auto bg-blue-500/20 text-blue-400 text-xs py-1 px-2 rounded-full font-bold">
              {tasks.dueToday.length}
            </span>
          </div>
          <div className="space-y-3">
            {tasks.dueToday.length === 0 ? (
              <p className="text-sm text-slate-400">Brak zadań na dzisiaj.</p>
            ) : (
              tasks.dueToday.map(test => (
                <div key={test.id} className="p-3 bg-glass-light border border-glass-light rounded-lg text-sm">
                  <div className="font-semibold text-slate-200">{getGroupName(test.groupId)}</div>
                  <div className="text-slate-400 text-xs">{test.item} - {test.parameter}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Zaległe (Overdue) */}
        <div className="glass-panel p-6 border-amber-500/30">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-amber-500/20 rounded-lg text-amber-500">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-amber-500">Zaległe Badania</h3>
            <span className="ml-auto bg-amber-500/20 text-amber-500 text-xs py-1 px-2 rounded-full font-bold">
              {tasks.overdue.length}
            </span>
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {tasks.overdue.length === 0 ? (
              <p className="text-sm text-slate-400">Brak zaległych badań.</p>
            ) : (
              tasks.overdue.map(test => (
                <div key={test.id} className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-sm flex flex-col gap-1">
                   <div className="font-semibold text-slate-200">{getGroupName(test.groupId)}</div>
                   <div className="text-slate-400 text-xs">{test.item}</div>
                   <div className="text-xs font-medium text-amber-400">
                     Planowane: {format(parseISO(test.scheduledDate), 'dd.MM.yyyy')}
                   </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
