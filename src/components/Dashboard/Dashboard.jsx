import React, { useMemo } from 'react';
import { useAppStore } from '../../hooks/useAppStore.jsx';
import { TESTING_PLAN, MONTHS } from '../../data/constants.js';
import { cn } from '../../utils/cn.js';
import { CheckCircle, AlertTriangle, Activity, Database, Calendar } from 'lucide-react';

export default function Dashboard() {
  const { data } = useAppStore();

  const currentYearTests = data.tests.filter(t => t.year === data.currentYear);

  // Overall Progress
  const totalRequiredTests = TESTING_PLAN.reduce((acc, group) => acc + group.frequency.requiredCount, 0);
  // simplified logic: unique fulfilled groups. In a complex app, we'd track actual completed counts per group items.
  const completedGroups = TESTING_PLAN.filter(group => {
    const testsForGroup = currentYearTests.filter(t => t.groupId === group.id && t.completed);
    return testsForGroup.length >= group.frequency.requiredCount;
  });

  const totalCompletedTests = currentYearTests.filter(t => t.completed).length;
  const totalNonCompliant = currentYearTests.filter(t => t.completed && !t.isCompliant).length;
  const completionPercentage = Math.min(100, Math.round((completedGroups.length / TESTING_PLAN.length) * 100)) || 0;

  // Heatmap Data (L. mono in Environment)
  const heatmapData = useMemo(() => {
    const envTests = currentYearTests.filter(t => t.groupId === 'environment' && t.parameter.includes('Listeria'));

    return MONTHS.map(month => {
      const monthTests = envTests.filter(t => t.month === month.id);
      let status = 'none'; // none, scheduled, compliant, non-compliant

      if (monthTests.length > 0) {
        if (monthTests.some(t => t.completed && !t.isCompliant)) {
          status = 'non-compliant';
        } else if (monthTests.every(t => t.completed && t.isCompliant)) {
          status = 'compliant';
        } else {
          status = 'scheduled';
        }
      }
      return { month: month.name.slice(0, 3), status, id: month.id };
    });
  }, [currentYearTests]);

  // Trend Chart Data (Quantitative L. mono across products)
  const trendData = useMemo(() => {
    const quantTests = currentYearTests
      .filter(t => t.completed && t.parameter.includes('Listeria') && t.resultType === 'quantitative')
      .sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate))
      .slice(-10); // Last 10 results

    return quantTests.map((t, index) => {
       const val = parseFloat(t.resultValue);
       return {
         name: `Test ${index + 1}`,
         value: isNaN(val) ? 0 : val,
         isCompliant: t.isCompliant,
         date: t.scheduledDate,
         item: t.item
       };
    });
  }, [currentYearTests]);

  const maxTrendValue = Math.max(120, ...trendData.map(d => d.value));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Pulpit Wykonawczy ({data.currentYear})</h2>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 border-blue-500/30 flex items-center justify-between">
          <div>
            <div className="text-sm text-slate-400 mb-1">Wykonanie Planu</div>
            <div className="text-2xl font-bold text-blue-400">{completionPercentage}%</div>
          </div>
          <div className="h-10 w-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-5 border-emerald-500/30 flex items-center justify-between">
          <div>
            <div className="text-sm text-slate-400 mb-1">Wykonane Badania</div>
            <div className="text-2xl font-bold text-emerald-400">{totalCompletedTests}</div>
          </div>
          <div className="h-10 w-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-5 border-amber-500/30 flex items-center justify-between">
          <div>
            <div className="text-sm text-slate-400 mb-1">Wszystkie Zaplanowane</div>
            <div className="text-2xl font-bold text-amber-500">{currentYearTests.length}</div>
          </div>
          <div className="h-10 w-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        <div className={cn("glass-panel p-5 flex items-center justify-between", totalNonCompliant > 0 ? "border-red-500/50 shadow-lg shadow-red-500/20" : "border-slate-500/30")}>
          <div>
            <div className="text-sm text-slate-400 mb-1">Niezgodności</div>
            <div className={cn("text-2xl font-bold", totalNonCompliant > 0 ? "text-red-500" : "text-slate-300")}>{totalNonCompliant}</div>
          </div>
          <div className={cn("h-10 w-10 rounded-full flex items-center justify-center", totalNonCompliant > 0 ? "bg-red-500/20 text-red-500" : "bg-slate-700/50 text-slate-500")}>
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Progress Bars for 2026 Plan */}
        <div className="glass-panel p-6 col-span-1 lg:col-span-2 flex flex-col h-[400px]">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-400" />
            Postęp Planu {data.currentYear} wg Grup
          </h3>
          <div className="flex-1 overflow-y-auto pr-4 space-y-4">
            {TESTING_PLAN.map(group => {
              const tests = currentYearTests.filter(t => t.groupId === group.id && t.completed);
              const progress = Math.min(100, Math.round((tests.length / group.frequency.requiredCount) * 100)) || 0;
              const isComplete = progress >= 100;

              return (
                <div key={group.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-300">{group.name}</span>
                    <span className={cn(isComplete ? "text-emerald-400" : "text-blue-400", "font-mono font-bold")}>
                      {tests.length}/{group.frequency.requiredCount} ({progress}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2 border border-slate-700 overflow-hidden">
                    <div
                      className={cn("h-full rounded-full transition-all duration-1000", isComplete ? "bg-emerald-500" : "bg-blue-500")}
                      style={{ width: `\${progress}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Heatmap */}
        <div className="glass-panel p-6 col-span-1 h-[400px] flex flex-col">
          <h3 className="text-lg font-bold mb-4">Mapa Cieplna (Środowisko - L. mono)</h3>
          <div className="flex-1 grid grid-cols-3 gap-3">
            {heatmapData.map((data, idx) => (
              <div
                key={idx}
                className={cn(
                  "rounded-lg border flex flex-col items-center justify-center p-2 text-center transition-all",
                  data.status === 'none' && "bg-slate-800/50 border-slate-700/50 text-slate-500",
                  data.status === 'scheduled' && "bg-blue-500/10 border-blue-500/30 text-blue-300",
                  data.status === 'compliant' && "bg-emerald-500/20 border-emerald-500/50 text-emerald-400 shadow-lg shadow-emerald-500/10",
                  data.status === 'non-compliant' && "bg-red-500/20 border-red-500/50 text-red-400 shadow-lg shadow-red-500/20 animate-pulse"
                )}
              >
                <div className="text-sm font-bold uppercase tracking-wider">{data.month}</div>
                <div className="text-[10px] mt-1 opacity-80">
                  {data.status === 'none' ? 'Brak' :
                   data.status === 'scheduled' ? 'Plan' :
                   data.status === 'compliant' ? 'Zgodne' : 'Alert'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trend Chart (SVG) */}
        <div className="glass-panel p-6 col-span-1 lg:col-span-3 h-[300px] flex flex-col">
          <h3 className="text-lg font-bold mb-4">Wykres Trendów - L. monocytogenes (Ilościowo jtk/g)</h3>

          <div className="flex-1 relative w-full border-l border-b border-slate-700/50 ml-8 mb-6 mt-4">
            {/* Limit Line (100 jtk/g) */}
            <div className="absolute w-full border-t-2 border-dashed border-red-500/50 z-0 flex items-center" style={{ bottom: `\${(100 / maxTrendValue) * 100}%` }}>
               <span className="absolute -left-10 text-xs text-red-400 font-bold font-mono bg-slate-900 pr-1">100</span>
            </div>

            {/* Y Axis Zero */}
            <div className="absolute -left-6 bottom-0 text-xs text-slate-500 font-mono">0</div>

            {/* Bars */}
            <div className="absolute inset-0 flex items-end justify-between px-4 z-10 pt-2 pb-[1px]">
              {trendData.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center text-slate-500 text-sm">
                  Brak wystarczających danych ilościowych do wygenerowania wykresu.
                </div>
              ) : (
                trendData.map((d, i) => (
                  <div key={i} className="flex flex-col items-center justify-end w-12 h-full group relative">
                    {/* Tooltip */}
                    <div className="absolute -top-10 bg-slate-800 text-xs px-2 py-1 rounded border border-slate-600 opacity-0 group-hover:opacity-100 transition-opacity z-20 whitespace-nowrap pointer-events-none">
                      {d.item}: {d.value} jtk/g<br/>
                      <span className="text-slate-400 text-[10px]">{d.date}</span>
                    </div>
                    {/* Bar */}
                    <div
                      className={cn(
                        "w-6 rounded-t-sm transition-all duration-500 border border-b-0",
                        d.value > 100 ? "bg-red-500/80 border-red-400 shadow-[0_0_10px_rgba(239,68,68,0.5)]" : "bg-blue-500/80 border-blue-400"
                      )}
                      style={{ height: `\${Math.max(1, (d.value / maxTrendValue) * 100)}%` }}
                    ></div>
                    {/* X Axis Label */}
                    <div className="absolute -bottom-6 text-[10px] text-slate-400 whitespace-nowrap overflow-hidden text-ellipsis w-16 text-center">
                      {d.date.substring(5)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
