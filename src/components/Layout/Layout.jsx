import React, { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';

import Dashboard from '../Dashboard/Dashboard.jsx';
import Planner from '../Planner/Planner.jsx';
import Notifications from '../Notifications/Notifications.jsx';
import PdfReport from '../PdfReport/PdfReport.jsx';
import Database from '../UI/Database.jsx';

export default function Layout() {
  const [activeTab, setActiveTab] = useState('Pulpit');

  const renderContent = () => {
    switch (activeTab) {
      case 'Pulpit':
        return <Dashboard />;
      case 'Terminarz i Wyniki':
        return <Planner />;
      case 'Raporty PDF':
        return <PdfReport />;
      case 'Centrum Zadań':
        return <Notifications />;
      case 'Baza Danych':
        return <Database />;
      default:
        return <div className="p-8 text-center text-slate-400">W budowie...</div>;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-900 text-white">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex flex-1 flex-col overflow-hidden relative z-0 w-full">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 scroll-smooth w-full">
          <div className="mx-auto w-full max-w-7xl h-full">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}
