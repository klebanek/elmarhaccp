import React, { useRef } from 'react';
import html2pdf from 'html2pdf.js';
import { useAppStore } from '../../hooks/useAppStore.jsx';
import { TESTING_PLAN } from '../../data/constants.js';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Download, FileText, CheckCircle, AlertTriangle } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export default function PdfReport() {
  const { data } = useAppStore();
  const printRef = useRef(null);

  const generatePDF = () => {
    const element = printRef.current;
    if (!element) return;

    // Temporarily make it visible for html2pdf
    element.style.display = 'block';

    const opt = {
      margin: 10,
      filename: `Raport_ListeriaTrack_ELMAR_${data.currentYear}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
    };

    html2pdf().from(element).set(opt).save().then(() => {
      // Hide again after generation
      element.style.display = 'none';
    });
  };

  const currentYearTests = data.tests.filter(t => t.year === data.currentYear);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Raporty PDF ({data.currentYear})</h2>
        <button
          onClick={generatePDF}
          className="bg-red-600 hover:bg-red-500 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-medium transition-all shadow-lg shadow-red-500/20"
        >
          <Download className="w-5 h-5" /> Generuj Raport PDF
        </button>
      </div>

      <div className="glass-panel p-8 flex flex-col items-center justify-center text-center h-[400px]">
        <FileText className="w-24 h-24 text-slate-700 mb-6" />
        <h3 className="text-xl font-bold text-slate-300 mb-2">Gotowy do wygenerowania</h3>
        <p className="text-slate-500 max-w-md">
          Kliknij przycisk powyżej, aby wygenerować oficjalny raport roczny w formacie PDF (A4, orientacja pozioma) zgodny z wymaganiami Laboratorium "BIOCHEMIK".
        </p>
      </div>

      {/* Hidden A4 Template for PDF Generation */}
      <div
        ref={printRef}
        style={{ display: 'none', width: '297mm', minHeight: '210mm', backgroundColor: 'white', color: 'black', padding: '20mm', boxSizing: 'border-box' }}
        className="print-template text-black bg-white mx-auto font-sans shadow-2xl relative"
      >
        {/* Header */}
        <div className="flex justify-between items-start border-b-2 border-slate-800 pb-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold uppercase tracking-widest text-slate-900">ELMAR</h1>
            <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wider mt-1">Zakład Przetwórstwa Rybnego</h2>
            <div className="text-xs text-slate-500 mt-2">
              Raport Systemu Kontroli Jakości - ListeriaTrack Pro
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-slate-800">
              Laboratorium: "BIOCHEMIK" sp. z o.o. Łuków
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Data wygenerowania: {format(new Date(), 'dd MMMM yyyy', { locale: pl })}
            </div>
            <div className="text-xs text-slate-500">
              Rok raportowy: <span className="font-bold text-slate-800">{data.currentYear}</span>
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <h2 className="text-xl font-bold uppercase border-b inline-block pb-2">
            Zestawienie Wyników Badań (Plan {data.currentYear})
          </h2>
        </div>

        {/* Summary Table */}
        <table className="w-full text-sm border-collapse border border-slate-300 mb-12">
          <thead>
            <tr className="bg-slate-100 text-slate-800 font-bold uppercase text-xs">
              <th className="border border-slate-300 p-2 text-left">Grupa Produktowa</th>
              <th className="border border-slate-300 p-2 text-center w-32">Wymagana Ilość</th>
              <th className="border border-slate-300 p-2 text-center w-32">Wykonane</th>
              <th className="border border-slate-300 p-2 text-center w-32">Niezgodne</th>
              <th className="border border-slate-300 p-2 text-center w-48">Status Wykonania</th>
            </tr>
          </thead>
          <tbody>
            {TESTING_PLAN.map(group => {
              const tests = currentYearTests.filter(t => t.groupId === group.id && t.completed);
              const nonCompliant = tests.filter(t => !t.isCompliant).length;
              const required = group.frequency.requiredCount;
              const completed = tests.length;
              const isMet = completed >= required;

              return (
                <tr key={group.id} className="text-slate-800">
                  <td className="border border-slate-300 p-2 font-medium">{group.name}</td>
                  <td className="border border-slate-300 p-2 text-center">{required}</td>
                  <td className="border border-slate-300 p-2 text-center font-bold">{completed}</td>
                  <td className="border border-slate-300 p-2 text-center">
                    {nonCompliant > 0 ? (
                      <span className="text-red-600 font-bold">{nonCompliant}</span>
                    ) : (
                      <span className="text-slate-400">0</span>
                    )}
                  </td>
                  <td className="border border-slate-300 p-2 text-center">
                    {isMet ? (
                      <span className="text-emerald-600 font-bold text-xs uppercase">Zgodne z planem</span>
                    ) : (
                      <span className="text-amber-600 font-bold text-xs uppercase">W trakcie</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Signatures */}
        <div className="absolute bottom-20 left-20 right-20 flex justify-between items-end">
          <div className="text-center w-64">
            <div className="border-b border-slate-400 pb-8 mb-2"></div>
            <div className="text-xs font-bold uppercase text-slate-800">Specjalista ds. Jakości</div>
            <div className="text-[10px] text-slate-500">(Podpis i Pieczęć)</div>
          </div>

          <div className="flex flex-col items-center opacity-30">
            <div className="text-2xl font-black tracking-widest text-slate-400">INOVIT</div>
            <div className="text-[8px] uppercase tracking-wider text-slate-500 font-bold">Consulting</div>
          </div>

          <div className="text-center w-64">
            <div className="border-b border-slate-400 pb-8 mb-2"></div>
            <div className="text-xs font-bold uppercase text-slate-800">Właściciel Zakładu</div>
            <div className="text-[10px] text-slate-500">(Podpis i Pieczęć)</div>
          </div>
        </div>
      </div>
    </div>
  );
}
