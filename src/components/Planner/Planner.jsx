import React, { useState } from 'react';
import { useAppStore } from '../../hooks/useAppStore.jsx';
import { TESTING_PLAN, MONTHS, checkCompliance, COMPLIANCE_LIMITS } from '../../data/constants.js';
import { format, parseISO } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Plus, Check, X, AlertTriangle, Search, Filter } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export default function Planner() {
  const { data, addTest, updateTest, deleteTest } = useAppStore();
  const [selectedGroup, setSelectedGroup] = useState(TESTING_PLAN[0].id);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form State
  const [newItem, setNewItem] = useState('');
  const [newParameter, setNewParameter] = useState('');
  const [newDate, setNewDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const activeGroup = TESTING_PLAN.find(g => g.id === selectedGroup);
  const yearTests = data.tests.filter(t => t.year === data.currentYear && t.groupId === selectedGroup);

  const getCompletedCount = () => {
     // A test is considered completed if it has a result and is verified
     const completedTests = yearTests.filter(t => t.completed).length;
     return completedTests;
  };

  const handleAddTest = (e) => {
    e.preventDefault();
    if (!newItem || !newParameter || !newDate) return;

    addTest({
      year: data.currentYear,
      month: parseInt(newDate.split('-')[1], 10),
      groupId: selectedGroup,
      item: newItem,
      parameter: newParameter,
      scheduledDate: newDate,
      resultValue: '',
      resultType: newParameter.includes('TVC') || newParameter.includes('Listeria') && newItem.includes('Powierzchnie') ? 'qualitative' : 'quantitative',
      isCompliant: true,
      completed: false
    });

    setShowAddForm(false);
    setNewItem('');
    setNewParameter('');
  };

  const handleResultChange = (id, value) => {
    updateTest(id, { resultValue: value });
  };

  const handleCompleteTest = (test) => {
    const isCompliant = checkCompliance(test.parameter, test.resultValue, test.resultType);
    updateTest(test.id, { completed: true, isCompliant });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Terminarz i Wyniki ({data.currentYear})</h2>
        <div className="flex gap-2">
          <button className="glass-button px-4 py-2 flex items-center gap-2">
            <Filter className="w-4 h-4" /> Filtruj
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Groups */}
        <div className="w-full md:w-1/3 space-y-2">
          <h3 className="text-sm font-semibold text-slate-400 mb-4 px-2 uppercase tracking-wider">Grupy Produktowe</h3>
          <div className="space-y-1">
            {TESTING_PLAN.map(group => {
              const groupTests = data.tests.filter(t => t.year === data.currentYear && t.groupId === group.id && t.completed);
              // Basic logic for unique completion count per required frequency (simplified)
              const completedCount = groupTests.length;
              const isMet = completedCount >= group.frequency.requiredCount;

              return (
                <button
                  key={group.id}
                  onClick={() => setSelectedGroup(group.id)}
                  className={cn(
                    "w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between",
                    selectedGroup === group.id
                      ? "bg-blue-500/20 border border-blue-500/50 shadow-lg shadow-blue-500/10"
                      : "bg-glass-light hover:bg-glass-medium border border-transparent hover:border-glass-light"
                  )}
                >
                  <div>
                    <div className={cn("font-medium", selectedGroup === group.id ? "text-blue-400" : "text-slate-200")}>
                      {group.name}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">{group.frequency.label}</div>
                  </div>
                  <div className={cn(
                    "px-2 py-1 rounded-full text-xs font-bold font-mono",
                    isMet ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-slate-800 text-slate-400 border border-slate-700"
                  )}>
                    {completedCount}/{group.frequency.requiredCount}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Area */}
        <div className="flex-1 glass-panel p-6 flex flex-col h-[700px]">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-100">{activeGroup.name}</h3>
              <p className="text-sm text-slate-400 mt-1">
                Wymagana częstotliwość: <span className="text-slate-200 font-medium">{activeGroup.frequency.label}</span>
              </p>
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-lg shadow-blue-500/20 font-medium"
            >
              <Plus className="w-5 h-5" /> Zaplanuj Badanie
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={handleAddTest} className="bg-slate-800/50 p-4 rounded-xl border border-blue-500/30 mb-6 grid gap-4 grid-cols-1 md:grid-cols-4 items-end">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Produkt / Obszar</label>
                <select
                  className="glass-input w-full"
                  value={newItem}
                  onChange={(e) => setNewItem(e.target.value)}
                  required
                >
                  <option value="">Wybierz...</option>
                  {activeGroup.items.map(item => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Parametr</label>
                <select
                  className="glass-input w-full"
                  value={newParameter}
                  onChange={(e) => setNewParameter(e.target.value)}
                  required
                >
                  <option value="">Wybierz...</option>
                  {activeGroup.parameters.map(param => <option key={param} value={param}>{param}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Data Planowana</label>
                <input
                  type="date"
                  className="glass-input w-full"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  required
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg flex-1 font-medium transition-colors">
                  Zapisz
                </button>
                <button type="button" onClick={() => setShowAddForm(false)} className="glass-button px-4 py-2 rounded-lg text-slate-300">
                  Anuluj
                </button>
              </div>
            </form>
          )}

          <div className="flex-1 overflow-y-auto pr-2 space-y-3">
            {yearTests.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500">
                <Calendar className="w-12 h-12 mb-4 opacity-20" />
                <p>Brak zaplanowanych badań w tym roku dla tej grupy.</p>
              </div>
            ) : (
              yearTests.sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate)).map(test => (
                <div key={test.id} className={cn(
                  "p-4 rounded-xl border transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4",
                  test.completed
                    ? (test.isCompliant ? "bg-emerald-500/5 border-emerald-500/20" : "bg-red-500/10 border-red-500/30 shadow-lg shadow-red-500/10")
                    : "bg-glass-light border-glass-light hover:border-blue-500/30"
                )}>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-slate-200">{test.item}</span>
                      <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                        {format(parseISO(test.scheduledDate), 'dd.MM.yyyy')}
                      </span>
                    </div>
                    <div className="text-sm text-blue-300 font-medium">{test.parameter}</div>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto">
                    {!test.completed ? (
                      <>
                        <input
                          type="text"
                          placeholder={test.resultType === 'qualitative' ? "np. Nieobecna" : "np. <10"}
                          className="glass-input w-full md:w-40 text-sm"
                          value={test.resultValue}
                          onChange={(e) => handleResultChange(test.id, e.target.value)}
                        />
                        <button
                          onClick={() => handleCompleteTest(test)}
                          disabled={!test.resultValue}
                          className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white p-2 rounded-lg transition-colors flex items-center justify-center"
                          title="Zatwierdź Wynik"
                        >
                          <Check className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => deleteTest(test.id)}
                          className="bg-red-500/20 hover:bg-red-500/40 text-red-400 p-2 rounded-lg transition-colors flex items-center justify-center"
                          title="Usuń"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </>
                    ) : (
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-xs text-slate-400 mb-1">Wynik z Laboratorium</div>
                          <div className={cn(
                            "font-bold text-lg font-mono",
                            test.isCompliant ? "text-emerald-400" : "text-red-400"
                          )}>
                            {test.resultValue}
                          </div>
                        </div>
                        <div className="h-10 w-px bg-slate-700"></div>
                        <div className="flex flex-col items-center justify-center w-24">
                          {test.isCompliant ? (
                            <span className="text-emerald-400 flex flex-col items-center gap-1">
                              <Check className="w-6 h-6" />
                              <span className="text-[10px] font-bold uppercase tracking-wider">Zgodne</span>
                            </span>
                          ) : (
                            <span className="text-red-400 flex flex-col items-center gap-1">
                              <AlertTriangle className="w-6 h-6 animate-pulse" />
                              <span className="text-[10px] font-bold uppercase tracking-wider">Niezgodne</span>
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => updateTest(test.id, { completed: false })}
                          className="text-xs text-slate-500 hover:text-white underline ml-2"
                        >
                          Edytuj
                        </button>
                      </div>
                    )}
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
