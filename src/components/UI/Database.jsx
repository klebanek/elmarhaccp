import React, { useRef } from 'react';
import { useAppStore } from '../../hooks/useAppStore.jsx';
import { Download, Upload, Database as DBIcon, RefreshCw, AlertTriangle } from 'lucide-react';

export default function Database() {
  const { data, exportData, importData } = useAppStore();
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const importedData = JSON.parse(event.target.result);
          importData(importedData);
        } catch (error) {
          alert('Błąd podczas odczytu pliku JSON.');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleReset = () => {
    if (window.confirm("UWAGA: Czy na pewno chcesz usunąć wszystkie dane? Tej operacji nie można cofnąć bez kopii zapasowej.")) {
       localStorage.removeItem('listeriaTrackData');
       window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Baza Danych (Kopia Zapasowa)</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-8 flex flex-col items-center justify-center text-center h-64 border-blue-500/30">
          <Download className="w-16 h-16 text-blue-400 mb-4" />
          <h3 className="text-lg font-bold text-slate-200 mb-2">Pobierz Kopię Zapisaną</h3>
          <p className="text-xs text-slate-400 mb-6 px-4">
            Eksportuj wszystkie aktualne dane terminów i wyników do pliku JSON. Używaj regularnie w celu archiwizacji na dysku lokalnym.
          </p>
          <button
            onClick={exportData}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors"
          >
            Eksportuj Dane (.json)
          </button>
        </div>

        <div className="glass-panel p-8 flex flex-col items-center justify-center text-center h-64 border-emerald-500/30">
          <Upload className="w-16 h-16 text-emerald-400 mb-4" />
          <h3 className="text-lg font-bold text-slate-200 mb-2">Importuj Dane</h3>
          <p className="text-xs text-slate-400 mb-6 px-4">
            Przywróć stan aplikacji z pliku kopii zapasowej. UWAGA: To nadpisze wszystkie aktualnie wprowadzone dane.
          </p>
          <input
            type="file"
            accept=".json"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current.click()}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors"
          >
            Wczytaj Plik (.json)
          </button>
        </div>
      </div>

      <div className="glass-panel p-6 border-red-500/30 mt-8">
         <h3 className="text-lg font-bold text-red-400 mb-2 flex items-center gap-2">
           <AlertTriangle className="w-5 h-5" /> Strefa Niebezpieczna
         </h3>
         <p className="text-sm text-slate-400 mb-4">
           Poniższa akcja nieodwracalnie usunie całą historię badań z pamięci przeglądarki. Zrób kopię zapasową przed wykonaniem!
         </p>
         <button
           onClick={handleReset}
           className="bg-red-500/20 hover:bg-red-500/40 text-red-400 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-red-500/50 flex items-center gap-2"
         >
           <RefreshCw className="w-4 h-4" /> Resetuj Aplikację Do Stanu Początkowego
         </button>
      </div>
    </div>
  );
}
